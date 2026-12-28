#!/usr/bin/env node
'use strict';

/**
 * Verilog 入门课交互式网页 —— 本地仿真后端
 *
 * 零依赖，仅使用 Node.js 内置模块：
 *   - 托管 web/public/ 下的静态文件
 *   - GET  /api/health  检查 iverilog 是否可用
 *   - POST /api/run     在独立临时目录里调用 iverilog / vvp 编译运行 Verilog
 *
 * 用法：node server.js [--port N] [--open]
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile, spawn } = require('child_process');

const PUBLIC_DIR = path.join(__dirname, 'public');
const DEFAULT_PORT = 4173;
const MAX_PORT_TRIES = 21; // 默认端口 + 最多 20 次递增

const MAX_BODY_BYTES = Math.floor(1.5 * 1024 * 1024); // 1.5 MB
const MAX_FILES = 16;
const MAX_FILE_NAME_LENGTH = 128;
const MAX_CONTENT_CHARS = 200000;
const MAX_TOTAL_CHARS = 800000;
const MAX_VCD_BYTES = 4 * 1024 * 1024;

const COMPILE_TIMEOUT_MS = 10000;
const RUN_TIMEOUT_MS = 8000;
const COMPILE_MAX_BUFFER = 2 * 1024 * 1024;
const RUN_MAX_BUFFER = 4 * 1024 * 1024;
const HEALTH_TIMEOUT_MS = 3000;

const FILE_NAME_RE = /^[A-Za-z0-9_.-]+\.v$/;
const TOP_NAME_RE = /^[A-Za-z_][A-Za-z0-9_$]*$/;

const MISSING_IVERILOG_MSG =
  '找不到 iverilog，请先安装 Icarus Verilog（macOS: brew install icarus-verilog）';
const MISSING_VVP_MSG =
  '找不到 vvp，请先安装 Icarus Verilog（macOS: brew install icarus-verilog）';

// 正在运行的 iverilog / vvp 子进程，关闭服务时一并终止，避免留下孤儿进程
const activeChildren = new Set();
// 正在使用的临时目录，进程退出时兜底清理
const activeTmpDirs = new Set();

function trackChild(child) {
  activeChildren.add(child);
  const remove = () => activeChildren.delete(child);
  child.once('exit', remove);
  child.once('error', remove);
  return child;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.v': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.wasm': 'application/wasm',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
};

// ---------------------------------------------------------------------------
// 通用工具
// ---------------------------------------------------------------------------

function appendMessage(text, message) {
  const base = typeof text === 'string' ? text.replace(/\s+$/, '') : '';
  return base ? `${base}\n${message}` : message;
}

function sendJson(res, status, payload, extraHeaders) {
  if (res.writableEnded || res.destroyed) return;
  const body = Buffer.from(JSON.stringify(payload), 'utf8');
  const headers = Object.assign(
    {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': body.length,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    },
    extraHeaders || {}
  );
  res.writeHead(status, headers);
  res.end(body);
}

function sendPlain(req, res, status, text, extraHeaders) {
  if (res.writableEnded || res.destroyed) return;
  const body = Buffer.from(String(text), 'utf8');
  const headers = Object.assign(
    {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Length': body.length,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    },
    extraHeaders || {}
  );
  res.writeHead(status, headers);
  if (req.method === 'HEAD') res.end();
  else res.end(body);
}

/**
 * 解析请求路径：去掉查询串/片段、URL 解码。
 * 返回解码后的 pathname；非法（解码失败、含 NUL、非 / 开头）返回 null。
 * 注意：这里不做 ".." 归一化，交给后续 resolve 后做目录边界检查。
 */
function parsePath(reqUrl) {
  let raw = typeof reqUrl === 'string' && reqUrl.length > 0 ? reqUrl : '/';

  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    try {
      const u = new URL(raw);
      raw = u.pathname + (u.search || '');
    } catch (_) {
      return null;
    }
  }

  const hashIdx = raw.indexOf('#');
  if (hashIdx >= 0) raw = raw.slice(0, hashIdx);
  const queryIdx = raw.indexOf('?');
  const pathPart = queryIdx >= 0 ? raw.slice(0, queryIdx) : raw;

  if (!pathPart.startsWith('/')) return null;

  let decoded;
  try {
    decoded = decodeURIComponent(pathPart);
  } catch (_) {
    return null;
  }
  if (decoded.includes('\0')) return null;
  return decoded;
}

