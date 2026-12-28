# Verilog 入门课网页版

一个零依赖的本地 Node HTTP 服务，托管交互式 Verilog 学习页面，并在本机调用真实的 `iverilog` / `vvp` 编译、运行用户提交的 Verilog 代码，返回仿真输出与 VCD 波形。

> **在线预览**：<https://hajgawh.github.io/verilog-tutorial/> 由 GitHub Pages 托管 `web/public/` 的静态页面，没有 Node 后端，因此只支持讲义阅读、代码编辑、自测题与学习进度；仿真运行、自动判分与 VCD 波形需要按下面的说明在本地启动 `node server.js`。

## 特性

- 零 npm 依赖，仅使用 Node.js 内置模块（Node >= 18）
- 静态托管 `public/` 下的前端页面（HTML / CSS / JS / 图标等）
- `GET /api/health` 检测本机 Icarus Verilog 是否可用
- `POST /api/run` 在独立临时目录中编译并运行 Verilog，返回 stdout / stderr 与 `wave.vcd`
- 编译、运行都有超时保护与输出大小限制，请求结束自动清理临时目录
- 仅监听 `127.0.0.1`，默认端口 `4173`；默认端口被占用时自动顺延（最多 +20）
- 不使用 shell 拼接命令，所有文件名严格校验，防止路径穿越

## 前置要求

