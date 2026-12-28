/* ==========================================================================
   Verilog 入门课 · 交互式学习网页 — 前端应用逻辑
   零依赖，原生 ES2020。结构：
     1. 常量 / 图标 / 工具函数
     2. 状态与本地持久化（进度、主题）
     3. API 请求封装
     4. 侧栏 / 顶栏 / 抽屉 / 主题
     5. 路由
     6. 首页
     7. 课程页（讲义 / 实验台 / 练习 / 自测）
     8. 代码编辑器（行号 + 高亮 overlay）
     9. 控制台渲染
    10. VCD 解析与 Canvas 波形查看器
    11. 弹窗 / Toast / 全局事件 / 启动
   ========================================================================== */

(function () {
  'use strict';

  /* ======================================================================
     1. 常量 / 图标 / 工具函数
     ====================================================================== */

  var PROGRESS_KEY = 'verilog-tutorial-progress-v1';
  var THEME_KEY = 'verilog-tutorial-theme';
  var ACCENTS = ['sky', 'emerald', 'amber', 'violet', 'rose'];
  var QUIZ_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  /* GitHub Pages 静态托管时没有 /api 后端：页面进入「在线预览模式」，讲义/编辑/自测/进度可用，仿真需本地运行。 */
  var ONLINE_PREVIEW = /(^|\.)github\.io$/i.test(window.location.hostname);
  var ONLINE_PREVIEW_MSG = '在线预览模式不支持仿真：请在本地克隆仓库后，于 web/ 目录运行 node server.js，再访问 http://127.0.0.1:4173';
  var REPO_URL = 'https://github.com/hajgawh/verilog-tutorial';

  var TAB_META = {
    theory: { label: '讲义', icon: 'book' },
    lab: { label: '实验台', icon: 'terminal' },
    practice: { label: '练习', icon: 'checkSquare' },
    quiz: { label: '自测', icon: 'help' }
  };

  var ICON_PATHS = {
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
    checkSquare: '<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/>',
    rotate: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>'
  };

  function icon(name, size) {
    var s = size || 18;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON_PATHS[name] || '') + '</svg>';
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      switch (ch) {
        case '&': return '&amp;';
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '"': return '&quot;';
        default: return '&#39;';
      }
    });
  }

  function str(value, fallback) {
    if (typeof value === 'string') return value;
    if (value == null) return fallback == null ? '' : fallback;
    return String(value);
  }

  function arr(value) {
    return Array.isArray(value) ? value : [];
  }

  function padNum(n) {
    var s = String(n == null ? '' : n);
    return (/^\d+$/.test(s) && s.length < 2) ? '0' + s : s;
  }

  function safeDecode(s) {
    try { return decodeURIComponent(s); } catch (e) { return s; }
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* ======================================================================
     2. 状态与本地持久化
     ====================================================================== */

  function emptyProgress() {
    return { exercises: {}, quizzes: {}, lastLesson: null };
  }

  var state = {
    course: null,
    route: { view: 'home' },
    progress: emptyProgress(),
    ui: {
      activeLab: {},
      activeExercise: {},
      activeFile: {},
      buffers: {},
      labResults: {},
      labRunning: {},
      exResults: {},
      exChecking: {},
      exNotice: {},
      hintOpen: {},
      mountedEditor: null
    },
    currentLabKey: null,
    currentExerciseKey: null,
    activeWave: null,
    sidebarOpen: false,
    theme: 'light',
    healthToken: 0,
    focusTabAfterRender: false,
    modal: null
  };

  function loadProgress() {
    var p = emptyProgress();
    try {
      var raw = localStorage.getItem(PROGRESS_KEY);
      if (!raw) return p;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return p;
      if (parsed.exercises && typeof parsed.exercises === 'object' && !Array.isArray(parsed.exercises)) {
        Object.keys(parsed.exercises).forEach(function (k) {
          var rec = parsed.exercises[k];
          if (!rec || typeof rec !== 'object') return;
          p.exercises[k] = {
            passed: rec.passed === true,
            attempts: (typeof rec.attempts === 'number' && isFinite(rec.attempts)) ? Math.max(0, Math.floor(rec.attempts)) : 0,
            passedAt: (typeof rec.passedAt === 'number' && isFinite(rec.passedAt)) ? rec.passedAt : null,
            viewedSolution: rec.viewedSolution === true
          };
        });
      }
      if (parsed.quizzes && typeof parsed.quizzes === 'object' && !Array.isArray(parsed.quizzes)) {
        Object.keys(parsed.quizzes).forEach(function (k) {
          var q = parsed.quizzes[k];
          if (!q || typeof q !== 'object' || !Array.isArray(q.answers)) return;
          p.quizzes[k] = { answers: q.answers.slice(), allCorrect: q.allCorrect === true };
        });
      }
      if (typeof parsed.lastLesson === 'string' || typeof parsed.lastLesson === 'number') {
        p.lastLesson = String(parsed.lastLesson);
      }
    } catch (err) {
      return emptyProgress();
    }
    return p;
  }

  function saveProgress() {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(state.progress));
    } catch (err) {
      /* 隐私模式或存储已满时静默忽略 */
    }
  }

  function getLesson(id) {
    if (!state.course) return null;
    var sid = String(id);
    for (var i = 0; i < state.course.lessons.length; i++) {
      if (state.course.lessons[i].id === sid) return state.course.lessons[i];
    }
    return null;
  }

  function getLastLesson() {
    if (!state.course) return null;
    var id = state.progress.lastLesson;
    if (!id) return null;
    return getLesson(id);
  }

  function exerciseKey(lessonId, exId) {
    return lessonId + '/' + exId;
  }

  function isExercisePassed(lessonId, exId) {
    var rec = state.progress.exercises[exerciseKey(lessonId, exId)];
    return !!(rec && rec.passed === true);
  }

  function incrementAttempt(lessonId, exId) {
    var key = exerciseKey(lessonId, exId);
    var rec = state.progress.exercises[key] || { passed: false, attempts: 0, passedAt: null, viewedSolution: false };
    rec.attempts = (typeof rec.attempts === 'number' ? rec.attempts : 0) + 1;
    state.progress.exercises[key] = rec;
    saveProgress();
  }

  function markExercisePassed(lessonId, exId) {
    var key = exerciseKey(lessonId, exId);
    var rec = state.progress.exercises[key] || { passed: false, attempts: 0, passedAt: null, viewedSolution: false };
    rec.passed = true;
    rec.passedAt = Date.now();
    if (!rec.attempts) rec.attempts = 1;
    state.progress.exercises[key] = rec;
    saveProgress();
  }

  function markViewedSolution(lessonId, exId) {
    var key = exerciseKey(lessonId, exId);
    var rec = state.progress.exercises[key] || { passed: false, attempts: 0, passedAt: null, viewedSolution: false };
    rec.viewedSolution = true;
    state.progress.exercises[key] = rec;
    saveProgress();
  }

  function getQuizAnswers(lessonId, count) {
    var stored = state.progress.quizzes[lessonId];
    var answers = [];
    for (var i = 0; i < count; i++) {
      var v = (stored && Array.isArray(stored.answers)) ? stored.answers[i] : null;
      if (typeof v !== 'number' || !isFinite(v) || v < 0 || Math.floor(v) !== v) v = null;
      answers.push(v);
    }
    return answers;
  }

  function isQuizAllCorrect(lesson) {
    var quiz = lesson.quiz || [];
    if (!quiz.length) return false;
    var answers = getQuizAnswers(lesson.id, quiz.length);
    for (var i = 0; i < quiz.length; i++) {
      if (answers[i] === null || answers[i] !== quiz[i].answer) return false;
    }
    return true;
  }

  function isLessonComplete(lesson) {
    if (!lesson) return false;
    var exercises = lesson.exercises || [];
    if (exercises.length > 0) {
      for (var i = 0; i < exercises.length; i++) {
        if (!isExercisePassed(lesson.id, exercises[i].id)) return false;
      }
      return true;
    }
    if ((lesson.quiz || []).length > 0) return isQuizAllCorrect(lesson);
    return false;
  }

  function lessonStatus(lesson) {
    if (isLessonComplete(lesson)) return 'done';
    var exercises = lesson.exercises || [];
    var anyActivity = false;
    if (exercises.length > 0) {
      for (var i = 0; i < exercises.length; i++) {
        var rec = state.progress.exercises[exerciseKey(lesson.id, exercises[i].id)];
        if (rec && (rec.passed || rec.attempts > 0 || rec.viewedSolution)) { anyActivity = true; break; }
      }
    }
    if (!anyActivity) {
      var answers = getQuizAnswers(lesson.id, (lesson.quiz || []).length);
      if (answers.some(function (a) { return a !== null; })) anyActivity = true;
    }
    if (anyActivity || state.progress.lastLesson === lesson.id) return 'progress';
    return 'idle';
  }

  function countExercises() {
    if (!state.course) return 0;
    return state.course.lessons.reduce(function (n, l) { return n + (l.exercises || []).length; }, 0);
  }

  function countPassedExercises() {
    if (!state.course) return 0;
    var n = 0;
    state.course.lessons.forEach(function (l) {
      (l.exercises || []).forEach(function (ex) {
        if (isExercisePassed(l.id, ex.id)) n++;
      });
    });
    return n;
  }

  /* ======================================================================
     3. 数据归一化与 API 封装
     ====================================================================== */

  function normalizeLab(lab, index) {
    var src = (lab && typeof lab === 'object') ? lab : {};
    var files = arr(src.files).filter(function (f) { return f && f.name; }).map(function (f) {
      return {
        name: String(f.name),
        role: f.role === 'testbench' ? 'testbench' : 'design',
        content: str(f.content, '')
      };
    });
    return {
      id: str(src.id, 'lab-' + (index + 1)),
      title: str(src.title, '实验 ' + (index + 1)),
      subtitle: str(src.subtitle, ''),
      descriptionHtml: str(src.descriptionHtml, ''),
      files: files,
      expectedOutput: str(src.expectedOutput, ''),
      waveformHint: str(src.waveformHint, '')
    };
  }

  function normalizeExercise(ex, index) {
    var src = (ex && typeof ex === 'object') ? ex : {};
    var files = arr(src.files).filter(function (f) { return f && f.name; }).map(function (f) {
      return {
        name: String(f.name),
        role: str(f.role, 'design'),
        content: str(f.content, '')
      };
    });
    var tb = (src.testbench && src.testbench.name)
      ? { name: String(src.testbench.name), content: str(src.testbench.content, '') }
      : { name: 'tb.v', content: '' };
    return {
      id: str(src.id, 'ex-' + (index + 1)),
      title: str(src.title, '练习 ' + (index + 1)),
      subtitle: str(src.subtitle, ''),
      taskHtml: str(src.taskHtml, ''),
      hintHtml: str(src.hintHtml, ''),
      checkInstructions: str(src.checkInstructions, ''),
      successMessage: str(src.successMessage, ''),
      files: files,
      testbench: tb,
      solutionFiles: arr(src.solutionFiles).filter(function (f) { return f && f.name; }).map(function (f) {
        return { name: String(f.name), content: str(f.content, '') };
      })
    };
  }

  function normalizeLesson(raw) {
    var src = (raw && typeof raw === 'object') ? raw : {};
    var id = str(src.id, '');
    var accent = ACCENTS.indexOf(src.accent) >= 0 ? src.accent : null;
    if (!accent) {
      var num = parseInt(id, 10);
      accent = ACCENTS[(isFinite(num) && num > 0) ? ((num - 1) % ACCENTS.length) : 0];
    }
    var numVal = (typeof src.number === 'number' && isFinite(src.number)) ? src.number : (parseInt(id, 10) || 0);
    var sections = arr(src.sections).map(function (s, i) {
      var sec = (s && typeof s === 'object') ? s : {};
      return { id: str(sec.id, 'sec-' + i), title: str(sec.title, ''), html: str(sec.html, '') };
    });
    var quiz = arr(src.quiz).map(function (q, i) {
      var item = (q && typeof q === 'object') ? q : {};
      var options = arr(item.options).map(function (o) { return String(o); });
      var answer = (typeof item.answer === 'number' && isFinite(item.answer)) ? item.answer : 0;
      return {
        id: str(item.id, 'q' + (i + 1)),
        question: str(item.question, ''),
        options: options,
        answer: answer,
        explain: str(item.explain, '')
      };
    });
    return {
      id: id,
      number: numVal,
      title: str(src.title, '未命名课程'),
      shortTitle: str(src.shortTitle, str(src.title, '课程')),
      subtitle: str(src.subtitle, ''),
      duration: str(src.duration, ''),
      accent: accent,
      concepts: arr(src.concepts).map(function (c) { return String(c); }),
      summary: str(src.summary, ''),
      objectives: arr(src.objectives).map(function (o) { return String(o); }),
      sections: sections,
      labs: arr(src.labs).map(normalizeLab),
      exercises: arr(src.exercises).map(normalizeExercise),
      challenges: arr(src.challenges).map(function (c) {
        var item = (c && typeof c === 'object') ? c : {};
        return { title: str(item.title, ''), html: str(item.html, '') };
      }),
      quiz: quiz
    };
  }

  function normalizeCourse(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.lessons)) return null;
    var meta = (raw.meta && typeof raw.meta === 'object') ? raw.meta : {};
    var lessons = raw.lessons
      .filter(function (l) { return l && typeof l === 'object' && l.id != null; })
      .map(normalizeLesson);
    return {
      meta: {
        title: str(meta.title, 'Verilog 入门课'),
        subtitle: str(meta.subtitle, '手把手版 · 交互式学习'),
        tagline: str(meta.tagline, ''),
        description: str(meta.description, '')
      },
      cheatSheetHtml: str(raw.cheatSheetHtml, ''),
      rules: arr(raw.rules).map(function (r, i) {
        var item = (r && typeof r === 'object') ? r : {};
        return { title: str(item.title, '铁律 ' + (i + 1)), text: str(item.text, '') };
      }),
      lessons: lessons
    };
  }

  function ApiError(message, status, data) {
    this.name = 'ApiError';
    this.message = message || '请求失败';
    this.status = status;
    this.data = data;
  }
  ApiError.prototype = Object.create(Error.prototype);
  ApiError.prototype.constructor = ApiError;

  async function apiRequest(path, options, timeoutMs) {
    if (ONLINE_PREVIEW) throw new ApiError(ONLINE_PREVIEW_MSG, 0, null);
    var opts = options || {};
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, timeoutMs || 20000);
    try {
      var headers = {};
      if (opts.headers) {
        Object.keys(opts.headers).forEach(function (k) { headers[k] = opts.headers[k]; });
      }
      if (opts.body != null && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
      var res = await fetch(path, {
        method: opts.method || 'GET',
        headers: headers,
        body: opts.body,
        signal: controller.signal,
        cache: 'no-store'
      });
      var text = '';
      try { text = await res.text(); } catch (e) { text = ''; }
      var data = null;
      var jsonError = false;
      if (text) {
        try { data = JSON.parse(text); } catch (e) { jsonError = true; }
      }
      if (!res.ok) {
        var msg;
        if (data && typeof data.error === 'string' && data.error) msg = data.error;
        else if (jsonError) msg = '服务返回了无法解析的内容（HTTP ' + res.status + '）';
        else msg = '请求失败（HTTP ' + res.status + '）';
        throw new ApiError(msg, res.status, data);
      }
      if (jsonError) throw new ApiError('服务返回了无法解析的内容，请确认后端运行正常', res.status, null);
      if (data == null) throw new ApiError('服务返回了空响应', res.status, null);
      return data;
    } catch (err) {
      if (err && err.name === 'ApiError') throw err;
      if (err && err.name === 'AbortError') throw new ApiError('请求超时：本地仿真服务没有及时响应');
      throw new ApiError('无法连接本地仿真服务：请确认已在 verilog_tutorial/web 目录运行 node server.js');
    } finally {
      clearTimeout(timer);
    }
  }

  /* ======================================================================
     4. 主题 / 侧栏 / 顶栏
     ====================================================================== */

  function initTheme() {
    var theme = null;
    try { theme = localStorage.getItem(THEME_KEY); } catch (e) { theme = null; }
    if (theme !== 'light' && theme !== 'dark') {
      theme = document.documentElement.getAttribute('data-theme');
    }
    if (theme !== 'light' && theme !== 'dark') {
      theme = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    }
    applyTheme(theme, false);
  }

  function applyTheme(theme, persist) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    if (persist) {
      try { localStorage.setItem(THEME_KEY, state.theme); } catch (e) { /* ignore */ }
    }
    updateThemeButton();
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#0d1117' : '#f5f3ee');
  }

  function updateThemeButton() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    var dark = state.theme === 'dark';
    btn.innerHTML = dark ? icon('sun', 18) : icon('moon', 18);
    var label = dark ? '切换到浅色主题' : '切换到深色主题';
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  }

  function toggleTheme() {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark', true);
    if (state.activeWave && typeof state.activeWave.redraw === 'function') state.activeWave.redraw();
  }

  function openSidebar() {
    var sb = document.getElementById('sidebar');
    var ov = document.getElementById('sidebar-overlay');
    var btn = document.getElementById('menu-btn');
    if (!sb) return;
    state.sidebarOpen = true;
    sb.classList.add('open');
    if (ov) {
      ov.classList.add('is-open');
      ov.setAttribute('aria-hidden', 'false');
    }
    if (btn) btn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
    var first = sb.querySelector('.side-home');
    if (first) {
      try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); }
    }
  }

  function closeSidebar(restoreFocus) {
    var sb = document.getElementById('sidebar');
    var ov = document.getElementById('sidebar-overlay');
    var btn = document.getElementById('menu-btn');
    var wasOpen = state.sidebarOpen;
    state.sidebarOpen = false;
    if (sb) sb.classList.remove('open');
    if (ov) {
      ov.classList.remove('is-open');
      ov.setAttribute('aria-hidden', 'true');
    }
    if (btn) btn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
    if (restoreFocus && wasOpen && btn) {
      try { btn.focus({ preventScroll: true }); } catch (e) { btn.focus(); }
    }
  }

  function renderSidebar(route) {
    if (!state.course) return;
    var lessons = state.course.lessons;
    var listEl = document.getElementById('side-lessons');
    var footEl = document.getElementById('sidebar-foot');
    var homeLink = document.getElementById('side-home-link');

    if (homeLink) {
      var onHome = route.view === 'home';
      homeLink.classList.toggle('active', onHome);
      if (onHome) homeLink.setAttribute('aria-current', 'page');
      else homeLink.removeAttribute('aria-current');
    }

    if (listEl) {
      listEl.innerHTML = lessons.map(function (l) {
        var status = lessonStatus(l);
        var done = status === 'done';
        var active = route.view === 'lesson' && route.lessonId === l.id;
        var sub = done ? '已完成' : (status === 'progress' ? '进行中' : (l.subtitle || '未开始'));
        return '<li><a class="side-lesson accent-' + l.accent + (active ? ' active' : '') + (done ? ' done' : '') + (status === 'progress' ? ' progress' : '') + '" href="#/lesson/' + encodeURIComponent(l.id) + '"' + (active ? ' aria-current="page"' : '') + '>' +
          '<span class="side-num" aria-hidden="true">' + (done ? icon('check', 13) : escapeHtml(padNum(l.number))) + '</span>' +
          '<span class="side-text"><span class="side-title">' + escapeHtml(l.shortTitle || l.title) + '</span><span class="side-sub">' + escapeHtml(sub) + '</span></span>' +
          (status === 'progress' ? '<span class="side-dot" aria-hidden="true"></span>' : '') +
          '</a></li>';
      }).join('');
    }

    if (footEl) {
      var totalLessons = lessons.length;
      var doneLessons = lessons.filter(isLessonComplete).length;
      var totalEx = countExercises();
      var passedEx = countPassedExercises();
      var pct = totalLessons ? Math.round(doneLessons / totalLessons * 100) : 0;
      footEl.innerHTML =
        '<div class="side-progress-card">' +
          '<div class="side-progress-top"><span>学习进度</span><strong>' + doneLessons + ' / ' + totalLessons + ' 课</strong></div>' +
          '<div class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + totalLessons + '" aria-valuenow="' + doneLessons + '" aria-label="总进度"><span style="width:' + pct + '%"></span></div>' +
          '<div class="side-progress-sub">已通过 ' + passedEx + ' / ' + totalEx + ' 道练习</div>' +
        '</div>' +
        '<a class="side-cheat" href="#/cheatsheet">' + icon('book', 15) + '<span>语法速查表</span></a>';
    }
  }

  function updateTopbar(route) {
    var titleEl = document.getElementById('topbar-title');
    if (!titleEl) return;
    if (route.view === 'lesson') {
      var l = getLesson(route.lessonId);
      titleEl.textContent = l ? ('第 ' + padNum(l.number) + ' 课 · ' + l.title) : '';
    } else {
      titleEl.textContent = '首页 · 课程总览';
    }
  }

  function updateDocumentTitle(route) {
    var base = (state.course && state.course.meta.title) || 'Verilog 入门课';
    if (route.view === 'lesson') {
      var l = getLesson(route.lessonId);
      document.title = l ? ('第 ' + padNum(l.number) + ' 课 · ' + l.shortTitle + ' — ' + base) : base;
    } else {
      document.title = base + ' · 交互式自学';
    }
  }

  /* ======================================================================
     5. 路由
     ====================================================================== */

  function getAvailableTabs(lesson) {
    var tabs = ['theory'];
    if ((lesson.labs || []).length > 0) tabs.push('lab');
    if ((lesson.exercises || []).length > 0 || (lesson.challenges || []).length > 0) tabs.push('practice');
    if ((lesson.quiz || []).length > 0) tabs.push('quiz');
    return tabs;
  }

  function parseRoute() {
    var raw = location.hash || '';
    raw = raw.replace(/^#/, '');
    if (raw === '' || raw === '/') return { view: 'home' };
    var clean = raw.replace(/^\/+/, '');
    if (clean === 'cheatsheet') return { view: 'home', scrollTo: 'cheatsheet' };
    var parts = clean.split('/').filter(Boolean);
    if (parts[0] === 'lesson' && parts[1]) {
      var lesson = getLesson(safeDecode(parts[1]));
      if (lesson) {
        var tabs = getAvailableTabs(lesson);
        var tab = parts[2] ? safeDecode(parts[2]) : 'theory';
        if (tabs.indexOf(tab) < 0) tab = 'theory';
        return { view: 'lesson', lessonId: lesson.id, tab: tab };
      }
      return { view: 'home' };
    }
    return { view: 'home' };
  }

  function destroyActiveWave() {
    if (state.activeWave) {
      try { state.activeWave.destroy(); } catch (e) { /* ignore */ }
      state.activeWave = null;
    }
  }

  function scrollToTopInstant() {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } catch (e) {
      var root = document.documentElement;
      var prev = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, 0);
      root.style.scrollBehavior = prev;
    }
  }

  function scrollToCheatsheet() {
    var target = document.getElementById('cheatsheet');
    if (!target) return;
    var smooth = !prefersReducedMotion();
    try {
      target.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant', block: 'start' });
    } catch (e) {
      if (smooth) target.scrollIntoView(true);
      else {
        var root = document.documentElement;
        var prev = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';
        target.scrollIntoView(true);
        root.style.scrollBehavior = prev;
      }
    }
  }

  function renderRoute() {
    if (!state.course) {
      renderFatal();
      return;
    }
    var route = parseRoute();
    state.route = route;
    destroyActiveWave();
    state.currentLabKey = null;
    state.currentExerciseKey = null;
    state.ui.mountedEditor = null;
    closeSidebar(false);

    if (route.view === 'lesson') {
      var current = getLesson(route.lessonId);
      if (current && state.progress.lastLesson !== current.id) {
        state.progress.lastLesson = current.id;
        saveProgress();
      }
    }

    updateTopbar(route);
    renderSidebar(route);
    var app = document.getElementById('app');
    if (!app) return;
    if (route.view === 'lesson') {
      var lesson = getLesson(route.lessonId);
      if (lesson) renderLessonView(app, lesson, route.tab);
      else renderHomeView(app, route);
    } else {
      renderHomeView(app, route);
    }

    if (route.scrollTo === 'cheatsheet') {
      requestAnimationFrame(scrollToCheatsheet);
    } else {
      scrollToTopInstant();
    }
    updateDocumentTitle(route);
  }

  /* ======================================================================
     6. 首页
     ====================================================================== */

  var HERO_ART = '<svg class="hero-art" viewBox="0 0 420 300" fill="none" aria-hidden="true">' +
    '<g stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M20 60h90l30 30h85"/><path d="M140 90v70h70"/><path d="M210 160h70l30-30h90"/>' +
      '<path d="M60 210h80l40-40"/><path d="M300 90v50h60"/><path d="M250 240h100"/><path d="M110 130H50"/>' +
      '<path d="M330 180v50l30 30"/><path d="M175 68v-28h60"/>' +
    '</g>' +
    '<g fill="currentColor">' +
      '<circle cx="20" cy="60" r="4"/><circle cx="140" cy="90" r="4"/><circle cx="210" cy="160" r="4"/>' +
      '<circle cx="400" cy="130" r="4"/><circle cx="60" cy="210" r="4"/><circle cx="300" cy="90" r="4"/>' +
      '<circle cx="360" cy="140" r="4"/><circle cx="250" cy="240" r="4"/><circle cx="350" cy="240" r="4"/>' +
      '<circle cx="50" cy="130" r="4"/><circle cx="360" cy="260" r="4"/><circle cx="175" cy="40" r="4"/>' +
    '</g>' +
    '<rect x="175" y="68" width="70" height="46" rx="9" stroke="currentColor" stroke-width="1.5"/>' +
    '<path d="M195 91h30M210 78v26" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
    '</svg>';

  function setOnlineNotice(target) {
    target.innerHTML =
      '<div class="health-state ok">' +
        '<span class="health-dot"></span>' +
        '<div class="health-text">' +
          '<strong>在线预览模式</strong>' +
          '<span class="health-detail">当前页面托管在 GitHub Pages，只提供静态内容：讲义、代码编辑、自测题与学习进度均可正常使用。</span>' +
          '<span class="health-tip">仿真运行、自动判分与 VCD 波形需要本地 iverilog 后端：克隆仓库后在 <code>web/</code> 目录运行 <code>node server.js</code>，再访问 <code>http://127.0.0.1:4173</code>。<a href="' + REPO_URL + '" target="_blank" rel="noopener">查看仓库与运行说明 ↗</a></span>' +
        '</div>' +
      '</div>';
  }

  function setHealthFailure(target, detail) {
    target.innerHTML =
      '<div class="health-state fail">' +
        '<span class="health-dot warn"></span>' +
        '<div class="health-text">' +
          '<strong>仿真服务未连接</strong>' +
          '<p class="health-tip">请在 <code>verilog_tutorial/web</code> 目录运行 <code>node server.js</code> 后刷新此页面。</p>' +
          '<span class="health-detail">' + escapeHtml(detail) + '</span>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="health-retry">' + icon('refresh', 14) + '<span>重试连接</span></button>' +
        '</div>' +
      '</div>';
    var retry = target.querySelector('#health-retry');
    if (retry) retry.addEventListener('click', checkHealth);
  }

  async function checkHealth() {
    var token = ++state.healthToken;
    var body = document.getElementById('health-body');
    if (!body) return;
    body.innerHTML = '<div class="health-loading"><span class="spinner"></span><span>' + (ONLINE_PREVIEW ? '正在检查运行环境…' : '正在检查本地仿真服务…') + '</span></div>';
    try {
      var data = await apiRequest('/api/health', { method: 'GET' }, 5000);
      if (token !== state.healthToken) return;
      var target = document.getElementById('health-body');
      if (!target) return;
      if (data && data.ok) {
        var iv = data.iverilog ? String(data.iverilog) : 'Icarus Verilog 已就绪';
        var node = data.node ? String(data.node) : '';
        target.innerHTML =
          '<div class="health-state ok">' +
            '<span class="health-dot"></span>' +
            '<div class="health-text">' +
              '<strong>仿真服务已连接</strong>' +
              '<span class="health-detail">' + escapeHtml(iv) + (node ? ' · Node ' + escapeHtml(node) : '') + '</span>' +
              '<span class="health-note">可以运行真实 iverilog 仿真与自动判分。</span>' +
            '</div>' +
          '</div>';
      } else {
        setHealthFailure(target, (data && data.error) ? String(data.error) : '健康检查返回 ok:false');
      }
    } catch (err) {
      if (token !== state.healthToken) return;
      var failTarget = document.getElementById('health-body');
      if (!failTarget) return;
      if (ONLINE_PREVIEW) {
        setOnlineNotice(failTarget);
        return;
      }
      setHealthFailure(failTarget, (err && err.message) ? err.message : '未知错误');
    }
  }

  function renderHomeView(app, route) {
    var meta = state.course.meta;
    var lessons = state.course.lessons;
    var totalLessons = lessons.length;
    var last = getLastLesson();
    var first = lessons[0] || null;
    var target = last || first;
    var ctaHref = target ? '#/lesson/' + encodeURIComponent(target.id) : '#/';
    var ctaLabel = last ? '继续学习' : '开始学习';
    var ctaDetail = target ? ('第 ' + padNum(target.number) + ' 课 · ' + (target.shortTitle || target.title)) : '';
    var totalEx = countExercises();
    var passedEx = countPassedExercises();
    var completedLessons = lessons.filter(isLessonComplete).length;
    var pct = totalLessons ? Math.round(completedLessons / totalLessons * 100) : 0;
    var quizLessons = lessons.filter(function (l) { return (l.quiz || []).length > 0; });
    var perfectQuizzes = quizLessons.filter(isQuizAllCorrect).length;

    var courseCards = lessons.map(function (l) {
      var status = lessonStatus(l);
      var done = status === 'done';
      var statusText = done ? '✓ 已完成' : (status === 'progress' ? '进行中' : '未开始');
      var concepts = l.concepts || [];
      var shown = concepts.slice(0, 3);
      var more = concepts.length - shown.length;
      return '<a class="course-card accent-' + l.accent + (done ? ' done' : '') + (status === 'progress' ? ' progress' : '') + '" href="#/lesson/' + encodeURIComponent(l.id) + '">' +
        '<div class="course-card-top">' +
          '<span class="course-num" aria-hidden="true">' + escapeHtml(padNum(l.number)) + '</span>' +
          (l.duration ? '<span class="course-duration">' + escapeHtml(l.duration) + '</span>' : '') +
        '</div>' +
        '<h3>' + escapeHtml(l.title) + '</h3>' +
        (l.subtitle ? '<p>' + escapeHtml(l.subtitle) + '</p>' : '') +
        (concepts.length ? '<div class="course-tags">' + shown.map(function (c) { return '<span class="course-tag">' + escapeHtml(c) + '</span>'; }).join('') + (more > 0 ? '<span class="course-tag">+' + more + '</span>' : '') + '</div>' : '') +
        '<div class="course-card-foot"><span class="course-status">' + statusText + '</span><span class="course-arrow" aria-hidden="true">' + icon('arrowRight', 16) + '</span></div>' +
      '</a>';
    }).join('');

    var rulesHtml = state.course.rules.length
      ? '<div class="rules-grid">' + state.course.rules.map(function (r, i) {
          return '<article class="rule-card"><span class="rule-num">' + escapeHtml(r.title || ('铁律 ' + (i + 1))) + '</span><p>' + escapeHtml(r.text) + '</p></article>';
        }).join('') + '</div>'
      : '';

    var cheatHtml = state.course.cheatSheetHtml
      ? '<div class="cheat-card"><div class="prose cheat-prose">' + state.course.cheatSheetHtml + '</div></div>'
      : '<div class="empty-card">语法速查表暂时为空。</div>';

    app.innerHTML =
      '<div class="home-view">' +
        '<section class="hero">' +
          HERO_ART +
          '<span class="hero-badge">' + (ONLINE_PREVIEW ? '交互式自学 · 在线预览版' : '交互式自学 · 真实 iverilog 仿真') + '</span>' +
          '<h1>' + escapeHtml(meta.title) + '</h1>' +
          (meta.tagline ? '<p class="hero-tagline">' + escapeHtml(meta.tagline) + '</p>' : '') +
          (meta.description ? '<p class="hero-desc">' + escapeHtml(meta.description) + '</p>' : '') +
          '<div class="hero-actions">' +
            '<a class="btn btn-primary btn-lg" href="' + ctaHref + '">' + ctaLabel + (ctaDetail ? '：' + escapeHtml(ctaDetail) : '') + ' →</a>' +
            '<a class="btn btn-secondary btn-lg" href="#/cheatsheet">' + icon('book', 16) + '<span>查看语法速查表</span></a>' +
          '</div>' +
          '<div class="hero-stats">' +
            '<span><strong>' + totalLessons + '</strong> 课系统讲义</span>' +
            '<span><strong>' + totalEx + '</strong> 道自动判分练习</span>' +
            '<span><strong>' + quizLessons.length + '</strong> 组自测题</span>' +
            '<span><strong>VCD</strong> 波形查看器</span>' +
          '</div>' +
        '</section>' +

        '<div class="home-dashboard">' +
          '<section class="card progress-card">' +
            '<div class="card-head">' +
              '<span class="section-kicker">学习进度</span>' +
              '<h2>' + (completedLessons === totalLessons && totalLessons > 0 ? '全部课程已完成，漂亮！' : '继续你的硬件之旅') + '</h2>' +
            '</div>' +
            '<div class="progress-big"><span class="progress-num">' + completedLessons + '</span><span class="progress-den">/ ' + totalLessons + ' 课已完成</span></div>' +
            '<div class="progress-bar progress-bar-lg" role="progressbar" aria-valuemin="0" aria-valuemax="' + totalLessons + '" aria-valuenow="' + completedLessons + '" aria-label="课程完成进度"><span style="width:' + pct + '%"></span></div>' +
            '<div class="progress-stats">' +
              '<div class="stat-chip"><span class="stat-val">' + passedEx + ' / ' + totalEx + '</span><span class="stat-label">练习通过</span></div>' +
              '<div class="stat-chip"><span class="stat-val">' + perfectQuizzes + ' / ' + quizLessons.length + '</span><span class="stat-label">自测全对</span></div>' +
              '<div class="stat-chip"><span class="stat-val">' + (last ? '第 ' + padNum(last.number) + ' 课' : '—') + '</span><span class="stat-label">上次学习</span></div>' +
            '</div>' +
            '<div class="progress-cta"><a class="btn btn-secondary" href="' + ctaHref + '"><span>' + ctaLabel + (ctaDetail ? '：' + escapeHtml(ctaDetail) : '') + '</span><span aria-hidden="true">→</span></a></div>' +
          '</section>' +
          '<section class="card health-card" aria-labelledby="health-heading">' +
            '<div class="card-head">' +
              '<span class="section-kicker">' + (ONLINE_PREVIEW ? '运行环境' : '仿真环境') + '</span>' +
              '<h2 id="health-heading">' + (ONLINE_PREVIEW ? '在线预览模式' : '本地仿真服务') + '</h2>' +
            '</div>' +
            '<div id="health-body" class="health-body"><div class="health-loading"><span class="spinner"></span><span>正在检查本地仿真服务…</span></div></div>' +
          '</section>' +
        '</div>' +

        '<section class="home-section" id="course-map" aria-labelledby="course-map-title">' +
          '<div class="section-head">' +
            '<div><span class="section-kicker">课程地图</span><h2 id="course-map-title">' + totalLessons + ' 课，从一根导线到一台小 CPU</h2></div>' +
            '<p class="section-desc">每课都有讲义、可运行实验、自动判分练习和自测；学习进度自动保存在浏览器里。</p>' +
          '</div>' +
          '<div class="course-grid">' + (courseCards || '<div class="empty-card">课程列表为空。</div>') + '</div>' +
        '</section>' +

        '<section class="home-section" id="cheatsheet" aria-labelledby="cheatsheet-title">' +
          '<div class="section-head">' +
            '<div><span class="section-kicker">随时查阅</span><h2 id="cheatsheet-title">语法速查表</h2></div>' +
            '<p class="section-desc">写代码卡住时回来查一查，配合下面的三条铁律一起用。</p>' +
          '</div>' +
          cheatHtml +
          rulesHtml +
        '</section>' +

        '<footer class="home-footer">' +
          (ONLINE_PREVIEW
            ? '<p>当前为 GitHub Pages 在线预览：讲义、代码编辑、自测与学习进度可用；仿真、自动判分与波形需克隆仓库后在 <code>web/</code> 目录运行 <code>node server.js</code>。源码与说明见 <a href="' + REPO_URL + '" target="_blank" rel="noopener">GitHub 仓库</a>。</p>'
            : '<p>提示：学习前请确认本地已安装 iverilog（终端运行 <code>iverilog -V</code> 查看版本），并在 <code>verilog_tutorial/web</code> 目录启动 <code>node server.js</code>。</p>') +
          '<p>本网页版在原 verilog_tutorial 项目基础上升级而来，' + (ONLINE_PREVIEW ? '本地运行时所有编译、仿真与判分都在本机完成。' : '所有编译、仿真与判分都在本机完成。') + '</p>' +
        '</footer>' +
      '</div>';

    checkHealth();
  }

  /* ======================================================================
     7. 课程页
     ====================================================================== */

  function refreshProgressUI() {
    if (!state.course) return;
    renderSidebar(state.route);
    if (state.route.view === 'lesson') {
      var lesson = getLesson(state.route.lessonId);
      if (!lesson) return;
      var status = lessonStatus(lesson);
      var badge = document.querySelector('.lesson-state');
      if (badge) {
        badge.classList.remove('done', 'progress');
        if (status === 'done') {
          badge.classList.add('done');
          badge.textContent = '✓ 已完成';
        } else if (status === 'progress') {
          badge.classList.add('progress');
          badge.textContent = '进行中';
        } else {
          badge.textContent = '未开始';
        }
      }
      var nextLink = document.querySelector('.pager-link.next');
      if (nextLink) {
        var href = nextLink.getAttribute('href') || '';
        if (href.indexOf('#/lesson/') === 0) {
          var ready = status === 'done';
          nextLink.classList.toggle('is-ready', ready);
          var small = nextLink.querySelector('small');
          if (small) small.textContent = ready ? '完成本课，去下一课' : '下一课';
        }
      }
    }
  }

  function renderLessonView(app, lesson, tab) {
    state.currentLabKey = null;
    state.currentExerciseKey = null;
    var idx = state.course.lessons.indexOf(lesson);
    var prev = idx > 0 ? state.course.lessons[idx - 1] : null;
    var next = idx < state.course.lessons.length - 1 ? state.course.lessons[idx + 1] : null;
    var status = lessonStatus(lesson);
    var complete = status === 'done';
    var tabs = getAvailableTabs(lesson);
    var counts = {
      lab: (lesson.labs || []).length > 1 ? (lesson.labs || []).length : 0,
      practice: (lesson.exercises || []).length || (lesson.challenges || []).length,
      quiz: (lesson.quiz || []).length
    };
    var statusLabel = complete ? '✓ 已完成' : (status === 'progress' ? '进行中' : '未开始');
    var statusClass = complete ? 'done' : (status === 'progress' ? 'progress' : '');

    var pager = '<nav class="lesson-pager" aria-label="课程翻页">';
    if (prev) {
      pager += '<a class="pager-link prev" href="#/lesson/' + encodeURIComponent(prev.id) + '"><small>← 上一课</small><strong>' + escapeHtml(padNum(prev.number)) + ' · ' + escapeHtml(prev.shortTitle) + '</strong></a>';
    } else {
      pager += '<div class="pager-spacer"></div>';
    }
    if (next) {
      pager += '<a class="pager-link next' + (complete ? ' is-ready' : '') + '" href="#/lesson/' + encodeURIComponent(next.id) + '"><small>' + (complete ? '完成本课，去下一课' : '下一课') + '</small><strong>' + escapeHtml(padNum(next.number)) + ' · ' + escapeHtml(next.shortTitle) + ' →</strong></a>';
    } else {
      pager += '<a class="pager-link next' + (complete ? ' is-ready' : '') + '" href="#/"><small>' + (complete ? '全部课程完成' : '已是最后一课') + '</small><strong>回到课程总览 →</strong></a>';
    }
    pager += '</nav>';

    var tabButtons = tabs.map(function (t) {
      var meta = TAB_META[t];
      var c = counts[t];
      return '<button type="button" class="tab-btn' + (t === tab ? ' active' : '') + '" role="tab" aria-selected="' + (t === tab ? 'true' : 'false') + '" aria-controls="tab-panel" id="tab-' + t + '" data-tab="' + t + '">' +
        icon(meta.icon, 16) + '<span>' + meta.label + '</span>' + (c ? '<span class="tab-count">' + c + '</span>' : '') +
      '</button>';
    }).join('');

    app.innerHTML =
      '<div class="lesson-view accent-' + lesson.accent + '">' +
        '<div class="crumbs">' +
          '<a class="crumb-link" href="#/">' + icon('arrowLeft', 14) + '<span>课程总览</span></a>' +
          '<span class="crumb-sep">/</span>' +
          '<span>第 ' + escapeHtml(padNum(lesson.number)) + ' 课</span>' +
        '</div>' +
        '<header class="lesson-head">' +
          '<div class="lesson-head-top">' +
            '<span class="lesson-badge" aria-hidden="true">' + escapeHtml(padNum(lesson.number)) + '</span>' +
            '<div class="lesson-head-text">' +
              '<div class="lesson-eyebrow">第 ' + escapeHtml(padNum(lesson.number)) + ' 课' + (lesson.duration ? ' · ' + escapeHtml(lesson.duration) : '') + '</div>' +
              '<h1>' + escapeHtml(lesson.title) + '</h1>' +
              (lesson.subtitle ? '<p class="lesson-subtitle">' + escapeHtml(lesson.subtitle) + '</p>' : '') +
            '</div>' +
            '<span class="lesson-state ' + statusClass + '">' + statusLabel + '</span>' +
          '</div>' +
          (lesson.concepts.length ? '<div class="tag-row">' + lesson.concepts.map(function (c) { return '<span class="tag">' + escapeHtml(c) + '</span>'; }).join('') + '</div>' : '') +
        '</header>' +
        '<div class="tabbar" role="tablist" aria-label="课程内容">' + tabButtons + '</div>' +
        '<div class="tab-panel" id="tab-panel" role="tabpanel" aria-labelledby="tab-' + tab + '"></div>' +
        pager +
      '</div>';

    app.querySelectorAll('.tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.dataset.tab;
        if (!target || target === tab) return;
        state.focusTabAfterRender = true;
        location.hash = '#/lesson/' + encodeURIComponent(lesson.id) + '/' + target;
      });
    });

    var panel = app.querySelector('#tab-panel');
    if (!panel) return;
    if (tab === 'lab') renderLabTab(panel, lesson);
    else if (tab === 'practice') renderPracticeTab(panel, lesson);
    else if (tab === 'quiz') renderQuizTab(panel, lesson);
    else renderTheoryTab(panel, lesson);

    if (state.focusTabAfterRender) {
      state.focusTabAfterRender = false;
      var active = app.querySelector('.tab-btn.active');
      if (active) {
        try { active.focus({ preventScroll: true }); } catch (e) { active.focus(); }
      }
    }
  }

  /* ---------- 7.1 讲义 tab ---------- */

  function renderTheoryTab(panel, lesson) {
    var objectives = lesson.objectives || [];
    var sections = lesson.sections || [];
    var hasLab = (lesson.labs || []).length > 0;
    var hasPractice = (lesson.exercises || []).length > 0 || (lesson.challenges || []).length > 0;
    var hasQuiz = (lesson.quiz || []).length > 0;
    var parts = [];

    if (objectives.length) {
      parts.push(
        '<section class="objectives-card">' +
          '<div class="objectives-head">' + icon('target', 19) + '<h2>你将学会</h2></div>' +
          '<ul class="objectives-list">' + objectives.map(function (o) {
            return '<li><span class="obj-check" aria-hidden="true">✓</span><span>' + escapeHtml(o) + '</span></li>';
          }).join('') + '</ul>' +
        '</section>'
      );
    }

    if (!sections.length) {
      parts.push('<div class="empty-card">本课讲义正在整理中，可以先去看看实验台或练习。</div>');
    } else {
      sections.forEach(function (sec) {
        parts.push(
          '<section class="paper-section"' + (sec.id ? ' id="sec-' + escapeHtml(sec.id) + '"' : '') + '>' +
            '<h2>' + escapeHtml(sec.title) + '</h2>' +
            '<div class="prose">' + (sec.html || '') + '</div>' +
          '</section>'
        );
      });
    }

    var ctaButtons = [];
    if (hasLab) {
      ctaButtons.push('<button type="button" class="btn btn-primary" data-goto-tab="lab">去实验台动手试试 →</button>');
    }
    if (hasPractice) {
      ctaButtons.push('<button type="button" class="btn ' + (hasLab ? 'btn-secondary' : 'btn-primary') + '" data-goto-tab="practice">去做练习 →</button>');
    }
    if (!hasLab && !hasPractice && hasQuiz) {
      ctaButtons.push('<button type="button" class="btn btn-primary" data-goto-tab="quiz">去自测 →</button>');
    }
    if (ctaButtons.length) {
      parts.push(
        '<div class="theory-cta">' +
          '<div class="theory-cta-text"><strong>读完了，动手试试</strong><span>在真实仿真器里跑一跑、改一改，知识才算真正装进脑子。</span></div>' +
          '<div class="theory-cta-actions">' + ctaButtons.join('') + '</div>' +
        '</div>'
      );
    }

    panel.innerHTML = parts.join('');
    panel.querySelectorAll('[data-goto-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        location.hash = '#/lesson/' + encodeURIComponent(lesson.id) + '/' + btn.dataset.gotoTab;
      });
    });
  }

  /* ---------- 7.2 实验台 tab ---------- */

  function labKeyOf(lessonId, labId) {
    return lessonId + '/' + labId;
  }

  function labBufKey(lessonId, labId, fileName) {
    return 'lab:' + lessonId + '/' + labId + '/' + fileName;
  }

  function exKeyOf(lessonId, exId) {
    return lessonId + '/' + exId;
  }

  function exBufKey(lessonId, exId, fileName) {
    return 'ex:' + lessonId + '/' + exId + '/' + fileName;
  }

  function getLabBuffer(lessonId, labId, fileName, files) {
    var key = labBufKey(lessonId, labId, fileName);
    if (Object.prototype.hasOwnProperty.call(state.ui.buffers, key)) return state.ui.buffers[key];
    var list = files || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].name === fileName) return list[i].content;
    }
    return '';
  }

  function getExBuffer(lessonId, exId, fileName, files) {
    var key = exBufKey(lessonId, exId, fileName);
    if (Object.prototype.hasOwnProperty.call(state.ui.buffers, key)) return state.ui.buffers[key];
    var list = files || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].name === fileName) return list[i].content;
    }
    return '';
  }

  function renderLabTab(panel, lesson) {
    var labs = lesson.labs || [];
    if (!labs.length) {
      panel.innerHTML = '<div class="empty-card">本课暂时没有实验内容。</div>';
      return;
    }
    var activeLabId = state.ui.activeLab[lesson.id];
    var found = null;
    for (var i = 0; i < labs.length; i++) {
      if (labs[i].id === activeLabId) { found = labs[i]; break; }
    }
    if (!found) {
      activeLabId = labs[0].id;
      found = labs[0];
    }
    state.ui.activeLab[lesson.id] = activeLabId;
    var lab = found;
    destroyActiveWave();

    var pills = '';
    if (labs.length > 1) {
      pills = '<div class="pill-switch" role="tablist" aria-label="选择实验">' + labs.map(function (l) {
        return '<button type="button" class="pill' + (l.id === activeLabId ? ' active' : '') + '" role="tab" aria-selected="' + (l.id === activeLabId ? 'true' : 'false') + '" data-lab-id="' + escapeHtml(l.id) + '">' + escapeHtml(l.title || l.id) + '</button>';
      }).join('') + '</div>';
    }

    panel.innerHTML =
      pills +
      '<div class="lab-intro">' +
        '<div class="lab-heading">' +
          '<span class="section-kicker">实验台</span>' +
          '<h2>' + escapeHtml(lab.title) + '</h2>' +
          (lab.subtitle ? '<p>' + escapeHtml(lab.subtitle) + '</p>' : '') +
        '</div>' +
        (lab.descriptionHtml ? '<div class="prose lab-desc">' + lab.descriptionHtml + '</div>' : '') +
      '</div>' +
      '<div class="workbench" id="lab-workbench"></div>';

    panel.querySelectorAll('.pill[data-lab-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.dataset.labId;
        if (!id || id === state.ui.activeLab[lesson.id]) return;
        state.ui.activeLab[lesson.id] = id;
        renderLabTab(panel, lesson);
      });
    });

    var wb = panel.querySelector('#lab-workbench');
    if (wb) mountLabWorkbench(wb, lesson, lab);
  }

  function mountLabWorkbench(wb, lesson, lab) {
    var labKey = labKeyOf(lesson.id, lab.id);
    state.currentLabKey = labKey;
    var files = lab.files || [];
    if (!files.length) {
      wb.innerHTML = '<div class="console-idle">' + icon('info', 18) + '<span>这个实验暂时没有可运行的文件。</span></div>';
      return;
    }

    var activeName = state.ui.activeFile[labKey];
    if (!activeName || !files.some(function (f) { return f.name === activeName; })) activeName = files[0].name;
    state.ui.activeFile[labKey] = activeName;

    var expectedHtml = lab.expectedOutput
      ? '<details class="expected-box">' +
          '<summary>预期输出（对照参考）</summary>' +
          '<div class="expected-body">' +
            '<pre class="expected-pre"></pre>' +
            '<p class="expected-note">提示：实际输出应与上面的预期一致；重点看数值与 PASS 行，细微空白差异可以忽略。</p>' +
          '</div>' +
        '</details>'
      : '';

    wb.innerHTML =
      '<div class="wb-head">' +
        '<div class="file-tabs" role="tablist" aria-label="实验文件">' +
          files.map(function (f) {
            var isTb = f.role === 'testbench';
            return '<button type="button" class="file-tab' + (f.name === activeName ? ' active' : '') + '" role="tab" aria-selected="' + (f.name === activeName ? 'true' : 'false') + '" data-file="' + escapeHtml(f.name) + '">' +
              '<span class="file-name">' + escapeHtml(f.name) + '</span>' +
              '<span class="role-badge role-' + (isTb ? 'testbench' : 'design') + '">' + (isTb ? 'testbench' : 'design') + '</span>' +
            '</button>';
          }).join('') +
        '</div>' +
        '<div class="wb-actions">' +
          '<button type="button" class="btn btn-primary" id="lab-run-btn" data-primary-action>' + icon('play', 14) + '<span class="btn-label">运行仿真</span></button>' +
          '<button type="button" class="btn btn-secondary" id="lab-reset-btn">' + icon('rotate', 14) + '<span>重置代码</span></button>' +
          '<button type="button" class="btn btn-secondary" id="lab-copy-btn">' + icon('copy', 14) + '<span>复制</span></button>' +
        '</div>' +
      '</div>' +
      '<div class="wb-editor-wrap" id="lab-editor-mount"></div>' +
      '<div class="lab-output" id="lab-output"></div>' +
      expectedHtml +
      '<div class="lab-wave" id="lab-wave"></div>';

    if (lab.expectedOutput) {
      var expectedPre = wb.querySelector('.expected-pre');
      if (expectedPre) expectedPre.textContent = lab.expectedOutput;
    }

    var editorMount = wb.querySelector('#lab-editor-mount');
    var editor = createCodeEditor(editorMount, {
      value: getLabBuffer(lesson.id, lab.id, activeName, files),
      ariaLabel: '代码编辑器：' + activeName,
      onInput: function (val) {
        state.ui.buffers[labBufKey(lesson.id, lab.id, activeName)] = val;
      }
    });
    state.ui.mountedEditor = { editor: editor, kind: 'lab', labKey: labKey };

    var runBtn = wb.querySelector('#lab-run-btn');
    var resetBtn = wb.querySelector('#lab-reset-btn');
    var copyBtn = wb.querySelector('#lab-copy-btn');

    function setRunLoading(running) {
      if (!runBtn) return;
      runBtn.disabled = running;
      runBtn.classList.toggle('is-loading', running);
      runBtn.innerHTML = running
        ? '<span class="spinner"></span><span class="btn-label">运行中…</span>'
        : icon('play', 14) + '<span class="btn-label">运行仿真</span>';
    }
    setRunLoading(!!state.ui.labRunning[labKey]);

    wb.querySelectorAll('.file-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var name = btn.dataset.file;
        if (!name || name === activeName) return;
        activeName = name;
        state.ui.activeFile[labKey] = activeName;
        wb.querySelectorAll('.file-tab').forEach(function (b) {
          var on = b.dataset.file === activeName;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        editor.setValue(getLabBuffer(lesson.id, lab.id, activeName, files));
        editor.setAriaLabel('代码编辑器：' + activeName);
      });
    });

    runBtn.addEventListener('click', async function () {
      if (state.ui.labRunning[labKey]) return;
      state.ui.labRunning[labKey] = true;
      setRunLoading(true);
      var payloadFiles = files.map(function (f) {
        return { name: f.name, content: getLabBuffer(lesson.id, lab.id, f.name, files) };
      });
      try {
        var data = await apiRequest('/api/run', {
          method: 'POST',
          body: JSON.stringify({ files: payloadFiles, wantWave: true })
        }, 30000);
        state.ui.labResults[labKey] = { kind: 'data', data: data };
      } catch (err) {
        state.ui.labResults[labKey] = { kind: 'error', message: (err && err.message) ? err.message : '运行请求失败' };
      }
      state.ui.labRunning[labKey] = false;
      var currentWb = document.getElementById('lab-workbench');
      if (currentWb && state.currentLabKey === labKey) {
        var btn = currentWb.querySelector('#lab-run-btn');
        if (btn) {
          btn.disabled = false;
          btn.classList.remove('is-loading');
          btn.innerHTML = icon('play', 14) + '<span class="btn-label">运行仿真</span>';
        }
        paintLabResult(currentWb, lesson, lab);
      }
    });

    resetBtn.addEventListener('click', function () {
      if (state.ui.labRunning[labKey]) return;
      files.forEach(function (f) { delete state.ui.buffers[labBufKey(lesson.id, lab.id, f.name)]; });
      delete state.ui.labResults[labKey];
      var original = files[0];
      for (var i = 0; i < files.length; i++) {
        if (files[i].name === activeName) { original = files[i]; break; }
      }
      editor.setValue(original.content);
      paintLabResult(wb, lesson, lab);
      showToast('已恢复初始代码', 'info');
    });

    copyBtn.addEventListener('click', async function () {
      var ok = await copyText(editor.getValue());
      showToast(ok ? '已复制当前文件内容' : '复制失败，请手动选择代码复制', ok ? 'success' : 'error');
    });

    paintLabResult(wb, lesson, lab);
  }

  function paintLabResult(wb, lesson, lab) {
    if (!wb) return;
    var outEl = wb.querySelector('#lab-output');
    var waveEl = wb.querySelector('#lab-wave');
    if (!outEl) return;
    destroyActiveWave();
    var labKey = labKeyOf(lesson.id, lab.id);
    var res = state.ui.labResults[labKey];
    if (!res) {
      outEl.innerHTML = '<div class="console-idle">' + icon('terminal', 17) + '<span>' + (ONLINE_PREVIEW ? '在线预览模式不支持仿真：克隆仓库后在 web/ 目录运行 node server.js，即可本地运行真实 iverilog 仿真。' : '点击「运行仿真」，iverilog 会编译并运行这些文件，输出会显示在这里。') + '</span></div>';
      if (waveEl) waveEl.innerHTML = '';
      return;
    }
    if (res.kind === 'error') {
      renderConsoleError(outEl, res.message);
      if (waveEl) waveEl.innerHTML = '';
      return;
    }
    var data = res.data || {};
    renderConsole(outEl, data);
    if (!waveEl) return;
    var vcd = (typeof data.vcd === 'string' && data.vcd.trim()) ? data.vcd : null;
    if (vcd) {
      waveEl.innerHTML =
        '<div class="wave-panel">' +
          '<div class="wave-head"><h3>波形</h3>' + (lab.waveformHint ? '<p class="wave-hint">' + escapeHtml(lab.waveformHint) + '</p>' : '') + '</div>' +
          '<div class="wave-mount" id="wave-mount"></div>' +
        '</div>';
      var mount = waveEl.querySelector('#wave-mount');
      if (mount) state.activeWave = createWaveformViewer(mount, vcd);
    } else if (data.stage === 'run' || data.ok === true) {
      waveEl.innerHTML = '<div class="wave-none">本次运行未生成波形（testbench 里需要 $dumpfile / $dumpvars）。</div>';
    } else {
      waveEl.innerHTML = '';
    }
  }

  /* ---------- 7.3 练习 tab ---------- */

  function renderPracticeTab(panel, lesson) {
    var exercises = lesson.exercises || [];
    var challenges = lesson.challenges || [];
    if (!exercises.length && !challenges.length) {
      panel.innerHTML = '<div class="empty-card">本课暂时没有练习内容，去讲义或实验台看看吧。</div>';
      return;
    }

    if (!exercises.length) {
      var hasLab = (lesson.labs || []).length > 0;
      panel.innerHTML =
        '<div class="card challenge-hero">' +
          '<span class="section-kicker">自由挑战</span>' +
          '<h2>本课是综合项目，没有自动判分练习</h2>' +
          '<p>完成后可以尝试下面这些自由挑战；你也可以回到实验台，自由修改代码、观察波形。</p>' +
          (hasLab ? '<button type="button" class="btn btn-primary" id="open-lab-btn">打开实验台自由发挥 →</button>' : '') +
        '</div>' +
        '<div class="challenge-grid">' + challenges.map(function (c) {
          return '<article class="challenge-card"><h3>' + escapeHtml(c.title) + '</h3><div class="prose">' + (c.html || '') + '</div></article>';
        }).join('') + '</div>';
      var openLab = panel.querySelector('#open-lab-btn');
      if (openLab) {
        openLab.addEventListener('click', function () {
          location.hash = '#/lesson/' + encodeURIComponent(lesson.id) + '/lab';
        });
      }
      return;
    }

    var activeExId = state.ui.activeExercise[lesson.id];
    var ex = null;
    for (var i = 0; i < exercises.length; i++) {
      if (exercises[i].id === activeExId) { ex = exercises[i]; break; }
    }
    if (!ex) {
      ex = exercises[0];
      activeExId = ex.id;
    }
    state.ui.activeExercise[lesson.id] = activeExId;
    state.currentExerciseKey = exKeyOf(lesson.id, ex.id);
    destroyActiveWave();

    var passed = isExercisePassed(lesson.id, ex.id);
    var hintKey = state.currentExerciseKey;
    var hintOpen = !!state.ui.hintOpen[hintKey];
    var tb = ex.testbench || { name: 'tb.v', content: '' };

    var pills = '';
    if (exercises.length > 1) {
      pills = '<div class="pill-switch" role="tablist" aria-label="选择练习">' + exercises.map(function (e) {
        return '<button type="button" class="pill' + (e.id === activeExId ? ' active' : '') + '" role="tab" aria-selected="' + (e.id === activeExId ? 'true' : 'false') + '" data-ex-id="' + escapeHtml(e.id) + '">' + escapeHtml(e.title || e.id) + '</button>';
      }).join('') + '</div>';
    }

    var hintHtml = ex.hintHtml
      ? '<div class="task-actions"><button type="button" class="btn btn-ghost" id="toggle-hint-btn" aria-expanded="' + (hintOpen ? 'true' : 'false') + '">' + (hintOpen ? '收起提示' : '查看提示') + '</button></div>' +
        '<div class="hint-box" id="hint-box"' + (hintOpen ? '' : ' hidden') + '><div class="prose">' + ex.hintHtml + '</div></div>'
      : '';

    panel.innerHTML =
      pills +
      '<div class="exercise-view">' +
        '<div class="exercise-head">' +
          '<div>' +
            '<span class="section-kicker">练习</span>' +
            '<h2>' + escapeHtml(ex.title) + '</h2>' +
            (ex.subtitle ? '<p>' + escapeHtml(ex.subtitle) + '</p>' : '') +
          '</div>' +
          '<span class="ex-status' + (passed ? ' passed' : '') + '" id="ex-status-badge">' + (passed ? '✓ 已通过' : '待完成') + '</span>' +
        '</div>' +
        '<div class="task-card">' +
          '<div class="task-body prose">' + (ex.taskHtml || '') + '</div>' +
          hintHtml +
        '</div>' +
        '<div class="workbench ex-workbench" id="ex-workbench"></div>' +
        '<details class="tb-details">' +
          '<summary>查看判卷 testbench（只读）— ' + escapeHtml(tb.name) + '</summary>' +
          '<div class="tb-body">' +
            '<p class="tb-note">判卷时永远使用这份标准 testbench，你在编辑器里看不到它也改不了它。</p>' +
            '<pre class="code-view"><code>' + highlightVerilog(tb.content) + '</code></pre>' +
          '</div>' +
        '</details>' +
        (challenges.length ? '<div class="challenge-section"><h3>拓展挑战</h3><div class="challenge-grid">' + challenges.map(function (c) {
          return '<article class="challenge-card"><h3>' + escapeHtml(c.title) + '</h3><div class="prose">' + (c.html || '') + '</div></article>';
        }).join('') + '</div></div>' : '') +
      '</div>';

    panel.querySelectorAll('.pill[data-ex-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.dataset.exId;
        if (!id || id === state.ui.activeExercise[lesson.id]) return;
        state.ui.activeExercise[lesson.id] = id;
        renderPracticeTab(panel, lesson);
      });
    });

    var hintBtn = panel.querySelector('#toggle-hint-btn');
    var hintBox = panel.querySelector('#hint-box');
    if (hintBtn && hintBox) {
      hintBtn.addEventListener('click', function () {
        var open = hintBox.hasAttribute('hidden');
        if (open) hintBox.removeAttribute('hidden');
        else hintBox.setAttribute('hidden', '');
        hintBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        hintBtn.textContent = open ? '收起提示' : '查看提示';
        state.ui.hintOpen[hintKey] = open;
      });
    }

    var wb = panel.querySelector('#ex-workbench');
    if (wb) mountExerciseWorkbench(wb, lesson, ex);
  }

  function setExButtonsState(wb, checking) {
    if (!wb) return;
    var checkBtn = wb.querySelector('[data-ex-action="check"]');
    var solutionBtn = wb.querySelector('[data-ex-action="solution"]');
    var resetBtn = wb.querySelector('[data-ex-action="reset"]');
    [checkBtn, solutionBtn, resetBtn].forEach(function (b) {
      if (b) b.disabled = checking;
    });
    if (checkBtn) {
      checkBtn.classList.toggle('is-loading', checking);
      checkBtn.innerHTML = checking
        ? '<span class="spinner"></span><span class="btn-label">判卷中…</span>'
        : icon('check', 14) + '<span class="btn-label">检查答案</span>';
    }
  }

  function mountExerciseWorkbench(wb, lesson, ex) {
    var exKey = exKeyOf(lesson.id, ex.id);
    state.currentExerciseKey = exKey;
    var files = ex.files || [];
    if (!files.length) {
      wb.innerHTML = '<div class="console-idle">' + icon('info', 18) + '<span>这道练习暂时没有可编辑的文件。</span></div>';
      return;
    }

    var activeName = state.ui.activeFile[exKey];
    if (!activeName || !files.some(function (f) { return f.name === activeName; })) activeName = files[0].name;
    state.ui.activeFile[exKey] = activeName;

    wb.innerHTML =
      '<div class="wb-head">' +
        '<div class="file-tabs" role="tablist" aria-label="练习文件">' +
          files.map(function (f) {
            return '<button type="button" class="file-tab' + (f.name === activeName ? ' active' : '') + '" role="tab" aria-selected="' + (f.name === activeName ? 'true' : 'false') + '" data-file="' + escapeHtml(f.name) + '">' +
              '<span class="file-name">' + escapeHtml(f.name) + '</span>' +
              '<span class="role-badge role-design">design</span>' +
            '</button>';
          }).join('') +
        '</div>' +
        '<div class="wb-actions">' +
          '<button type="button" class="btn btn-primary" data-ex-action="check" data-primary-action>' + icon('check', 14) + '<span class="btn-label">检查答案</span></button>' +
          '<button type="button" class="btn btn-secondary" data-ex-action="solution">' + icon('eye', 14) + '<span>查看参考答案</span></button>' +
          '<button type="button" class="btn btn-secondary" data-ex-action="reset">' + icon('rotate', 14) + '<span>重置练习</span></button>' +
        '</div>' +
      '</div>' +
      '<div class="ex-result" id="ex-result"></div>' +
      '<div class="wb-editor-wrap" id="ex-editor-mount"></div>' +
      '<div class="ex-console" id="ex-console"></div>';

    var editorMount = wb.querySelector('#ex-editor-mount');
    var editor = createCodeEditor(editorMount, {
      value: getExBuffer(lesson.id, ex.id, activeName, files),
      ariaLabel: '代码编辑器：' + activeName,
      onInput: function (val) {
        state.ui.buffers[exBufKey(lesson.id, ex.id, activeName)] = val;
      }
    });
    state.ui.mountedEditor = { editor: editor, kind: 'exercise', exKey: exKey };

    var checkBtn = wb.querySelector('[data-ex-action="check"]');
    var solutionBtn = wb.querySelector('[data-ex-action="solution"]');
    var resetBtn = wb.querySelector('[data-ex-action="reset"]');

    wb.querySelectorAll('.file-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var name = btn.dataset.file;
        if (!name || name === activeName) return;
        activeName = name;
        state.ui.activeFile[exKey] = activeName;
        wb.querySelectorAll('.file-tab').forEach(function (b) {
          var on = b.dataset.file === activeName;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        editor.setValue(getExBuffer(lesson.id, ex.id, activeName, files));
        editor.setAriaLabel('代码编辑器：' + activeName);
      });
    });

    setExButtonsState(wb, !!state.ui.exChecking[exKey]);

    checkBtn.addEventListener('click', function () {
      handleCheckAnswer(lesson, ex, wb);
    });

    solutionBtn.addEventListener('click', function () {
      if (state.ui.exChecking[exKey]) return;
      openSolutionModal(lesson, ex);
    });

    resetBtn.addEventListener('click', function () {
      if (state.ui.exChecking[exKey]) return;
      files.forEach(function (f) { delete state.ui.buffers[exBufKey(lesson.id, ex.id, f.name)]; });
      delete state.ui.exResults[exKey];
      delete state.ui.exNotice[exKey];
      var original = files[0];
      for (var i = 0; i < files.length; i++) {
        if (files[i].name === activeName) { original = files[i]; break; }
      }
      editor.setValue(original.content);
      paintExerciseResult(wb, lesson, ex);
      showToast('已恢复初始代码', 'info');
    });

    paintExerciseResult(wb, lesson, ex);
  }

  function evaluateExerciseResponse(data) {
    var compile = (data && data.compile && typeof data.compile === 'object') ? data.compile : {};
    var run = (data && data.run && typeof data.run === 'object') ? data.run : null;
    if (data && data.ok === false && !run && data.error) {
      return { status: 'run-error', passCount: 0, failCount: 0, message: String(data.error), data: data };
    }
    var compileOk = !(data && data.stage === 'compile') && compile.ok !== false && !!run;
    if (!compileOk) {
      return {
        status: 'compile-fail',
        passCount: 0,
        failCount: 0,
        message: '编译没有通过，请查看控制台里的编译器报错并修正语法。',
        data: data
      };
    }
    var stdout = (typeof run.stdout === 'string') ? run.stdout : '';
    var lines = stdout.split(/\r?\n/);
    var passCount = 0;
    var failCount = 0;
    for (var i = 0; i < lines.length; i++) {
      if (/^\s*PASS\b/.test(lines[i])) passCount++;
      if (/^\s*FAIL\b/.test(lines[i])) failCount++;
    }
    var hasAllPass = />>>\s*全部通过/.test(stdout);
    var exitOk = (run.exitCode === 0 || run.exitCode == null);
    if (run.timedOut) {
      return {
        status: 'run-error',
        passCount: passCount,
        failCount: failCount,
        message: '仿真超时：判分程序运行时间超过限制，请检查是否有死循环或缺少 $finish。',
        data: data
      };
    }
    if (!run.ok || !exitOk) {
      return {
        status: 'run-error',
        passCount: passCount,
        failCount: failCount,
        message: '仿真没有正常结束' + (run.exitCode != null ? '（退出码 ' + run.exitCode + '）' : '') + '，请查看控制台输出。',
        data: data
      };
    }
    var passed = failCount === 0 && (passCount > 0 || hasAllPass);
    if (passed) {
      return { status: 'pass', passCount: passCount, failCount: failCount, message: '', data: data };
    }
    return { status: 'fail', passCount: passCount, failCount: failCount, message: '', data: data };
  }

  async function handleCheckAnswer(lesson, ex, wb) {
    var exKey = exKeyOf(lesson.id, ex.id);
    if (state.ui.exChecking[exKey]) return;
    state.ui.exChecking[exKey] = true;
    delete state.ui.exNotice[exKey];
    incrementAttempt(lesson.id, ex.id);
    if (wb) setExButtonsState(wb, true);

    var files = (ex.files || []).map(function (f) {
      return { name: f.name, content: getExBuffer(lesson.id, ex.id, f.name, ex.files || []) };
    });
    var tb = ex.testbench || { name: 'tb.v', content: '' };
    files.push({ name: tb.name, content: tb.content });

    var result;
    try {
      var data = await apiRequest('/api/run', {
        method: 'POST',
        body: JSON.stringify({ files: files, wantWave: false })
      }, 30000);
      result = evaluateExerciseResponse(data);
    } catch (err) {
      var msg = (err && err.message) ? err.message : '请求失败';
      result = { status: 'network', message: msg, error: msg, passCount: 0, failCount: 0, data: null };
    }

    state.ui.exChecking[exKey] = false;
    state.ui.exResults[exKey] = result;
    if (result.status === 'pass') markExercisePassed(lesson.id, ex.id);
    refreshProgressUI();

    var currentWb = document.getElementById('ex-workbench');
    if (currentWb && state.currentExerciseKey === exKey) {
      setExButtonsState(currentWb, false);
      paintExerciseResult(currentWb, lesson, ex);
      var badge = document.getElementById('ex-status-badge');
      if (badge) {
        var passed = isExercisePassed(lesson.id, ex.id);
        badge.classList.toggle('passed', passed);
        badge.textContent = passed ? '✓ 已通过' : '待完成';
      }
    }
  }

  function buildExerciseBanner(lesson, ex, res) {
    var banner = document.createElement('div');
    banner.setAttribute('role', 'status');
    var kind = 'fail';
    var iconChar = '!';
    var title = '';
    var sub = '';

    if (res.status === 'pass') {
      kind = 'success';
      iconChar = '✓';
      title = ex.successMessage ? ex.successMessage : '恭喜，全部测试通过！';
      sub = res.passCount > 0
        ? (res.passCount + ' 处 PASS · 0 处 FAIL · 判卷 testbench 全部通过')
        : '判卷 testbench 报告全部通过';
    } else if (res.status === 'compile-fail') {
      kind = 'fail';
      title = '编译没有通过';
      sub = res.message || '请查看控制台里的编译器报错并修正语法。';
    } else if (res.status === 'fail') {
      kind = 'fail';
      if (res.failCount > 0 || res.passCount > 0) {
        title = '还差一点：' + res.failCount + ' 处 FAIL，' + res.passCount + ' 处 PASS';
      } else {
        title = '还差一点：没有检测到 PASS 输出';
      }
      sub = '打开上面的编辑器继续修改，然后再次点击「检查答案」。';
    } else if (res.status === 'run-error') {
      kind = 'warn';
      title = '仿真没有正常结束';
      sub = res.message || '请查看控制台输出。';
    } else {
      kind = 'warn';
      title = ONLINE_PREVIEW ? '在线预览模式不支持仿真' : '无法连接本地仿真服务';
      sub = res.message || '请确认后端已启动后重试。';
    }

    banner.className = 'result-banner ' + kind + (res.status === 'pass' ? ' celebrate' : '');

    if (res.status === 'pass') {
      var celeb = document.createElement('span');
      celeb.className = 'celebration';
      celeb.setAttribute('aria-hidden', 'true');
      var colors = ['#10b981', '#38bdf8', '#fbbf24', '#f472b6', '#a78bfa', '#34d399'];
      var vectors = [
        [-120, -34, -140], [-70, -52, -80], [-24, -58, -30], [26, -56, 20], [72, -50, 90],
        [118, -32, 150], [-96, 22, -200], [-46, 36, -110], [48, 34, 70], [100, 24, 190]
      ];
      vectors.forEach(function (v, i) {
        var dot = document.createElement('i');
        dot.style.setProperty('--i', String(i));
        dot.style.setProperty('--dx', v[0] + 'px');
        dot.style.setProperty('--dy', v[1] + 'px');
        dot.style.setProperty('--rot', v[2] + 'deg');
        dot.style.setProperty('--c', colors[i % colors.length]);
        celeb.appendChild(dot);
      });
      banner.appendChild(celeb);
    }

    var iconEl = document.createElement('div');
    iconEl.className = 'banner-icon';
    iconEl.textContent = iconChar;
    var textEl = document.createElement('div');
    textEl.className = 'banner-text';
    var strong = document.createElement('strong');
    strong.textContent = title;
    var span = document.createElement('span');
    span.textContent = sub;
    textEl.appendChild(strong);
    textEl.appendChild(span);
    banner.appendChild(iconEl);
    banner.appendChild(textEl);

    if (res.status === 'pass') {
      var idx = state.course.lessons.indexOf(lesson);
      var next = (idx >= 0 && idx < state.course.lessons.length - 1) ? state.course.lessons[idx + 1] : null;
      var action = document.createElement('a');
      action.className = 'btn btn-primary banner-action';
      if (next) {
        action.href = '#/lesson/' + encodeURIComponent(next.id);
        action.textContent = '下一课 →';
      } else {
        action.href = '#/';
        action.textContent = '回到首页 →';
      }
      banner.appendChild(action);
    }
    return banner;
  }

  function paintExerciseResult(wb, lesson, ex) {
    if (!wb) return;
    var exKey = exKeyOf(lesson.id, ex.id);
    var resultEl = wb.querySelector('#ex-result');
    var consoleEl = wb.querySelector('#ex-console');
    if (!resultEl || !consoleEl) return;
    var res = state.ui.exResults[exKey];
    var notice = state.ui.exNotice[exKey];
    var passed = isExercisePassed(lesson.id, ex.id);
    resultEl.innerHTML = '';

    if (res) {
      resultEl.appendChild(buildExerciseBanner(lesson, ex, res));
      if (res.data) renderConsole(consoleEl, res.data);
      else if (res.status === 'network') renderConsoleError(consoleEl, res.error || res.message || '请求失败');
      else renderConsoleError(consoleEl, res.message || '判分失败');
      return;
    }

    if (notice) {
      var infoBanner = document.createElement('div');
      infoBanner.className = 'result-banner info';
      infoBanner.setAttribute('role', 'status');
      var infoIcon = document.createElement('div');
      infoIcon.className = 'banner-icon';
      infoIcon.textContent = 'i';
      var infoText = document.createElement('div');
      infoText.className = 'banner-text';
      var infoStrong = document.createElement('strong');
      infoStrong.textContent = '已填入参考答案';
      var infoSpan = document.createElement('span');
      infoSpan.textContent = '点击「检查答案」验证；填入答案不会自动判定通过。';
      infoText.appendChild(infoStrong);
      infoText.appendChild(infoSpan);
      infoBanner.appendChild(infoIcon);
      infoBanner.appendChild(infoText);
      resultEl.appendChild(infoBanner);
    } else if (passed) {
      var passedBanner = document.createElement('div');
      passedBanner.className = 'result-banner success';
      passedBanner.setAttribute('role', 'status');
      var pIcon = document.createElement('div');
      pIcon.className = 'banner-icon';
      pIcon.textContent = '✓';
      var pText = document.createElement('div');
      pText.className = 'banner-text';
      var pStrong = document.createElement('strong');
      pStrong.textContent = '这道练习已通过';
      var pSpan = document.createElement('span');
      pSpan.textContent = '进度已保存。可以继续下一课，也可以修改代码后再次点击「检查答案」巩固。';
      pText.appendChild(pStrong);
      pText.appendChild(pSpan);
      passedBanner.appendChild(pIcon);
      passedBanner.appendChild(pText);
      resultEl.appendChild(passedBanner);
    }

    consoleEl.innerHTML = '<div class="console-idle">' + icon('terminal', 17) + '<span>' + (ONLINE_PREVIEW ? '在线预览模式不支持仿真判分：克隆仓库后在 web/ 目录运行 node server.js，即可本地检查答案。' : '点击「检查答案」，系统会编译你的代码并运行判卷 testbench，结果会显示在这里。') + '</span></div>';
  }

  function openSolutionModal(lesson, ex) {
    var exKey = exKeyOf(lesson.id, ex.id);
    openModal({
      title: '查看参考答案？',
      body: '确认后会用参考答案覆盖当前编辑器里的代码，并清空本次判分结果。填入后需要再点击「检查答案」验证，不会自动判定通过。',
      confirmText: '确认填入参考答案',
      cancelText: '再想想',
      onConfirm: function () {
        var sols = ex.solutionFiles || [];
        var files = ex.files || [];
        if (!sols.length || !files.length) {
          showToast('这份练习暂时没有参考答案', 'info');
          return;
        }
        sols.forEach(function (sol, i) {
          var target = null;
          for (var k = 0; k < files.length; k++) {
            if (files[k].name === sol.name) { target = files[k]; break; }
          }
          if (!target) target = files[i] || files[0];
          if (target) state.ui.buffers[exBufKey(lesson.id, ex.id, target.name)] = sol.content;
        });
        markViewedSolution(lesson.id, ex.id);
        delete state.ui.exResults[exKey];
        state.ui.exNotice[exKey] = '已填入参考答案，点击「检查答案」验证';

        var currentWb = document.getElementById('ex-workbench');
        if (currentWb && state.currentExerciseKey === exKey) {
          var activeTab = currentWb.querySelector('.file-tab.active');
          var activeName = activeTab ? activeTab.dataset.file : (files[0] ? files[0].name : '');
          if (state.ui.mountedEditor && state.ui.mountedEditor.kind === 'exercise' && state.ui.mountedEditor.exKey === exKey) {
            state.ui.mountedEditor.editor.setValue(getExBuffer(lesson.id, ex.id, activeName, files));
          }
          paintExerciseResult(currentWb, lesson, ex);
        }
        showToast('已填入参考答案，点击「检查答案」验证', 'info');
      }
    });
  }

  /* ---------- 7.4 自测 tab ---------- */

  function renderQuizTab(panel, lesson) {
    var quiz = lesson.quiz || [];
    if (!quiz.length) {
      panel.innerHTML = '<div class="empty-card">本课暂时没有自测题。</div>';
      return;
    }
    var answers = getQuizAnswers(lesson.id, quiz.length);
    var answeredCount = answers.filter(function (a) { return a !== null; }).length;
    var correctCount = quiz.reduce(function (n, q, i) {
      return n + ((answers[i] !== null && answers[i] === q.answer) ? 1 : 0);
    }, 0);
    var allAnswered = answeredCount === quiz.length;
    var allCorrect = allAnswered && correctCount === quiz.length;

    var html = '<div class="card quiz-intro">' +
      '<span class="section-kicker">自测</span>' +
      '<h2>' + escapeHtml(lesson.shortTitle || lesson.title) + ' · 自测</h2>' +
      '<p>共 ' + quiz.length + ' 题，点击选项后立即判分并显示解析；全部答完后显示得分。</p>' +
    '</div>';

    html += '<div class="quiz-list">';
    quiz.forEach(function (q, qi) {
      var chosen = answers[qi];
      var answered = chosen !== null;
      var correct = answered && chosen === q.answer;
      var options = Array.isArray(q.options) ? q.options : [];
      html += '<article class="quiz-card' + (answered ? (correct ? ' is-correct' : ' is-wrong') : '') + '" data-q="' + qi + '">' +
        '<div class="quiz-q-head">' +
          '<span class="quiz-index">第 ' + (qi + 1) + ' 题</span>' +
          (answered ? '<span class="quiz-result-tag ' + (correct ? 'ok' : 'bad') + '">' + (correct ? '✓ 答对' : '✗ 答错') + '</span>' : '') +
        '</div>' +
        '<h3 class="quiz-question">' + escapeHtml(q.question) + '</h3>' +
        '<div class="quiz-options" role="group" aria-label="第 ' + (qi + 1) + ' 题选项">' +
          options.map(function (opt, oi) {
            var cls = 'quiz-option';
            var mark = '';
            if (answered) {
              if (oi === q.answer) { cls += ' is-correct'; mark = '✓'; }
              else if (oi === chosen) { cls += ' is-wrong'; mark = '✗'; }
              else { cls += ' is-dim'; }
            }
            return '<button type="button" class="' + cls + '" data-q="' + qi + '" data-o="' + oi + '"' +
              (answered ? ' aria-disabled="true"' : '') +
              ' aria-pressed="' + (answered && oi === chosen ? 'true' : 'false') + '">' +
              '<span class="opt-letter">' + (QUIZ_LETTERS[oi] || String(oi + 1)) + '</span>' +
              '<span class="opt-text">' + escapeHtml(opt) + '</span>' +
              '<span class="opt-mark" aria-hidden="true">' + mark + '</span>' +
            '</button>';
          }).join('') +
        '</div>' +
        (answered ? '<div class="quiz-explain ' + (correct ? 'ok' : 'bad') + '"><span class="explain-label">解析</span><p>' + escapeHtml(q.explain || '') + '</p></div>' : '') +
      '</article>';
    });
    html += '</div>';

    var pct = quiz.length ? Math.round(answeredCount / quiz.length * 100) : 0;
    html += '<div class="card quiz-summary">' +
      '<div class="quiz-summary-top">' +
        '<div>' +
          '<span class="section-kicker">答题进度</span>' +
          '<div class="quiz-counts">已答 <strong>' + answeredCount + '</strong> / ' + quiz.length + ' · 答对 <strong>' + correctCount + '</strong></div>' +
        '</div>' +
        (allAnswered
          ? '<button type="button" class="btn btn-secondary btn-sm" id="quiz-redo-btn">' + icon('rotate', 14) + '<span>重做本测验</span></button>'
          : '<span class="quiz-remaining">还剩 ' + (quiz.length - answeredCount) + ' 题</span>') +
      '</div>' +
      '<div class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + quiz.length + '" aria-valuenow="' + answeredCount + '" aria-label="自测答题进度"><span style="width:' + pct + '%"></span></div>' +
      (allAnswered
        ? '<div class="quiz-score' + (allCorrect ? ' perfect' : '') + '">' +
            '<div class="score-num">' + correctCount + '<small>/' + quiz.length + '</small></div>' +
            '<div class="score-text">' +
              '<strong>' + (allCorrect ? '全部答对！本课自测完成' : '答完了，再复习一下') + '</strong>' +
              '<p>' + (allCorrect ? '概念都掌握住了，去下一课或回实验台继续玩吧。' : '还有 ' + (quiz.length - correctCount) + ' 题答错，回看讲义后再重做一次吧。') + '</p>' +
            '</div>' +
          '</div>'
        : '') +
    '</div>';

    panel.innerHTML = html;

    panel.querySelectorAll('.quiz-option').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var qi = parseInt(btn.dataset.q, 10);
        var oi = parseInt(btn.dataset.o, 10);
        if (isNaN(qi) || isNaN(oi)) return;
        var current = getQuizAnswers(lesson.id, quiz.length);
        if (current[qi] !== null) return;
        var opts = Array.isArray(quiz[qi].options) ? quiz[qi].options : [];
        if (oi < 0 || oi >= opts.length) return;
        current[qi] = oi;
        var done = current.every(function (a) { return a !== null; });
        var perfect = done && current.every(function (a, i) { return a === quiz[i].answer; });
        state.progress.quizzes[lesson.id] = { answers: current, allCorrect: perfect };
        saveProgress();
        refreshProgressUI();
        renderQuizTab(panel, lesson);
        var again = panel.querySelector('.quiz-option[data-q="' + qi + '"][data-o="' + oi + '"]');
        if (again) {
          try { again.focus({ preventScroll: true }); } catch (e) { again.focus(); }
        }
      });
    });

    var redo = panel.querySelector('#quiz-redo-btn');
    if (redo) {
      redo.addEventListener('click', function () {
        delete state.progress.quizzes[lesson.id];
        saveProgress();
        refreshProgressUI();
        renderQuizTab(panel, lesson);
        showToast('已重置本测验，可以重新作答', 'info');
        var firstOption = panel.querySelector('.quiz-option');
        if (firstOption) {
          try { firstOption.focus({ preventScroll: true }); } catch (e) { firstOption.focus(); }
        }
      });
    }
  }

  /* ======================================================================
     8. 代码编辑器（行号 + 高亮 overlay）
     ====================================================================== */

  var VERILOG_TOKEN_RE = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:\\.|[^"\\\n])*")|(`[A-Za-z_][A-Za-z0-9_]*)|(\$[A-Za-z_][A-Za-z0-9_$]*)|((?:\d[\d_]*)?'[sS]?[bBoOdDhH][0-9a-fA-FxXzZ_?]+|\d[\d_]*)|(\b(?:module|endmodule|input|output|inout|wire|reg|assign|always|begin|end|case|endcase|default|if|else|posedge|negedge|localparam|parameter|task|endtask|initial|integer|for|repeat|while|generate|endgenerate|function|endfunction|logic|signed|casez|casex|forever|wait|disable|fork|join|real|time|genvar)\b)|([A-Za-z_][A-Za-z0-9_$]*)|([+\-*\/%=<>!&|^~?:]+|[{}()\[\];,.#@])/g;

  function highlightVerilog(code) {
    var src = (code == null) ? '' : String(code);
    var out = '';
    var last = 0;
    var m;
    VERILOG_TOKEN_RE.lastIndex = 0;
    while ((m = VERILOG_TOKEN_RE.exec(src)) !== null) {
      if (m.index > last) out += escapeHtml(src.slice(last, m.index));
      var text = m[0];
      if (m[1]) out += '<span class="tok-com">' + escapeHtml(text) + '</span>';
      else if (m[2]) out += '<span class="tok-str">' + escapeHtml(text) + '</span>';
      else if (m[3]) out += '<span class="tok-dir">' + escapeHtml(text) + '</span>';
      else if (m[4]) out += '<span class="tok-sys">' + escapeHtml(text) + '</span>';
      else if (m[5]) out += '<span class="tok-num">' + escapeHtml(text) + '</span>';
      else if (m[6]) out += '<span class="tok-kw">' + escapeHtml(text) + '</span>';
      else if (m[7]) out += escapeHtml(text);
      else if (m[8]) out += '<span class="tok-op">' + escapeHtml(text) + '</span>';
      else out += escapeHtml(text);
      last = m.index + text.length;
      if (text.length === 0) VERILOG_TOKEN_RE.lastIndex++;
    }
    if (last < src.length) out += escapeHtml(src.slice(last));
    return out;
  }

  function createCodeEditor(mountEl, options) {
    var opts = options || {};
    var wrap = document.createElement('div');
    wrap.className = 'editor';

    var gutter = document.createElement('div');
    gutter.className = 'editor-gutter';
    gutter.setAttribute('aria-hidden', 'true');
    var gutterInner = document.createElement('div');
    gutterInner.className = 'editor-gutter-inner';
    gutter.appendChild(gutterInner);

    var main = document.createElement('div');
    main.className = 'editor-main';
    var pre = document.createElement('pre');
    pre.className = 'editor-highlight';
    pre.setAttribute('aria-hidden', 'true');
    var codeEl = document.createElement('code');
    pre.appendChild(codeEl);

    var ta = document.createElement('textarea');
    ta.className = 'editor-input';
    ta.spellcheck = false;
    ta.setAttribute('autocapitalize', 'off');
    ta.setAttribute('autocomplete', 'off');
    ta.setAttribute('autocorrect', 'off');
    ta.setAttribute('wrap', 'off');
    ta.setAttribute('aria-label', opts.ariaLabel || '代码编辑器');

    main.appendChild(pre);
    main.appendChild(ta);
    wrap.appendChild(gutter);
    wrap.appendChild(main);
    mountEl.appendChild(wrap);

    var currentValue = (opts.value == null) ? '' : String(opts.value);

    function updateGutter(lineCount) {
      var text = '';
      for (var i = 1; i <= lineCount; i++) text += i + (i < lineCount ? '\n' : '');
      gutterInner.textContent = text;
      var digits = Math.max(2, String(lineCount).length);
      gutter.style.width = 'calc(' + digits + 'ch + 30px)';
    }

    function renderHighlight() {
      codeEl.innerHTML = highlightVerilog(currentValue) + '\n';
      updateGutter(currentValue.split('\n').length);
    }

    function syncScroll() {
      pre.scrollTop = ta.scrollTop;
      pre.scrollLeft = ta.scrollLeft;
      gutterInner.style.transform = 'translateY(' + (-ta.scrollTop) + 'px)';
    }

    function notifyInput() {
      if (typeof opts.onInput === 'function') opts.onInput(currentValue);
    }

    ta.value = currentValue;
    renderHighlight();
    syncScroll();

    ta.addEventListener('input', function () {
      currentValue = ta.value;
      renderHighlight();
      syncScroll();
      notifyInput();
    });

    ta.addEventListener('scroll', syncScroll, { passive: true });

    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end');
        currentValue = ta.value;
        renderHighlight();
        syncScroll();
        notifyInput();
      }
    });

    return {
      element: wrap,
      textarea: ta,
      getValue: function () { return ta.value; },
      setValue: function (value) {
        currentValue = (value == null) ? '' : String(value);
        ta.value = currentValue;
        ta.scrollTop = 0;
        ta.scrollLeft = 0;
        renderHighlight();
        syncScroll();
      },
      setAriaLabel: function (label) { ta.setAttribute('aria-label', label); },
      focus: function () { ta.focus(); }
    };
  }

  /* ======================================================================
     9. 控制台渲染
     ====================================================================== */

  function renderConsoleError(mount, message) {
    mount.innerHTML = '';
    var wrap = document.createElement('div');
    wrap.className = 'console';
    var head = document.createElement('div');
    head.className = 'console-head';
    var title = document.createElement('span');
    title.className = 'console-title';
    title.textContent = '控制台输出';
    var meta = document.createElement('div');
    meta.className = 'console-meta';
    var pill = document.createElement('span');
    pill.className = 'status-pill err';
    pill.textContent = ONLINE_PREVIEW ? '在线预览' : '请求失败';
    meta.appendChild(pill);
    head.appendChild(title);
    head.appendChild(meta);
    wrap.appendChild(head);

    var body = document.createElement('div');
    body.className = 'console-body';
    var block = document.createElement('div');
    block.className = 'console-block is-error';
    var label = document.createElement('div');
    label.className = 'console-block-label';
    label.textContent = '错误';
    var pre = document.createElement('pre');
    pre.className = 'console-pre';
    pre.textContent = String(message || '请求失败');
    block.appendChild(label);
    block.appendChild(pre);
    body.appendChild(block);
    wrap.appendChild(body);
    mount.appendChild(wrap);
  }

  function renderConsole(mount, data) {
    mount.innerHTML = '';
    if (!data || (data.ok === false && data.error && !data.compile && !data.run)) {
      renderConsoleError(mount, (data && data.error) ? data.error : '运行失败');
      return;
    }
    var compile = (data.compile && typeof data.compile === 'object') ? data.compile : {};
    var run = (data.run && typeof data.run === 'object') ? data.run : null;
    var compileFailed = (data.stage === 'compile') || (compile.ok === false);
    var ms = (typeof data.ms === 'number' && isFinite(data.ms)) ? data.ms : null;

    var statusText = '运行完成';
    var statusKind = 'ok';
    if (compileFailed) {
      statusText = '编译失败';
      statusKind = 'err';
    } else if (run) {
      if (run.timedOut) { statusText = '仿真超时'; statusKind = 'warn'; }
      else if (!run.ok || (run.exitCode !== 0 && run.exitCode != null)) { statusText = '运行出错'; statusKind = 'err'; }
      else { statusText = '运行完成'; statusKind = 'ok'; }
    }

    var wrap = document.createElement('div');
    wrap.className = 'console';
    var head = document.createElement('div');
    head.className = 'console-head';
    var title = document.createElement('span');
    title.className = 'console-title';
    title.textContent = '控制台输出';
    var meta = document.createElement('div');
    meta.className = 'console-meta';
    var pill = document.createElement('span');
    pill.className = 'status-pill ' + statusKind;
    pill.textContent = statusText;
    meta.appendChild(pill);
    if (ms != null) {
      var msEl = document.createElement('span');
      msEl.className = 'console-ms';
      msEl.textContent = ms + ' ms';
      meta.appendChild(msEl);
    }
    head.appendChild(title);
    head.appendChild(meta);
    wrap.appendChild(head);

    var body = document.createElement('div');
    body.className = 'console-body';

    function addBlock(labelText, text, cls) {
      if (!text) return;
      var block = document.createElement('div');
      block.className = 'console-block ' + cls;
      if (labelText) {
        var l = document.createElement('div');
        l.className = 'console-block-label';
        l.textContent = labelText;
        block.appendChild(l);
      }
      var pre = document.createElement('pre');
      pre.className = 'console-pre';
      pre.textContent = String(text).replace(/\r\n?/g, '\n').replace(/\n+$/, '');
      block.appendChild(pre);
      body.appendChild(block);
    }

    function addOutput(text) {
      if (!text) return;
      var pre = document.createElement('pre');
      pre.className = 'console-pre console-lines';
      var lines = String(text).replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n');
      lines.forEach(function (line) {
        var div = document.createElement('div');
        var trimmed = line.trim();
        var cls = 'console-line';
        if (/^PASS\b/.test(trimmed)) cls += ' line-pass';
        else if (/^FAIL\b/.test(trimmed)) cls += ' line-fail';
        else if (/^>>>\s*全部通过/.test(trimmed)) cls += ' line-success';
        else if (/^>>>/.test(trimmed)) cls += ' line-note';
        div.className = cls;
        div.textContent = line === '' ? ' ' : line;
        pre.appendChild(div);
      });
      body.appendChild(pre);
    }

    if (compileFailed) {
      var errText = compile.stderr || '';
      var outText = compile.stdout || '';
      if (errText) addBlock('编译报错', errText, 'is-error');
      if (outText) addBlock(errText ? null : '编译输出', outText, errText ? 'is-muted' : 'is-error');
      if (!errText && !outText) addBlock(null, '编译失败，但编译器没有返回详细信息。', 'is-error');
    } else {
      if (compile.stderr) addBlock('编译警告', compile.stderr, 'is-warn');
      if (run) {
        if (run.timedOut) addBlock(null, '仿真超时：运行时间超过限制，进程已被终止。检查是否有死循环或缺少 $finish。', 'is-warn');
        var stdout = (typeof run.stdout === 'string') ? run.stdout : '';
        if (stdout) addOutput(stdout);
        else if (!run.timedOut) addBlock(null, '（运行完成，但没有输出）', 'is-muted');
        if (run.stderr) addBlock('stderr', run.stderr, 'is-stderr');
        if (!run.ok && !run.timedOut) {
          var code = (run.exitCode != null) ? ('（退出码 ' + run.exitCode + '）') : '';
          addBlock(null, '仿真进程异常退出' + code, 'is-error');
        }
      } else {
        addBlock(null, '没有运行结果。', 'is-muted');
      }
    }

    wrap.appendChild(body);
    mount.appendChild(wrap);
  }

  /* ======================================================================
     10. VCD 解析与波形查看器
     ====================================================================== */

  function pushVcdChange(map, id, t, v) {
    var list = map.get(id);
    if (!list) {
      list = [];
      map.set(id, list);
    }
    if (list.length && list[list.length - 1].t === t) {
      list[list.length - 1].v = v;
    } else {
      list.push({ t: t, v: v });
    }
  }

  function parseVcd(text) {
    var src = String(text == null ? '' : text).replace(/\r\n?/g, '\n');
    var endDefIdx = src.indexOf('$enddefinitions');
    if (endDefIdx < 0) throw new Error('缺少 $enddefinitions');
    var header = src.slice(0, endDefIdx);
    var body = src.slice(endDefIdx + '$enddefinitions'.length);
    var bodyEnd = body.indexOf('$end');
    if (bodyEnd >= 0) body = body.slice(bodyEnd + 4);

    /* timescale：时间戳单位由它决定，统一换算成 ns */
    var timeUnitNs = 1;
    var tsMatch = header.match(/\$timescale\s+([\s\S]*?)\$end/);
    if (tsMatch) {
      var compact = tsMatch[1].replace(/\s+/g, '');
      var tm = compact.match(/^(\d+(?:\.\d+)?)(s|ms|us|ns|ps|fs)$/i);
      if (tm) {
        var factors = { s: 1e9, ms: 1e6, us: 1e3, ns: 1, ps: 1e-3, fs: 1e-6 };
        var unit = tm[2].toLowerCase();
        timeUnitNs = parseFloat(tm[1]) * (factors[unit] || 1);
      }
    }

    /* 解析 scope / var 声明 */
    var tokens = header.match(/\S+/g) || [];
    var scopeStack = [];
    var topScopePath = null;
    var signals = [];
    var i = 0;
    while (i < tokens.length) {
      var tok = tokens[i];
      if (tok === '$scope') {
        var stype = tokens[i + 1] || '';
        var sname = tokens[i + 2] || '';
        var j = i + 3;
        while (j < tokens.length && tokens[j] !== '$end') j++;
        scopeStack.push({ type: stype, name: sname });
        if (scopeStack.length === 1 && topScopePath === null) topScopePath = sname;
        i = j + 1;
      } else if (tok === '$upscope') {
        scopeStack.pop();
        var u = i + 1;
        while (u < tokens.length && tokens[u] !== '$end') u++;
        i = u + 1;
      } else if (tok === '$var') {
        var v = i + 1;
        var items = [];
        while (v < tokens.length && tokens[v] !== '$end') {
          items.push(tokens[v]);
          v++;
        }
        if (items.length >= 4) {
          var scopePath = scopeStack.map(function (s) { return s.name; }).join('.');
          var sigName = items[3];
          signals.push({
            id: items[2],
            name: sigName,
            type: String(items[0]).toLowerCase(),
            size: parseInt(items[1], 10) || 1,
            ref: items.slice(3).join(' '),
            scopePath: scopePath,
            depth: scopeStack.length,
            isTop: scopeStack.length === 1 && scopePath === topScopePath
          });
        }
        i = v + 1;
      } else if (tok === '$timescale' || tok === '$date' || tok === '$version' || tok === '$comment') {
        var s = i + 1;
        while (s < tokens.length && tokens[s] !== '$end') s++;
        i = s + 1;
      } else {
        i++;
      }
    }

    /* 解析值变化 */
    var changesById = new Map();
    var currentTime = 0;
    var maxTime = 0;
    var blockMode = null; /* null | 'values' | 'skip' */
    var lines = body.split('\n');
    for (var li = 0; li < lines.length; li++) {
      var line = lines[li].trim();
      if (!line) continue;
      if (line.charAt(0) === '$') {
        if (line.indexOf('$dumpvars') === 0 || line.indexOf('$dumpall') === 0 || line.indexOf('$dumpon') === 0) {
          blockMode = 'values';
        } else if (line.indexOf('$dumpoff') === 0) {
          blockMode = 'skip';
        } else if (line.indexOf('$comment') === 0) {
          blockMode = 'skip';
        } else if (line.indexOf('$end') === 0) {
          blockMode = null;
        }
        continue;
      }
      if (blockMode === 'skip') continue;
      if (line.charAt(0) === '#') {
        var t = parseInt(line.slice(1), 10);
        if (!isNaN(t)) {
          currentTime = t;
          if (t > maxTime) maxTime = t;
        }
        continue;
      }
      if (line.charAt(0) === 'b' || line.charAt(0) === 'B') {
        var vm = /^[bB]([01xXzZ]+)\s+(\S+)$/.exec(line);
        if (vm) pushVcdChange(changesById, vm[2], currentTime, vm[1].toLowerCase());
        continue;
      }
      if (line.charAt(0) === 'r' || line.charAt(0) === 'R') continue;
      var sm = /^([01xXzZ])(\S+)$/.exec(line);
      if (sm) pushVcdChange(changesById, sm[2], currentTime, sm[1].toLowerCase());
    }

    changesById.forEach(function (list) {
      if (list.length) {
        var lastT = list[list.length - 1].t;
        if (lastT > maxTime) maxTime = lastT;
      }
    });

    return {
      signals: signals,
      changesById: changesById,
      timeUnitNs: timeUnitNs,
      durationNs: maxTime * timeUnitNs,
      maxTime: maxTime
    };
  }

  function niceStep(range, target) {
    if (!(range > 0) || !(target > 0)) return 1;
    var raw = range / target;
    var mag = Math.pow(10, Math.floor(Math.log10(raw)));
    var norm = raw / mag;
    var mult;
    if (norm <= 1) mult = 1;
    else if (norm <= 2) mult = 2;
    else if (norm <= 5) mult = 5;
    else mult = 10;
    return mult * mag;
  }

  function formatTickValue(t, decimals) {
    if (t === 0) return '0';
    var v;
    if (decimals > 0) v = Number(t.toFixed(decimals));
    else v = Math.round(t * 1e6) / 1e6;
    return String(v);
  }

  function formatDurationNs(ns) {
    if (!isFinite(ns) || ns <= 0) return '0 ns';
    var s;
    if (ns >= 100) s = String(Math.round(ns));
    else if (ns >= 1) s = String(Math.round(ns * 100) / 100);
    else s = String(Math.round(ns * 1000) / 1000);
    return s + ' ns';
  }

  function formatBusValue(raw, size) {
    var bits = String(raw == null ? 'x' : raw).toLowerCase();
    if (!bits) bits = 'x';
    if (/x/.test(bits)) return 'x';
    if (/z/.test(bits)) return 'z';
    var width = (size > 1) ? size : bits.length;
    if (width % 4 === 0) {
      var padded = bits;
      if (padded.length > width) padded = padded.slice(padded.length - width);
      while (padded.length < width) padded = '0' + padded;
      var n = parseInt(padded, 2);
      if (isNaN(n)) return '0';
      return n.toString(16).toUpperCase();
    }
    var b = bits.replace(/^0+(?=.)/, '');
    if (b.length > width) b = b.slice(b.length - width);
    return b === '' ? '0' : b;
  }

  function buildSegments(changes, durationNs, timeUnitNs, initialValue) {
    var segs = [];
    var list = changes || [];
    var cur = initialValue;
    var lastT = 0;
    for (var i = 0; i < list.length; i++) {
      var tNs = list[i].t * timeUnitNs;
      if (!isFinite(tNs) || tNs < 0) tNs = 0;
      if (tNs > durationNs) tNs = durationNs;
      if (tNs > lastT) {
        segs.push({ start: lastT, end: tNs, v: cur });
        lastT = tNs;
      }
      cur = list[i].v;
    }
    if (lastT < durationNs) {
      segs.push({ start: lastT, end: durationNs, v: cur });
    } else if (segs.length === 0) {
      segs.push({ start: 0, end: durationNs, v: cur });
    }
    return segs;
  }

  function fitCanvasText(ctx, text, maxWidth) {
    var s = String(text == null ? '' : text);
    if (ctx.measureText(s).width <= maxWidth) return s;
    var t = s;
    while (t.length > 1 && ctx.measureText(t + '…').width > maxWidth) t = t.slice(0, -1);
    return t + '…';
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function createWaveformViewer(mountEl, vcdText) {
    var parsed = null;
    try { parsed = parseVcd(vcdText); } catch (err) { parsed = null; }

    var allSignals = [];
    if (parsed) {
      allSignals = parsed.signals.filter(function (s) {
        return s.type !== 'integer' && s.type !== 'real' && s.type !== 'realtime';
      });
    }

    if (!parsed || allSignals.length === 0) {
      mountEl.innerHTML = '<div class="wave-viewer"><div class="wave-empty">无法解析波形数据</div></div>';
      return {
        redraw: function () {},
        destroy: function () { mountEl.innerHTML = ''; },
        setShowInternal: function () {}
      };
    }

    var root = document.createElement('div');
    root.className = 'wave-viewer';
    var toolbar = document.createElement('div');
    toolbar.className = 'wave-toolbar';

    function makeBtn(text, label) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'wave-btn';
      b.textContent = text;
      b.setAttribute('aria-label', label);
      b.setAttribute('title', label);
      return b;
    }
    var zoomOutBtn = makeBtn('−', '缩小时间轴');
    var zoomInBtn = makeBtn('+', '放大时间轴');
    var fitBtn = makeBtn('适应窗口', '适应窗口宽度');

    var toggleLabel = document.createElement('label');
    toggleLabel.className = 'wave-toggle';
    var toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggleLabel.appendChild(toggle);
    var toggleText = document.createElement('span');
    toggleText.textContent = '显示内部信号';
    toggleLabel.appendChild(toggleText);

    var stats = document.createElement('span');
    stats.className = 'wave-stats';

    toolbar.appendChild(zoomOutBtn);
    toolbar.appendChild(zoomInBtn);
    toolbar.appendChild(fitBtn);
    toolbar.appendChild(toggleLabel);
    toolbar.appendChild(stats);

    var scrollEl = document.createElement('div');
    scrollEl.className = 'wave-scroll';
    var canvas = document.createElement('canvas');
    scrollEl.appendChild(canvas);
    root.appendChild(toolbar);
    root.appendChild(scrollEl);
    mountEl.appendChild(root);

    var showInternal = false;
    var zoom = 1;
    var lastMaxZoom = 64;
    var lastLayout = null;
    var destroyed = false;
    var rafId = 0;
    var resizeObserver = null;
    var lastObservedW = 0;

    function getVisibleSignals() {
      if (showInternal) return allSignals;
      var top = allSignals.filter(function (s) { return s.isTop; });
      return top.length ? top : allSignals;
    }

    function getThemeColors() {
      var cs = getComputedStyle(document.documentElement);
      function read(name, fallback) {
        var v = cs.getPropertyValue(name);
        v = v ? v.trim() : '';
        return v || fallback;
      }
      return {
        bg: read('--wave-bg', '#ffffff'),
        grid: read('--wave-grid', '#e9e5dc'),
        row: read('--wave-row', 'rgba(28,36,48,0.03)'),
        text: read('--wave-text', '#1c2430'),
        muted: read('--wave-muted', '#667085'),
        border: read('--wave-border', '#e4e0d6'),
        x: read('--wave-x', '#d97706'),
        z: read('--wave-z', '#dc2626'),
        palette: [
          read('--wave-1', '#0284c7'),
          read('--wave-2', '#059669'),
          read('--wave-3', '#d97706'),
          read('--wave-4', '#7c3aed'),
          read('--wave-5', '#e11d48'),
          read('--wave-6', '#0f766e')
        ],
        font: '"SF Mono", "JetBrains Mono", "Fira Code", ui-monospace, Menlo, Consolas, monospace',
        sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", sans-serif'
      };
    }

    function updateWaveButtons() {
      zoomOutBtn.disabled = zoom <= 1;
      zoomInBtn.disabled = zoom >= (lastMaxZoom || 64);
      fitBtn.disabled = zoom <= 1;
    }

    function currentCenterNs() {
      if (!lastLayout || !(lastLayout.pxPerNs > 0) || !(lastLayout.durationNs > 0)) return null;
      var centerX = scrollEl.scrollLeft + scrollEl.clientWidth / 2;
      var t = (centerX - lastLayout.plotStart) / lastLayout.pxPerNs;
      if (!isFinite(t)) return null;
      return Math.max(0, Math.min(lastLayout.durationNs, t));
    }

    function render(anchorNs) {
      if (destroyed) return;
      var containerW = scrollEl.clientWidth;
      if (containerW <= 0) return;
      var signals = getVisibleSignals();
      if (!signals.length) {
        canvas.style.display = 'none';
        stats.textContent = '';
        return;
      }
      canvas.style.display = 'block';
      var colors = getThemeColors();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var labelW = containerW < 520 ? 128 : 170;
      var topPad = 28;
      var rowH = 30;
      var bottomPad = 10;
      var basePlotW = Math.max(containerW - labelW, 120);
      var maxZoom = Math.max(1, Math.min(64, Math.floor(8000 / basePlotW)));
      lastMaxZoom = maxZoom;
      if (zoom > maxZoom) zoom = maxZoom;
      if (zoom < 1) zoom = 1;
      var durationNs = (parsed.durationNs > 0) ? parsed.durationNs : 0;
      var pxPerNs = (durationNs > 0) ? (((basePlotW - 10) / durationNs) * zoom) : 1;
      var plotW = (durationNs > 0) ? (durationNs * pxPerNs + 10) : basePlotW;
      var cssW = Math.max(labelW + plotW, containerW);
      var cssH = topPad + signals.length * rowH + bottomPad;

      var scale = dpr;
      if (cssW * cssH * scale * scale > 12e6) scale = Math.sqrt(12e6 / (cssW * cssH));
      scale = Math.max(0.5, scale);
      canvas.width = Math.max(1, Math.round(cssW * scale));
      canvas.height = Math.max(1, Math.round(cssH * scale));
      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';

      var ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      /* 背景 */
      ctx.fillStyle = colors.bg;
      ctx.fillRect(0, 0, cssW, cssH);

      /* 行条纹 */
      for (var ri = 0; ri < signals.length; ri++) {
        if (ri % 2 === 1) {
          ctx.fillStyle = colors.row;
          ctx.fillRect(0, topPad + ri * rowH, cssW, rowH);
        }
      }

      var plotStart = labelW + 4;
      function xOf(ns) { return plotStart + ns * pxPerNs; }
      var tickTarget = Math.max(3, Math.floor(plotW / 92));
      var step = niceStep(durationNs > 0 ? durationNs : 1, tickTarget);
      var decimals = step < 1 ? Math.min(6, Math.ceil(-Math.log10(step) - 1e-9)) : 0;
      var ticks = [];
      if (durationNs > 0) {
        for (var k = 0; k * step <= durationNs + step * 1e-6; k++) ticks.push(k * step);
      } else {
        ticks.push(0);
      }

      /* 垂直网格线 */
      ctx.strokeStyle = colors.grid;
      ctx.lineWidth = 1;
      for (var ti = 0; ti < ticks.length; ti++) {
        var gx = Math.round(xOf(ticks[ti])) + 0.5;
        if (gx < labelW || gx > cssW) continue;
        ctx.beginPath();
        ctx.moveTo(gx, topPad);
        ctx.lineTo(gx, cssH - bottomPad);
        ctx.stroke();
      }

      /* 标尺背景与分隔线 */
      ctx.fillStyle = colors.row;
      ctx.fillRect(0, 0, cssW, topPad);
      ctx.strokeStyle = colors.border;
      ctx.beginPath();
      ctx.moveTo(0, topPad + 0.5);
      ctx.lineTo(cssW, topPad + 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(labelW + 0.5, 0);
      ctx.lineTo(labelW + 0.5, cssH);
      ctx.stroke();

      /* 刻度文字 */
      ctx.font = '11px ' + colors.sans;
      ctx.fillStyle = colors.muted;
      ctx.textBaseline = 'middle';
      for (var tl = 0; tl < ticks.length; tl++) {
        var tt = ticks[tl];
        var tx = xOf(tt);
        if (tx > cssW + 30) continue;
        var label = tt === 0 ? '0' : formatTickValue(tt, decimals) + 'ns';
        var align = 'center';
        var drawX = tx;
        if (tx > cssW - 34) { align = 'right'; drawX = cssW - 8; }
        else if (tx < plotStart + 16) { align = 'left'; drawX = plotStart; }
        ctx.textAlign = align;
        ctx.fillText(label, drawX, topPad / 2 + 1);
      }

      /* 信号 */
      var halfScalar = rowH * 0.35;
      var halfBus = rowH * 0.32;
      for (var si = 0; si < signals.length; si++) {
        var sig = signals[si];
        var yc = topPad + si * rowH + rowH / 2;
        var color = colors.palette[si % colors.palette.length];
        var changes = parsed.changesById.get(sig.id) || [];
        var isBus = sig.size > 1;
        var segs = buildSegments(changes, durationNs, parsed.timeUnitNs, 'x');

        if (isBus) {
          var yTop = yc - halfBus;
          var yBot = yc + halfBus;
          for (var bi = 0; bi < segs.length; bi++) {
            var bseg = segs[bi];
            var bx1 = xOf(bseg.start);
            var bx2 = xOf(bseg.end);
            if (bx2 < -20 || bx1 > cssW + 20) continue;
            var raw = (bseg.v == null) ? 'x' : String(bseg.v);
            var hasX = /x/i.test(raw);
            var hasZ = /z/i.test(raw);
            var unknown = hasX || hasZ;
            var bc = unknown ? (hasX ? colors.x : colors.z) : color;
            var bw = bx2 - bx1;
            if (bw >= 4) {
              var skew = Math.min(5, Math.max(2, bw * 0.25));
              ctx.beginPath();
              ctx.moveTo(bx1, yc);
              ctx.lineTo(bx1 + skew, yTop);
              ctx.lineTo(bx2 - skew, yTop);
              ctx.lineTo(bx2, yc);
              ctx.lineTo(bx2 - skew, yBot);
              ctx.lineTo(bx1 + skew, yBot);
              ctx.closePath();
              ctx.save();
              ctx.globalAlpha = unknown ? 0.14 : 0.1;
              ctx.fillStyle = bc;
              ctx.fill();
              ctx.restore();
              ctx.strokeStyle = bc;
              ctx.lineWidth = 1.6;
              ctx.setLineDash(unknown ? [4, 3] : []);
              ctx.stroke();
              ctx.setLineDash([]);
              if (bw >= 22) {
                var text = formatBusValue(raw, sig.size);
                ctx.font = '11px ' + colors.font;
                var tw = ctx.measureText(text).width;
                if (tw + 10 <= bw) {
                  ctx.fillStyle = bc;
                  ctx.textAlign = 'center';
                  ctx.textBaseline = 'middle';
                  ctx.fillText(text, (bx1 + bx2) / 2, yc + 0.5);
                }
              }
            } else {
              ctx.strokeStyle = bc;
              ctx.lineWidth = 1.6;
              ctx.setLineDash(unknown ? [3, 2] : []);
              ctx.beginPath();
              ctx.moveTo(bx1, yTop);
              ctx.lineTo(bx1, yBot);
              ctx.stroke();
              ctx.setLineDash([]);
            }
          }
        } else {
          var yHigh = yc - halfScalar;
          var yLow = yc + halfScalar;
          var yFor = function (v) { return v === '1' ? yHigh : (v === '0' ? yLow : yc); };
          for (var s1 = 0; s1 < segs.length; s1++) {
            var seg1 = segs[s1];
            var sx1 = xOf(seg1.start);
            var sx2 = xOf(seg1.end);
            if (sx2 < -10 || sx1 > cssW + 10) continue;
            var sv = (seg1.v === '0' || seg1.v === '1' || seg1.v === 'z') ? seg1.v : 'x';
            if (sv === '0' || sv === '1') {
              ctx.strokeStyle = color;
              ctx.lineWidth = 2;
              ctx.setLineDash([]);
              ctx.beginPath();
              ctx.moveTo(sx1, yFor(sv));
              ctx.lineTo(sx2, yFor(sv));
              ctx.stroke();
            } else {
              var uc = sv === 'z' ? colors.z : colors.x;
              ctx.save();
              ctx.globalAlpha = 0.13;
              ctx.fillStyle = uc;
              ctx.fillRect(sx1, yHigh, Math.max(sx2 - sx1, 1), yLow - yHigh);
              ctx.restore();
              ctx.strokeStyle = uc;
              ctx.lineWidth = 1.5;
              ctx.setLineDash([4, 4]);
              ctx.beginPath();
              ctx.moveTo(sx1, yc);
              ctx.lineTo(sx2, yc);
              ctx.stroke();
              ctx.setLineDash([]);
            }
          }
          for (var s2 = 1; s2 < segs.length; s2++) {
            var pseg = segs[s2 - 1];
            var cseg = segs[s2];
            var pv = (pseg.v === '0' || pseg.v === '1' || pseg.v === 'z') ? pseg.v : 'x';
            var cv = (cseg.v === '0' || cseg.v === '1' || cseg.v === 'z') ? cseg.v : 'x';
            if (pv === cv) continue;
            var transX = xOf(cseg.start);
            if (transX < -10 || transX > cssW + 10) continue;
            var transColor = color;
            if (pv !== '0' && pv !== '1') transColor = pv === 'z' ? colors.z : colors.x;
            else if (cv !== '0' && cv !== '1') transColor = cv === 'z' ? colors.z : colors.x;
            ctx.strokeStyle = transColor;
            ctx.lineWidth = 1.6;
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.moveTo(transX, yFor(pv));
            ctx.lineTo(transX, yFor(cv));
            ctx.stroke();
          }
        }
      }

      /* 左侧信号标签 */
      ctx.font = '12px ' + colors.font;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      for (var li = 0; li < signals.length; li++) {
        var lsig = signals[li];
        var lyc = topPad + li * rowH + rowH / 2;
        var lcolor = colors.palette[li % colors.palette.length];
        ctx.fillStyle = lcolor;
        roundRectPath(ctx, 11, lyc - 3, 8, 6, 3);
        ctx.fill();
        var llabel = (showInternal && lsig.scopePath) ? (lsig.scopePath + '.' + lsig.name) : lsig.name;
        ctx.fillStyle = colors.text;
        ctx.fillText(fitCanvasText(ctx, llabel, labelW - 12 - 16 - 12), 27, lyc + 0.5);
      }

      lastLayout = { pxPerNs: pxPerNs, plotStart: plotStart, durationNs: durationNs, labelW: labelW };

      if (zoom > 1 && anchorNs != null && isFinite(anchorNs)) {
        var targetScroll = plotStart + anchorNs * pxPerNs - scrollEl.clientWidth / 2;
        scrollEl.scrollLeft = Math.max(0, targetScroll);
      } else if (zoom <= 1) {
        scrollEl.scrollLeft = 0;
      }

      stats.textContent = signals.length + ' 个信号 · ' + formatDurationNs(durationNs);
      updateWaveButtons();
    }

    function applyZoom(newZoom) {
      if (destroyed) return;
      var anchor = currentCenterNs();
      var next = Math.max(1, Math.min(lastMaxZoom || 64, newZoom));
      if (next === zoom) return;
      zoom = next;
      render(zoom > 1 ? anchor : null);
    }

    zoomInBtn.addEventListener('click', function () {
      applyZoom(zoom * 1.5);
    });
    zoomOutBtn.addEventListener('click', function () {
      var next = zoom / 1.5;
      if (next < 1.03) next = 1;
      applyZoom(next);
    });
    fitBtn.addEventListener('click', function () {
      zoom = 1;
      render(null);
      scrollEl.scrollLeft = 0;
    });
    toggle.addEventListener('change', function () {
      var anchor = zoom > 1 ? currentCenterNs() : null;
      showInternal = !!toggle.checked;
      render(anchor);
    });

    function onResize() {
      if (destroyed) return;
      var w = scrollEl.clientWidth;
      if (w === lastObservedW) return;
      lastObservedW = w;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(function () {
        rafId = 0;
        if (destroyed) return;
        var anchor = zoom > 1 ? currentCenterNs() : null;
        render(anchor);
      });
    }

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(scrollEl);
    } else {
      window.addEventListener('resize', onResize);
    }

    render(null);
    lastObservedW = scrollEl.clientWidth;

    return {
      redraw: function () {
        if (destroyed) return;
        var anchor = zoom > 1 ? currentCenterNs() : null;
        render(anchor);
      },
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
        if (resizeObserver) {
          try { resizeObserver.disconnect(); } catch (e) { /* ignore */ }
          resizeObserver = null;
        }
        window.removeEventListener('resize', onResize);
        mountEl.innerHTML = '';
        lastLayout = null;
      },
      setShowInternal: function (v) {
        toggle.checked = !!v;
        showInternal = !!v;
        var anchor = zoom > 1 ? currentCenterNs() : null;
        render(anchor);
      }
    };
  }

  /* ======================================================================
     11. 弹窗 / Toast / 剪贴板 / 全局事件 / 启动
     ====================================================================== */

  function showToast(message, type) {
    var container = document.getElementById('toast-container');
    if (!container) return;
    var toast = document.createElement('div');
    toast.className = 'toast ' + (type || 'info');
    toast.textContent = String(message == null ? '' : message);
    container.appendChild(toast);
    var removed = false;
    function remove() {
      if (removed || !toast.parentNode) return;
      removed = true;
      toast.classList.add('leaving');
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 230);
    }
    setTimeout(remove, 2800);
  }

  function openModal(opts) {
    closeModal();
    var root = document.getElementById('modal-root');
    if (!root) return;
    var options = opts || {};
    var lastFocus = document.activeElement;

    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    var modal = document.createElement('div');
    modal.className = 'modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'modal-title');

    var h2 = document.createElement('h2');
    h2.id = 'modal-title';
    h2.textContent = options.title || '确认';
    var p = document.createElement('p');
    p.textContent = options.body || '';
    var actions = document.createElement('div');
    actions.className = 'modal-actions';
    var cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn btn-secondary';
    cancelBtn.textContent = options.cancelText || '取消';
    var confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.className = 'btn btn-primary';
    confirmBtn.textContent = options.confirmText || '确认';
    actions.appendChild(cancelBtn);
    actions.appendChild(confirmBtn);
    modal.appendChild(h2);
    modal.appendChild(p);
    modal.appendChild(actions);
    overlay.appendChild(modal);
    root.appendChild(overlay);

    var closed = false;
    function cleanup() {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKey, true);
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      if (state.modal && state.modal.overlay === overlay) state.modal = null;
      if (lastFocus && typeof lastFocus.focus === 'function' && document.contains(lastFocus)) {
        try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }
    }
    function onKey(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        cleanup();
        return;
      }
      if (e.key === 'Tab') {
        var focusables = [cancelBtn, confirmBtn];
        var idx = focusables.indexOf(document.activeElement);
        e.preventDefault();
        if (e.shiftKey) {
          focusables[(idx <= 0 ? focusables.length : idx) - 1].focus();
        } else {
          focusables[(idx + 1) % focusables.length].focus();
        }
      }
    }
    cancelBtn.addEventListener('click', cleanup);
    confirmBtn.addEventListener('click', function () {
      var cb = options.onConfirm;
      cleanup();
      if (typeof cb === 'function') cb();
    });
    overlay.addEventListener('mousedown', function (e) {
      if (e.target === overlay) cleanup();
    });
    document.addEventListener('keydown', onKey, true);
    state.modal = { cleanup: cleanup, overlay: overlay };
    cancelBtn.focus();
  }

  function closeModal() {
    if (state.modal && typeof state.modal.cleanup === 'function') {
      var m = state.modal;
      state.modal = null;
      m.cleanup();
    }
  }

  async function copyText(text) {
    var value = String(text == null ? '' : text);
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch (err) { /* fall through */ }
    try {
      var ta = document.createElement('textarea');
      ta.value = value;
      ta.setAttribute('readonly', 'readonly');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.top = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return !!ok;
    } catch (err) {
      return false;
    }
  }

  function handleGlobalKeydown(e) {
    if (e.key === 'Escape') {
      if (state.modal) {
        e.preventDefault();
        closeModal();
        return;
      }
      if (state.sidebarOpen) {
        e.preventDefault();
        closeSidebar(true);
        return;
      }
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !e.altKey && !e.shiftKey) {
      if (state.modal) return;
      var btn = document.querySelector('[data-primary-action]');
      if (btn && !btn.disabled && !btn.classList.contains('is-loading')) {
        e.preventDefault();
        btn.click();
      }
    }
  }

  function bindGlobalEvents() {
    var menuBtn = document.getElementById('menu-btn');
    if (menuBtn) menuBtn.addEventListener('click', openSidebar);
    var overlay = document.getElementById('sidebar-overlay');
    if (overlay) overlay.addEventListener('click', function () { closeSidebar(false); });
    var sidebar = document.getElementById('sidebar');
    if (sidebar) {
      sidebar.addEventListener('click', function (e) {
        var target = e.target;
        if (target && target.closest && target.closest('a')) closeSidebar(false);
      });
    }
    var themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
    var skip = document.getElementById('skip-link');
    if (skip) {
      skip.addEventListener('click', function (e) {
        e.preventDefault();
        var app = document.getElementById('app');
        if (app) app.focus();
      });
    }
    window.addEventListener('hashchange', renderRoute);
    document.addEventListener('keydown', handleGlobalKeydown);
    if (window.matchMedia) {
      var mq = window.matchMedia('(min-width: 1000px)');
      var onChange = function (ev) {
        if (ev.matches && state.sidebarOpen) closeSidebar(false);
      };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  function renderFatal() {
    var app = document.getElementById('app');
    var list = document.getElementById('side-lessons');
    var foot = document.getElementById('sidebar-foot');
    if (list) list.innerHTML = '';
    if (foot) foot.innerHTML = '';
    var titleEl = document.getElementById('topbar-title');
    if (titleEl) titleEl.textContent = '课程数据缺失';
    if (!app) return;
    app.innerHTML =
      '<div class="error-screen">' +
        '<div class="error-card">' +
          '<div class="error-icon">' + icon('alert', 26) + '</div>' +
          '<h1>未找到课程数据 lessons.js</h1>' +
          '<p>页面没有加载到 <code>window.VERILOG_COURSE</code>。请确认 <code>web/public/lessons.js</code> 存在且内容格式正确，然后刷新页面。</p>' +
          '<p>如果刚刚更新过文件，可以尝试强制刷新（Cmd/Ctrl + Shift + R）。</p>' +
        '</div>' +
      '</div>';
  }

  function init() {
    state.progress = loadProgress();
    initTheme();
    bindGlobalEvents();
    if (ONLINE_PREVIEW) {
      var banner = document.getElementById('online-banner');
      if (banner) banner.hidden = false;
    }

    state.course = normalizeCourse(window.VERILOG_COURSE);
    if (!state.course) {
      renderFatal();
      return;
    }
    var meta = state.course.meta;
    var brandTitle = document.getElementById('brand-title');
    var brandSub = document.getElementById('brand-sub');
    if (brandTitle) brandTitle.textContent = meta.title || 'Verilog 入门课';
    if (brandSub) brandSub.textContent = meta.subtitle || '从门电路到迷你 CPU';

    renderRoute();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