// ---------------------------------------------------------------------------
// iverilog 检测
// ---------------------------------------------------------------------------

function detectIverilog() {
  return new Promise((resolve) => {
    execFile(
      'iverilog',
      ['-V'],
      {
        timeout: HEALTH_TIMEOUT_MS,
        maxBuffer: 1024 * 1024,
        encoding: 'utf8',
      },
      (err, stdout, stderr) => {
        if (err) {
          if (err.code === 'ENOENT') {
            resolve({ ok: false, error: MISSING_IVERILOG_MSG });
            return;
          }
          if (err.killed || err.signal === 'SIGTERM') {
            resolve({ ok: false, error: 'iverilog -V 执行超时' });
            return;
          }
          const detail =
            `${stderr || ''}\n${stdout || ''}`
              .split(/\r?\n/)
              .map((line) => line.trim())
              .find((line) => line.length > 0) || err.message || '未知错误';
          resolve({ ok: false, error: `iverilog 运行失败: ${detail}` });
          return;
        }
        const combined = `${stdout || ''}\n${stderr || ''}`;
        const firstLine =
          combined
            .split(/\r?\n/)
            .map((line) => line.trim())
            .find((line) => line.length > 0) || '';
        if (!firstLine) {
          resolve({ ok: false, error: 'iverilog -V 未返回版本信息' });
          return;
        }
        resolve({ ok: true, version: firstLine });
      }
    );
  });
}

// ---------------------------------------------------------------------------
// 请求体读取与参数校验
// ---------------------------------------------------------------------------

function readBody(req, limitBytes) {
  return new Promise((resolve) => {
    let settled = false;
    let tooLarge = false;
    let total = 0;
    const chunks = [];

    const settle = (result) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    req.on('data', (chunk) => {
      if (settled) return;
      total += chunk.length;
      if (total > limitBytes) {
        tooLarge = true;
        chunks.length = 0;
        settle({ tooLarge: true });
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (tooLarge) return;
      settle({ tooLarge: false, body: Buffer.concat(chunks).toString('utf8') });
    });

    req.on('error', () => settle({ error: true }));
    req.on('aborted', () => settle({ error: true }));
    req.on('close', () => {
      if (!settled && !req.complete) settle({ error: true });
    });
  });
}

function validateRunRequest(body) {
  const files = body.files;
  if (!Array.isArray(files)) {
    return { ok: false, error: 'files 必须为数组' };
  }
  if (files.length < 1) {
    return { ok: false, error: 'files 不能为空，至少需要 1 个文件' };
  }
  if (files.length > MAX_FILES) {
    return { ok: false, error: `files 最多允许 ${MAX_FILES} 个文件` };
  }

  const seenNames = new Set();
  const normalized = [];
  let totalChars = 0;

  for (let i = 0; i < files.length; i++) {
    const item = files[i];
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return { ok: false, error: `files[${i}] 必须为对象` };
    }

    const name = item.name;
    const content = item.content;

    if (typeof name !== 'string') {
      return { ok: false, error: `files[${i}].name 必须为字符串` };
    }
    if (name.length === 0 || name.length > MAX_FILE_NAME_LENGTH) {
      return {
        ok: false,
        error: `files[${i}].name 长度不合法（1-${MAX_FILE_NAME_LENGTH} 字符）`,
      };
    }
    if (
      name === '.' ||
      name === '..' ||
      name.includes('..') ||
      name.includes('/') ||
      name.includes('\\') ||
      path.basename(name) !== name
    ) {
      return { ok: false, error: `files[${i}].name 不合法: ${name}` };
    }
    if (!FILE_NAME_RE.test(name)) {
      return {
        ok: false,
        error: `files[${i}].name 不合法: ${name}（只允许字母、数字、下划线、点、连字符，且以 .v 结尾）`,
      };
    }

    // macOS 默认文件系统大小写不敏感，统一按小写判重避免覆盖
    const lowerName = name.toLowerCase();
    if (seenNames.has(lowerName)) {
      return { ok: false, error: `文件名重复: ${name}` };
    }
    seenNames.add(lowerName);

    if (typeof content !== 'string') {
      return { ok: false, error: `files[${i}].content 必须为字符串` };
    }
    if (content.length > MAX_CONTENT_CHARS) {
      return {
        ok: false,
        error: `files[${i}].content 超过 ${MAX_CONTENT_CHARS} 字符上限`,
      };
    }

    totalChars += content.length;
    normalized.push({ name, content });
  }

  if (totalChars > MAX_TOTAL_CHARS) {
    return {
      ok: false,
      error: `所有文件内容总长度超过 ${MAX_TOTAL_CHARS} 字符上限`,
    };
  }

  const wantWave = body.wantWave !== false;

  let top = null;
  if (
    typeof body.top === 'string' &&
    body.top.length <= 128 &&
    TOP_NAME_RE.test(body.top)
  ) {
    top = body.top;
  }

  return { ok: true, files: normalized, wantWave, top };
}