- Node.js **>= 18**
- [Icarus Verilog](https://iverilog.fandom.com/wiki/Installation)（提供 `iverilog` 与 `vvp`，并确保在 `PATH` 中）

安装 Icarus Verilog：

```bash
# macOS
brew install icarus-verilog

# Ubuntu / Debian
sudo apt update && sudo apt install -y iverilog

# Windows：安装官方安装包，或使用 WSL / MSYS2 后按对应系统安装
```

检查是否安装成功：

```bash
iverilog -V
```

## 启动

```bash
cd web
node server.js --open     # 启动并自动打开浏览器
# 或
npm start                 # 启动，不自动打开浏览器
npm run start:open        # 启动并打开浏览器
```

启动成功后终端会打印：

```text
============================================================
Verilog 入门课网页版已启动: http://127.0.0.1:4173
按 Ctrl+C 停止
============================================================
```

如果找不到 `iverilog`，服务仍会启动，但会打印警告，`/api/health` 返回 `ok: false`。

### 端口与地址

| 方式 | 说明 |
| --- | --- |
| 默认 | `http://127.0.0.1:4173` |
| `node server.js --port 8080` | 指定端口（被占用时直接报错退出，exit 1） |
| `PORT=8080 node server.js` | 通过环境变量指定端口（同样视为显式指定） |
| `HOST=0.0.0.0 node server.js` | 修改监听地址（默认 `127.0.0.1`，仅本机可访问） |
| `node server.js --open` | 监听成功后自动打开浏览器（macOS `open` / Linux `xdg-open` / Windows `start`） |

未显式指定端口时，如果 `4173` 被占用，会自动尝试 `4174`、`4175`……最多 `4193`（+20）；全部占用才报错退出。

## 目录结构

```text
web/
├── server.js      # 零依赖 HTTP 服务：静态托管 + /api/health + /api/run
├── package.json   # 仅提供 npm start / start:open 脚本，无 dependencies
├── README.md      # 本说明
└── public/        # 前端静态资源（由前端提供）
    ├── index.html
    ├── styles.css
    ├── app.js
    └── lessons.js
```

## API 速查

所有 API 返回 `Content-Type: application/json; charset=utf-8` 与 `Cache-Control: no-cache`。

### GET /api/health

执行 `iverilog -V`（超时 3 秒），始终返回 HTTP 200。

```bash
curl http://127.0.0.1:4173/api/health
```

```json
{
  "ok": true,
  "iverilog": "Icarus Verilog version 13.0 (stable) (v13_0)",
  "node": "v26.12.1"
}
```

找不到 `iverilog` 时：

```json
{
  "ok": false,
  "error": "找不到 iverilog，请先安装 Icarus Verilog（macOS: brew install icarus-verilog）"
}
```

### POST /api/run

请求体（JSON，上限 1.5 MB）：

```json
{
  "files": [
    { "name": "and_gate.v", "content": "module and_gate ... endmodule" },
    { "name": "tb_and_gate.v", "content": "..." }
  ],
  "wantWave": true,
  "top": "tb_and_gate"
}
```

- `files`：必填，1–16 个文件；`name` 只能包含字母、数字、下划线、点、连字符且以 `.v` 结尾（不能含 `..`，不能重复）；`content` 为字符串，单文件 ≤ 200,000 字符，总计 ≤ 800,000 字符
- `wantWave`：可选布尔值，默认 `true`；为 `false` 时不读取 `wave.vcd`
- `top`：可选，合法模块名时传给 `iverilog -s top`；不合法则忽略
- 其他字段忽略

成功示例（HTTP 200）：

```json
{
  "ok": true,
  "stage": "run",
  "compile": { "ok": true, "stdout": "", "stderr": "" },
  "run": {
    "ok": true,
    "stdout": "time=30000  a=1  b=1  ->  y=1\n",
    "stderr": "",
    "exitCode": 0,
    "timedOut": false
  },
  "vcd": "$date\n\t...",
  "ms": 234
}
```

编译失败（HTTP 200，`ok: false`、`stage: "compile"`、`run: null`）：

```json
{
  "ok": false,
  "stage": "compile",
  "compile": { "ok": false, "stdout": "", "stderr": "bad.v:1: syntax error" },
  "run": null,
  "vcd": null,
  "ms": 45
}
```

仿真超时（HTTP 200，约 8 秒后返回）：

```json
{
  "ok": false,
  "stage": "run",
  "compile": { "ok": true, "stdout": "", "stderr": "" },
  "run": {
    "ok": false,
    "stdout": "",
    "stderr": "仿真超时（8 秒），已终止",
    "exitCode": null,
    "timedOut": true
  },
  "vcd": null,
  "ms": 8012
}
```

说明：

- `ok` 只表示「编译成功且仿真进程正常退出」，**不代表练习通过**；前端应根据 `run.stdout` 中的 `PASS` / `FAIL` 或退出码自行判分。
- `$finish` 正常结束的 `exitCode` 为 `0`。
- `wave.vcd` 超过 4 MB 时 `vcd` 为 `null`，并附加 `"vcdTooLarge": true`；没有生成 VCD 时 `vcd` 为 `null`。
- 编译超时 10 秒、仿真超时 8 秒；超时进程会被终止。

错误响应：

| 状态码 | 场景 | 响应体 |
| --- | --- | --- |
| 400 | 非法 JSON / 参数校验失败 | `{ "ok": false, "error": "具体原因" }` |
| 413 | 请求体超过 1.5 MB | `{ "ok": false, "error": "请求体过大" }` |
| 404 | 未知 `/api/*` 路由 | `{ "ok": false, "error": "Not found" }` |
| 405 | `/api/run` 非 POST、`/api/health` 非 GET（带 `Allow` 头） | `{ "ok": false, "error": "Method Not Allowed" }` |
| 500 | 未捕获的服务器内部错误 | `{ "ok": false, "error": "服务器内部错误:..." }` |

### 静态资源

- `GET /` 返回 `public/index.html`；其他 `GET /app.js` 等映射到 `public/` 下同名文件
- 仅支持 `GET` / `HEAD`，其他方法返回 `405`
- 响应带 `Cache-Control: no-cache`，方便本地开发刷新
- 未知路径返回 `404`；`/favicon.ico` 不存在时返回 `204`
- 路径穿越（如 `/../server.js`、`/%2e%2e/server.js`）返回 `403` 或 `404`

## 安全限制

- **临时目录隔离**：每次 `/api/run` 用 `fs.mkdtemp(os.tmpdir() + '/verilog-run-')` 创建独立目录，以该目录为 cwd 写入文件并运行 `iverilog` / `vvp`，结束后在 `finally` 中递归删除（成功、失败、超时都会清理）
- **不使用 shell**：通过 `execFile` 直接传参数数组，杜绝命令注入
- **文件名白名单**：`/^[A-Za-z0-9_.-]+\.v$/`，禁止 `..`、`/`、`\`、重复名，写入前再次校验 `path.basename`
- **大小限制**：请求体 1.5 MB；文件数 1–16；单文件内容 200,000 字符；总内容 800,000 字符；编译输出 2 MB；仿真输出 4 MB；返回的 VCD ≤ 4 MB
- **时间限制**：编译 10 秒、仿真 8 秒，超时自动终止子进程
- **网络限制**：默认只绑定 `127.0.0.1`，不对局域网/公网开放
- **静态资源**：仅 `GET` / `HEAD`，resolve 后必须位于 `public/` 目录内
- 本服务会在本机直接执行提交的 Verilog（仿真器支持 `$fopen` 等系统任务），请只在本机运行可信的学习代码，不要将服务暴露到公网

## 常见问题

**端口被占用？**

- 未指定端口时会自动顺延到 `4174` 等，终端会提示实际地址
- 显式 `--port` / `PORT` 被占用会报错退出，换一个端口即可：`node server.js --port 8080`
- 查看占用进程（macOS）：`lsof -i :4173`

**提示找不到 iverilog？**

```bash
brew install icarus-verilog      # macOS
iverilog -V                      # 确认输出中带版本号
which iverilog                   # 确认在 PATH 中
```

安装后重新启动服务；`/api/health` 应返回 `ok: true`。

**波形为空（`vcd: null`）？**

- testbench 需要包含波形导出语句，且文件名必须是 `wave.vcd`：

  ```verilog
  initial begin
      $dumpfile("wave.vcd");
      $dumpvars(0, tb_and_gate);
  end
  ```

- 请求中 `wantWave` 不能为 `false`
- 仿真在 `$dumpfile` 执行前就超时/出错，可能没有生成波形
- 波形文件超过 4 MB 时不会返回内容，响应中会出现 `vcdTooLarge: true`
- `$dumpvars(0, 顶层模块名)` 的顶层名要与 testbench 模块名一致

**页面打开是 404 / 空白？**

确认 `web/public/index.html` 及前端资源存在。服务端只负责托管 `public/` 目录，前端文件缺失时 `GET /` 会返回 404，但服务本身不会崩溃。

**停止服务**

在终端按 `Ctrl+C`（或发送 `SIGTERM`），服务会关闭监听并以退出码 0 退出。