// ---------------------------------------------------------------------------
// 编译 / 仿真
// ---------------------------------------------------------------------------

function compileVerilog(tmpDir, fileNames, top) {
  return new Promise((resolve) => {
    const args = [];
    if (top) args.push('-s', top);
    args.push('-o', 'sim.out', ...fileNames);

    const child = execFile(
      'iverilog',
      args,
      {
        cwd: tmpDir,
        timeout: COMPILE_TIMEOUT_MS,
        maxBuffer: COMPILE_MAX_BUFFER,
        encoding: 'utf8',
      },
      (err, stdout, stderr) => {
        let out = typeof stdout === 'string' ? stdout : '';
        let errText = typeof stderr === 'string' ? stderr : '';

        if (!err) {
          resolve({ ok: true, stdout: out, stderr: errText });
          return;
        }

        if (err.code === 'ENOENT') {
          resolve({
            ok: false,
            stdout: out,
            stderr: appendMessage(errText, MISSING_IVERILOG_MSG),
          });
          return;
        }

        if (err.code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER') {
          resolve({
            ok: false,
            stdout: out,
            stderr: appendMessage(errText, '编译输出超过 2 MB，已终止'),
          });
          return;
        }

        if (err.killed || err.signal === 'SIGTERM') {
          resolve({
            ok: false,
            stdout: out,
            stderr: appendMessage(
              errText,
              `编译超时（${COMPILE_TIMEOUT_MS / 1000} 秒），已终止`
            ),
          });
          return;
        }

        if (!errText.trim()) {
          errText =
            err.message ||
            `iverilog 编译失败（退出码 ${err.code === undefined ? '未知' : err.code}）`;
        }
        resolve({ ok: false, stdout: out, stderr: errText });
      }
    );
    trackChild(child);
  });
}

function runSimulation(tmpDir) {
  return new Promise((resolve) => {
    let timedOut = false;
    let timer = null;
    let killTimer = null;

    const child = execFile(
      'vvp',
      ['sim.out'],
      {
        cwd: tmpDir,
        maxBuffer: RUN_MAX_BUFFER,
        encoding: 'utf8',
      },
      (err, stdout, stderr) => {
        if (timer) clearTimeout(timer);
        if (killTimer) clearTimeout(killTimer);

        let out = typeof stdout === 'string' ? stdout : '';
        let errText = typeof stderr === 'string' ? stderr : '';
        let exitCode = 0;
        let spawnFailed = false;
        let maxBufferExceeded = false;

        // vvp 被 SIGTERM 终止时可能仍以退出码 0 结束，因此先看 timedOut 标记
        if (err && err.code === 'ENOENT') {
          spawnFailed = true;
          exitCode = null;
          errText = appendMessage(errText, MISSING_VVP_MSG);
        } else if (timedOut) {
          exitCode = null;
          errText = appendMessage(
            errText,
            `仿真超时（${RUN_TIMEOUT_MS / 1000} 秒），已终止`
          );
        } else if (err && err.code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER') {
          maxBufferExceeded = true;
          exitCode = null;
          errText = appendMessage(errText, '仿真输出超过 4 MB，已终止');
        } else if (err) {
          if (typeof err.code === 'number') {
            exitCode = err.code;
            if (!errText.trim()) {
              errText = err.message || `vvp 退出码 ${err.code}`;
            }
          } else {
            exitCode = null;
            if (!errText.trim()) {
              errText = err.message || '仿真进程异常终止';
            }
          }
        }

        const ok =
          exitCode === 0 && !timedOut && !maxBufferExceeded && !spawnFailed;

        resolve({
          ok,
          stdout: out,
          stderr: errText,
          exitCode,
          timedOut,
        });
      }
    );
    trackChild(child);

    timer = setTimeout(() => {
      if (child.exitCode !== null || child.signalCode !== null) return;
      timedOut = true;
      try {
        child.kill('SIGTERM');
      } catch (_) {
        // 忽略 kill 失败
      }
      killTimer = setTimeout(() => {
        try {
          child.kill('SIGKILL');
        } catch (_) {
          // 忽略 kill 失败
        }
      }, 1500);
      if (killTimer.unref) killTimer.unref();
    }, RUN_TIMEOUT_MS);
    if (timer.unref) timer.unref();
  });
}

async function readVcd(tmpDir, wantWave) {
  if (!wantWave) return { vcd: null };

  const vcdPath = path.join(tmpDir, 'wave.vcd');
  let stat;
  try {
    stat = await fs.promises.stat(vcdPath);
  } catch (_) {
    return { vcd: null };
  }
  if (!stat.isFile()) return { vcd: null };
  if (stat.size > MAX_VCD_BYTES) {
    return { vcd: null, vcdTooLarge: true };
  }
  try {
    const content = await fs.promises.readFile(vcdPath, 'utf8');
    return { vcd: content };
  } catch (_) {
    return { vcd: null };
  }
}

// ---------------------------------------------------------------------------
// API 处理
// ---------------------------------------------------------------------------

async function handleRun(req, res) {
  const started = Date.now();

  // 已带 Content-Length 且明显超限时直接拒绝（仍排空请求流）
  const declaredLength = Number(req.headers['content-length']);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    req.resume();
    sendJson(res, 413, { ok: false, error: '请求体过大' });
    return;
  }

  const bodyResult = await readBody(req, MAX_BODY_BYTES);

  if (bodyResult.error) {
    if (!res.headersSent) {
      sendJson(res, 400, { ok: false, error: '读取请求体失败' });
    }
    return;
  }
  if (bodyResult.tooLarge) {
    sendJson(res, 413, { ok: false, error: '请求体过大' });
    return;
  }

  let body;
  try {
    body = JSON.parse(bodyResult.body);
  } catch (err) {
    sendJson(res, 400, { ok: false, error: `JSON 解析失败: ${err.message}` });
    return;
  }

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    sendJson(res, 400, { ok: false, error: '请求体必须为 JSON 对象' });
    return;
  }

  const validation = validateRunRequest(body);
  if (!validation.ok) {
    sendJson(res, 400, { ok: false, error: validation.error });
    return;
  }

  const { files, wantWave, top } = validation;
  let tmpDir = null;

  try {
    tmpDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'verilog-run-'));
    activeTmpDirs.add(tmpDir);

    for (const file of files) {
      // 写入前再次确认文件名安全（不信任任何输入）
      if (
        path.basename(file.name) !== file.name ||
        file.name.includes('..') ||
        file.name.includes('/') ||
        file.name.includes('\\')
      ) {
        sendJson(res, 400, { ok: false, error: `文件名不合法: ${file.name}` });
        return;
      }
      const filePath = path.join(tmpDir, file.name);
      if (path.dirname(filePath) !== tmpDir) {
        sendJson(res, 400, { ok: false, error: `文件名不合法: ${file.name}` });
        return;
      }
      await fs.promises.writeFile(filePath, file.content, {
        encoding: 'utf8',
        flag: 'wx',
      });
    }

    const fileNames = files.map((file) => file.name);
    const compileResult = await compileVerilog(tmpDir, fileNames, top);

    if (!compileResult.ok) {
      sendJson(res, 200, {
        ok: false,
        stage: 'compile',
        compile: compileResult,
        run: null,
        vcd: null,
        ms: Date.now() - started,
      });
      return;
    }

    const runResult = await runSimulation(tmpDir);
    const vcdResult = await readVcd(tmpDir, wantWave);

    const payload = {
      ok: Boolean(compileResult.ok && runResult.ok),
      stage: 'run',
      compile: compileResult,
      run: runResult,
      vcd: vcdResult.vcd,
      ms: Date.now() - started,
    };
    if (vcdResult.vcdTooLarge) payload.vcdTooLarge = true;

    sendJson(res, 200, payload);
  } finally {
    if (tmpDir) {
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 3 });
        activeTmpDirs.delete(tmpDir);
      } catch (err) {
        console.error('[清理临时目录失败]', err.message);
      }
    }
  }
}

async function handleApi(req, res, pathname) {
  const method = req.method;

  if (pathname === '/api/health') {
    if (method !== 'GET') {
      req.resume();
      sendJson(
        res,
        405,
        { ok: false, error: 'Method Not Allowed' },
        { Allow: 'GET' }
      );
      return;
    }
    const info = await detectIverilog();
    if (info.ok) {
      sendJson(res, 200, {
        ok: true,
        iverilog: info.version,
        node: process.version,
      });
    } else {
      sendJson(res, 200, { ok: false, error: info.error });
    }
    return;
  }

  if (pathname === '/api/run') {
    if (method !== 'POST') {
      req.resume();
      sendJson(
        res,
        405,
        { ok: false, error: 'Method Not Allowed' },
        { Allow: 'POST' }
      );
      return;
    }
    await handleRun(req, res);
    return;
  }

  req.resume();
  sendJson(res, 404, { ok: false, error: 'Not found' });
}

// ---------------------------------------------------------------------------
// 静态文件
// ---------------------------------------------------------------------------

function handleStatic(req, res, pathname) {
  const method = req.method;

  if (method !== 'GET' && method !== 'HEAD') {
    req.resume();
    sendPlain(req, res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
    return;
  }

  let target;
  if (pathname === '/') {
    target = path.join(PUBLIC_DIR, 'index.html');
  } else {
    // 非根目录的目录式路径一律 404
    if (pathname.endsWith('/')) {
      sendPlain(req, res, 404, 'Not Found');
      return;
    }
    target = path.resolve(PUBLIC_DIR, '.' + pathname);
  }

  // 严防路径穿越：解析后必须仍在 public 目录内
  if (target !== PUBLIC_DIR && !target.startsWith(PUBLIC_DIR + path.sep)) {
    sendPlain(req, res, 403, 'Forbidden');
    return;
  }

  fs.stat(target, (err, stat) => {
    if (err || !stat.isFile()) {
      if (pathname === '/favicon.ico') {
        if (res.writableEnded || res.destroyed) return;
        res.writeHead(204, {
          'Cache-Control': 'no-cache',
          'X-Content-Type-Options': 'nosniff',
        });
        res.end();
        return;
      }
      sendPlain(req, res, 404, 'Not Found');
      return;
    }

    const ext = path.extname(target).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const headers = {
      'Content-Type': contentType,
      'Content-Length': stat.size,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    };

    if (res.writableEnded || res.destroyed) return;
    res.writeHead(200, headers);

    if (method === 'HEAD') {
      res.end();
      return;
    }

    const stream = fs.createReadStream(target);
    stream.on('error', () => {
      if (!res.headersSent) {
        sendPlain(req, res, 500, 'Internal Server Error');
      } else {
        res.destroy();
      }
    });
    res.on('close', () => stream.destroy());
    stream.pipe(res);
  });
}

// ---------------------------------------------------------------------------
// 请求分发
// ---------------------------------------------------------------------------

async function handleRequest(req, res) {
  res.on('error', () => {
    // 避免响应流错误导致未捕获异常
  });

  req.on('error', () => {
    if (!res.headersSent) {
      try {
        sendJson(res, 400, { ok: false, error: '请求流错误' });
      } catch (_) {
        // 忽略
      }
    } else {
      try {
        res.destroy();
      } catch (_) {
        // 忽略
      }
    }
  });

  const pathname = parsePath(req.url);
  if (pathname === null) {
    req.resume();
    sendJson(res, 400, { ok: false, error: '请求路径不合法' });
    return;
  }

  if (pathname === '/api' || pathname.startsWith('/api/')) {
    try {
      await handleApi(req, res, pathname);
    } catch (err) {
      console.error('[API 错误]', err);
      if (!res.headersSent) {
        sendJson(res, 500, {
          ok: false,
          error: `服务器内部错误:${err && err.message ? err.message : String(err)}`,
        });
      } else {
        try {
          res.end();
        } catch (_) {
          // 忽略
        }
      }
    }
    return;
  }

  try {
    handleStatic(req, res, pathname);
  } catch (err) {
    console.error('[静态文件错误]', err);
    if (!res.headersSent) {
      sendPlain(req, res, 500, 'Internal Server Error');
    } else {
      try {
        res.end();
      } catch (_) {
        // 忽略
      }
    }
  }
}

function onClientError(err, socket) {
  if (!socket || !socket.writable) {
    if (socket) socket.destroy();
    return;
  }
  if (err && err.code === 'ECONNRESET') {
    socket.destroy();
    return;
  }
  try {
    socket.end(
      'HTTP/1.1 400 Bad Request\r\n' +
        'Connection: close\r\n' +
        'Content-Type: text/plain; charset=utf-8\r\n' +
        'Content-Length: 11\r\n' +
        '\r\n' +
        'Bad Request'
    );
  } catch (_) {
    socket.destroy();
  }
}

function createServer() {
  const server = http.createServer((req, res) => {
    handleRequest(req, res).catch((err) => {
      console.error('[请求处理异常]', err);
      if (!res.headersSent) {
        try {
          sendJson(res, 500, {
            ok: false,
            error: `服务器内部错误:${err && err.message ? err.message : String(err)}`,
          });
        } catch (_) {
          // 忽略
        }
      } else {
        try {
          res.end();
        } catch (_) {
          // 忽略
        }
      }
    });
  });
  server.on('clientError', onClientError);
  return server;
}

// ---------------------------------------------------------------------------
// 启动与关闭
// ---------------------------------------------------------------------------

function parsePort(value, source) {
  const text = String(value).trim();
  if (!/^\d+$/.test(text)) {
    throw new Error(`${source} 端口号无效: ${value}`);
  }
  const port = Number(text);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`${source} 端口号超出范围 (1-65535): ${value}`);
  }
  return port;
}

function parseArgs(argv) {
  const opts = { port: null, open: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--open') {
      opts.open = true;
    } else if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--port' || arg === '-p') {
      const value = argv[++i];
      if (value === undefined) {
        throw new Error(`${arg} 需要一个端口号`);
      }
      opts.port = parsePort(value, arg);
    } else if (arg.startsWith('--port=')) {
      opts.port = parsePort(arg.slice('--port='.length), '--port');
    } else {
      throw new Error(`未知参数: ${arg}`);
    }
  }
  return opts;
}

function listen(server, port, host) {
  return new Promise((resolve, reject) => {
    const onError = (err) => {
      server.removeListener('listening', onListening);
      reject(err);
    };
    const onListening = () => {
      server.removeListener('error', onError);
      resolve();
    };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, host);
  });
}

function openBrowser(url) {
  let command;
  let args;
  if (process.platform === 'darwin') {
    command = 'open';
    args = [url];
  } else if (process.platform === 'win32') {
    command = 'cmd';
    args = ['/c', 'start', '', url];
  } else {
    command = 'xdg-open';
    args = [url];
  }
  try {
    const child = spawn(command, args, { stdio: 'ignore', detached: true });
    child.on('error', () => {
      // 打开浏览器失败静默忽略
    });
    child.unref();
  } catch (_) {
    // 忽略
  }
}

function printUsage() {
  console.log('用法: node server.js [--port N] [--open]');
  console.log('');
  console.log('  --port N   指定监听端口（默认 4173，也可用环境变量 PORT）');
  console.log('  --open     启动后自动打开浏览器');
  console.log('  --help     显示本帮助');
  console.log('');
  console.log('环境变量: PORT（端口）、HOST（监听地址，默认 127.0.0.1）');
}

async function main() {
  let cli;
  try {
    cli = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`参数错误: ${err.message}`);
    printUsage();
    process.exit(1);
  }

  if (cli.help) {
    printUsage();
    return;
  }

  let explicitPort = false;
  let basePort = DEFAULT_PORT;

  if (cli.port !== null) {
    basePort = cli.port;
    explicitPort = true;
  } else if (process.env.PORT !== undefined && process.env.PORT !== '') {
    try {
      basePort = parsePort(process.env.PORT, 'PORT');
    } catch (err) {
      console.error(`环境变量错误: ${err.message}`);
      process.exit(1);
    }
    explicitPort = true;
  }

  const host =
    process.env.HOST && process.env.HOST.trim()
      ? process.env.HOST.trim()
      : '127.0.0.1';

  const maxTries = explicitPort ? 1 : MAX_PORT_TRIES;
  let server = null;
  let chosenPort = null;

  for (let i = 0; i < maxTries; i++) {
    const port = basePort + i;
    if (port > 65535) break;
    const candidate = createServer();
    try {
      await listen(candidate, port, host);
      server = candidate;
      chosenPort = port;
      break;
    } catch (err) {
      try {
        candidate.close();
      } catch (_) {
        // 忽略
      }
      if (err.code === 'EADDRINUSE' && !explicitPort) {
        continue;
      }
      if (err.code === 'EADDRINUSE') {
        console.error(
          `启动失败: 端口 ${port} 已被占用。请换一个端口，例如: node server.js --port ${
            port + 1 <= 65535 ? port + 1 : port
          }`
        );
      } else {
        console.error(
          `启动失败: 无法监听 ${host}:${port}（${err.code || err.message}）`
        );
      }
      process.exit(1);
    }
  }

  if (!server) {
    console.error(
      `启动失败: 端口 ${basePort}-${basePort + MAX_PORT_TRIES - 1} 均被占用，请用 --port 指定其他端口。`
    );
    process.exit(1);
  }

  server.on('error', (err) => {
    console.error('[服务器错误]', err);
  });

  const displayHost =
    host === '0.0.0.0' || host === '::' || host === '::0' ? '127.0.0.1' : host;
  const hostForUrl = displayHost.includes(':')
    ? `[${displayHost}]`
    : displayHost;
  const url = `http://${hostForUrl}:${chosenPort}`;

  const info = await detectIverilog();

  console.log('');
  console.log('============================================================');
  console.log(`Verilog 入门课网页版已启动: ${url}`);
  console.log('按 Ctrl+C 停止');
  console.log('============================================================');
  if (info.ok) {
    console.log(`iverilog: ${info.version}`);
  } else {
    console.log('');
    console.log(
      '[警告] 找不到 iverilog，网页可以打开，但无法编译/仿真 Verilog 代码。'
    );
    console.log(
      '[警告] 请先安装 Icarus Verilog（macOS: brew install icarus-verilog）'
    );
  }
  if (chosenPort !== basePort) {
    console.log(
      `[提示] 端口 ${basePort} 已被占用，已自动改用 ${chosenPort}`
    );
  }
  console.log('');

  if (cli.open) openBrowser(url);

  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`\n收到 ${signal}，正在关闭服务器...`);
    // 终止仍在运行的 iverilog / vvp 子进程
    for (const child of activeChildren) {
      try {
        child.kill('SIGKILL');
      } catch (_) {
        // 忽略
      }
    }
    activeChildren.clear();
    try {
      server.close(() => {
        if (activeTmpDirs.size === 0 && activeChildren.size === 0) {
          process.exit(0);
        } else {
          // 给正在收尾的请求一点时间清理临时目录
          setTimeout(() => process.exit(0), 300);
        }
      });
      if (typeof server.closeAllConnections === 'function') {
        server.closeAllConnections();
      }
    } catch (_) {
      process.exit(0);
    }
    setTimeout(() => process.exit(0), 2000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

process.on('exit', () => {
  for (const child of activeChildren) {
    try {
      child.kill('SIGKILL');
    } catch (_) {
      // 忽略
    }
  }
  for (const dir of activeTmpDirs) {
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch (_) {
      // 忽略
    }
  }
});

// 防止个别异常导致进程崩溃（请求级错误已在 handleRequest 中兜底）
process.on('uncaughtException', (err) => {
  console.error('[未捕获异常]', err);
});
process.on('unhandledRejection', (err) => {
  console.error('[未处理的 Promise 拒绝]', err);
});

if (require.main === module) {
  main().catch((err) => {
    console.error('启动失败:', err);
    process.exit(1);
  });
}

module.exports = {
  createServer,
  handleRequest,
  detectIverilog,
  validateRunRequest,
};
