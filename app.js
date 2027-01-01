const STORAGE_KEY = "python-practice-data-v1";
const EXAM_KEY = "python-practice-exam-v1";

const state = {
  view: "all",
  difficulty: "all",
  search: "",
  selectedId: null,
  pyodide: null,
  pyodideLoading: false,
  exam: null,
  examAnswers: {},
  examTimer: null
};

const defaultData = () => ({
  completed: [],
  code: {}
});

function loadData() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    const restored = { ...defaultData(), ...stored };
    let changed = false;
    if (Object.prototype.hasOwnProperty.call(restored, "drafts")) {
      delete restored.drafts;
      changed = true;
    }
    if (Object.prototype.hasOwnProperty.call(restored, "stdin")) {
      delete restored.stdin;
      changed = true;
    }
    for (const question of window.QUESTION_BANK) {
      if (question.starter !== undefined && restored.code[question.id] === question.starter) {
        delete restored.code[question.id];
        changed = true;
      }
    }
    if (changed) localStorage.setItem(STORAGE_KEY, JSON.stringify(restored));
    return restored;
  } catch {
    return defaultData();
  }
}

let data = loadData();

const el = {
  questionList: document.getElementById("questionList"),
  questionDrawer: document.getElementById("questionDrawer"),
  questionToggle: document.getElementById("questionToggle"),
  questionToggleLabel: document.getElementById("questionToggleLabel"),
  drawerBackdrop: document.getElementById("drawerBackdrop"),
  detailPanel: document.getElementById("detailPanel"),
  listTitle: document.getElementById("listTitle"),
  listSummary: document.getElementById("listSummary"),
  searchInput: document.getElementById("searchInput"),
  difficultyFilter: document.getElementById("difficultyFilter"),
  progressText: document.getElementById("progressText"),
  progressBar: document.getElementById("progressBar"),
  examOverlay: document.getElementById("examOverlay"),
  examTimer: document.getElementById("examTimer"),
  examTabs: document.getElementById("examTabs"),
  examWork: document.getElementById("examWork")
};

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  updateCounts();
}

function getFilteredQuestions() {
  const term = state.search.trim().toLowerCase();
  return window.QUESTION_BANK.filter((q) => {
    let inView = true;
    if (state.view === "basic") inView = q.section === "基础题";
    if (state.view === "advanced") inView = q.section === "进阶题";
    if (state.view === "completed") inView = data.completed.includes(q.id);
    if (state.difficulty !== "all") inView = inView && q.difficulty === state.difficulty;
    if (term) {
      const haystack = [
        q.title, q.section, q.statement, q.knowledge.join(" "),
        String(q.number), q.id
      ].join(" ").toLowerCase();
      inView = inView && haystack.includes(term);
    }
    return inView;
  });
}

function updateCounts() {
  const basic = window.QUESTION_BANK.filter((q) => q.section === "基础题").length;
  const advanced = window.QUESTION_BANK.filter((q) => q.section === "进阶题").length;
  document.getElementById("allCount").textContent = window.QUESTION_BANK.length;
  document.getElementById("basicCount").textContent = basic;
  document.getElementById("advancedCount").textContent = advanced;
  document.getElementById("completedCount").textContent = data.completed.length;

  const completed = data.completed.length;
  const total = window.QUESTION_BANK.length;
  document.getElementById("progressText").textContent = `${completed} / ${total} 已完成`;
  el.progressBar.style.width = `${total ? completed / total * 100 : 0}%`;
}

function viewTitle() {
  return {
    all: "全部题目",
    basic: "基础题",
    advanced: "进阶题",
    completed: "已完成"
  }[state.view];
}

function renderList() {
  const questions = getFilteredQuestions();
  el.listTitle.textContent = viewTitle();
  el.listSummary.textContent = `共 ${questions.length} 道题`;
  el.questionList.innerHTML = questions.map((q) => `
    <button class="question-card ${state.selectedId === q.id ? "active" : ""}" data-id="${q.id}">
      <span class="q-number">${q.section === "基础题" ? "基" : "进"}${q.number}</span>
      <span class="q-info">
        <b>${escapeHtml(q.title)}</b>
        <span>${escapeHtml(q.knowledge.slice(0, 2).join(" · "))}</span>
      </span>
      <span class="q-state">${data.completed.includes(q.id) ? "✓" : ""}</span>
    </button>
  `).join("") || `<div style="padding:24px;color:#7a8496;font-size:13px">没有匹配的题目</div>`;

  el.questionList.querySelectorAll(".question-card").forEach((card) => {
    card.addEventListener("click", () => selectQuestion(card.dataset.id));
  });
}

function setDrawerOpen(open) {
  el.questionDrawer.classList.toggle("open", open);
  el.questionDrawer.setAttribute("aria-hidden", String(!open));
  el.questionDrawer.inert = !open;
  el.questionToggle.setAttribute("aria-expanded", String(open));
  el.drawerBackdrop.hidden = !open;
  document.body.classList.toggle("drawer-open", open);
  if (open) {
    const activeCard = el.questionList.querySelector(".question-card.active");
    if (activeCard) activeCard.scrollIntoView({ block: "nearest" });
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function selectQuestion(id) {
  state.selectedId = id;
  const q = window.QUESTION_BANK.find((item) => item.id === id);
  if (q) el.questionToggleLabel.textContent = `${q.section === "基础题" ? "基础" : "进阶"} ${q.number}`;
  renderList();
  setDrawerOpen(false);
  renderDetail(id);
}

function renderDetail(id) {
  const q = window.QUESTION_BANK.find((item) => item.id === id);
  if (!q) return;
  const isCompleted = data.completed.includes(id);
  const code = data.code[id] || "";

  el.detailPanel.innerHTML = `
    <div class="detail-content">
      <div class="detail-head">
        <div>
          <div class="detail-meta">
            <span class="tag blue">${q.section}</span>
            <span class="tag">${q.difficulty}</span>
            ${q.knowledge.map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join("")}
          </div>
          <h2>${q.number}. ${escapeHtml(q.title)}</h2>
        </div>
        <div class="detail-actions">
          <button class="icon-btn complete-btn ${isCompleted ? "active" : ""}" data-id="${id}">
            ${isCompleted ? "✓ 已完成" : "标记完成"}
          </button>
        </div>
      </div>

      <section class="problem-card">
        <div class="section-title">题目描述 <small>题号 ${q.section === "基础题" ? "基础" : "进阶"} ${q.number}</small></div>
        <div class="statement">${escapeHtml(q.statement)}
          ${q.id === "a7" ? '<img class="formula-image" src="assets/a7_formula.png" alt="分段函数公式：x大于0时ln(x)+根号x，x小于等于0时为0">' : ""}
          <strong>输入提示：${escapeHtml(q.inputHint)}</strong>
        </div>
      </section>

      ${codeEditorTemplate(id, code)}
      <section class="judge-result" data-id="${id}" hidden></section>
      <section class="answer-card answer-only answer-reference" hidden>
        <div class="answer-side">
          <h3>本题参考答案与解析</h3>
          <pre>${escapeHtml(q.answer)}</pre>
          <p><b>解析：</b>${escapeHtml(q.explanation)}</p>
        </div>
      </section>
    </div>
  `;

  bindDetailEvents(id);
}

function codeEditorTemplate(id, code) {
  return `
    <section class="code-card">
      <div class="section-title">
        Python 代码
        <div class="code-toolbar">
          <button class="secondary clear-code" data-id="${id}">清空代码</button>
          <button class="run-code" data-id="${id}">提交判题</button>
        </div>
      </div>
      <div class="code-layout">
        <textarea class="code-editor" data-id="${id}" spellcheck="false" placeholder="# 在此输入 Python 代码">${escapeHtml(code)}</textarea>
        <div class="run-pane">
          <div class="output-wrap">
            <label>样例判题结果</label>
            <pre class="output" data-id="${id}">编写代码后点击“提交判题”</pre>
          </div>
        </div>
      </div>
    </section>
  `;
}

function bindDetailEvents(id) {
  document.querySelector(".complete-btn").addEventListener("click", (event) => toggleCompleted(event.currentTarget.dataset.id));

  const code = document.querySelector(".code-editor");
  code.addEventListener("input", () => {
    data.code[id] = code.value;
    saveData();
  });

  document.querySelector(".run-code").addEventListener("click", () => judgeCode(id));
  document.querySelector(".clear-code").addEventListener("click", () => {
    code.value = "";
    data.code[id] = "";
    saveData();
    const output = document.querySelector(`.output[data-id="${id}"]`);
    output.textContent = "编写代码后点击“提交判题”";
    output.classList.remove("error");
    document.querySelector(".judge-result").hidden = true;
    document.querySelector(".answer-reference").hidden = true;
  });
}

function toggleCompleted(id) {
  data.completed = data.completed.includes(id)
    ? data.completed.filter((item) => item !== id)
    : [...data.completed, id];
  saveData();
  renderList();
  renderDetail(id);
}

async function ensurePyodide(output) {
  if (state.pyodide) return state.pyodide;
  if (state.pyodideLoading) throw new Error("Python 环境正在加载，请稍候再运行。");
  state.pyodideLoading = true;

  const cdns = [
    {
      script: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js",
      index: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/"
    },
    {
      script: "https://unpkg.com/pyodide@0.26.4/pyodide.js",
      index: "https://unpkg.com/pyodide@0.26.4/"
    }
  ];

  try {
    let lastError = null;
    for (const cdn of cdns) {
      try {
        if (typeof window.loadPyodide !== "function") {
          await loadScript(cdn.script);
        }
        if (typeof window.loadPyodide !== "function") {
          throw new Error("Pyodide 主脚本未正确加载");
        }
        state.pyodide = await window.loadPyodide({ indexURL: cdn.index });
        await state.pyodide.runPythonAsync(`
import contextlib, io, json, os, shutil, sys, traceback

def _practice_execute(source, input_text):
    output = io.StringIO()
    errors = io.StringIO()
    original_stdin = sys.stdin
    try:
        sys.stdin = io.StringIO(input_text)
        with contextlib.redirect_stdout(output), contextlib.redirect_stderr(errors):
            exec(compile(source, "<submission>", "exec"), {})
        return {"ok": True, "stdout": output.getvalue(), "stderr": errors.getvalue()}
    except BaseException:
        return {"ok": False, "stdout": output.getvalue(), "stderr": errors.getvalue(), "error": traceback.format_exc()}
    finally:
        sys.stdin = original_stdin

def _practice_prepare(files_json, directories_json, outputs_json):
    files = json.loads(files_json)
    directories = json.loads(directories_json)
    outputs = json.loads(outputs_json)
    paths = set(files) | set(directories) | set(outputs)
    if any(path.startswith("C:/") for path in paths):
        paths.add("C:/")
    for path in sorted(paths, key=len, reverse=True):
        if os.path.isdir(path):
            shutil.rmtree(path)
        elif os.path.exists(path):
            os.remove(path)
    for path in directories:
        os.makedirs(path, exist_ok=True)
    for path, content in files.items():
        parent = os.path.dirname(path)
        if parent:
            os.makedirs(parent, exist_ok=True)
        with open(path, "w", encoding="utf-8", newline="") as file:
            file.write(content)

def _practice_read_outputs(paths_json):
    result = {}
    for path in json.loads(paths_json):
        if os.path.isfile(path):
            with open(path, "r", encoding="utf-8") as file:
                result[path] = file.read()
        else:
            result[path] = None
    return json.dumps(result, ensure_ascii=False)
`);
        return state.pyodide;
      } catch (error) {
        lastError = error;
        window.loadPyodide = undefined;
      }
    }
    throw new Error(
      "无法加载 Python 运行环境。\n" +
      "请连接可访问外网后重试；浏览器需要下载 Pyodide。\n" +
      (lastError ? String(lastError.message || lastError) : "")
    );
  } finally {
    state.pyodideLoading = false;
  }
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-pyodide-src="${src}"]`);
    if (existing) existing.remove();
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.pyodideSrc = src;
    script.addEventListener("load", resolve, { once: true });
    script.addEventListener("error", () => reject(new Error("脚本加载失败：" + src)), { once: true });
    document.head.appendChild(script);
  });
}

async function callPythonJson(py, expression) {
  const proxy = await py.runPythonAsync(`json.dumps(${expression}, ensure_ascii=False)`);
  const jsonText = typeof proxy === "string" ? proxy : proxy.toJs();
  if (proxy && typeof proxy.destroy === "function") proxy.destroy();
  return JSON.parse(jsonText);
}

function pythonString(value) {
  if (typeof value === "string") return value;
  const result = value.toJs();
  if (typeof value.destroy === "function") value.destroy();
  return result;
}

async function prepareTestCase(py, testCase) {
  await py.runPythonAsync(
    `_practice_prepare(${JSON.stringify(JSON.stringify(testCase.files || {}))},` +
    `${JSON.stringify(JSON.stringify(testCase.directories || []))},` +
    `${JSON.stringify(JSON.stringify(testCase.outputFiles || []))})`
  );
}

async function executeTestProgram(py, source, input) {
  return callPythonJson(
    py,
    `_practice_execute(${JSON.stringify(source)}, ${JSON.stringify(input || "")})`
  );
}

function normalizeJudgeText(value) {
  return String(value || "").replace(/\r\n/g, "\n").trim();
}

function renderJudgeResult(id, passed, messages, title, summary) {
  const output = document.querySelector(`.output[data-id="${id}"]`);
  const result = document.querySelector(`.judge-result[data-id="${id}"]`);
  output.classList.toggle("error", !passed);
  output.textContent = messages.join("\n");
  result.innerHTML = `
    <div class="judge-banner ${passed ? "passed" : "failed"}">
      <strong>${passed ? "🎉 判题通过" : escapeHtml(title || "❌ 判题未通过")}</strong>
      <span>${escapeHtml(summary || (passed ? "所有示例测试均通过。" : "请根据测试结果修改代码后重新提交。"))}</span>
    </div>
  `;
  result.hidden = false;
}

async function judgeCode(id) {
  const question = window.QUESTION_BANK.find((item) => item.id === id);
  const editor = document.querySelector(`.code-editor[data-id="${id}"]`);
  const output = document.querySelector(`.output[data-id="${id}"]`);
  const result = document.querySelector(`.judge-result[data-id="${id}"]`);
  if (!question || !editor || !output || !result) return;

  const source = editor.value;
  const submitButton = document.querySelector(".run-code");
  const solution = document.querySelector(".answer-reference");
  output.classList.remove("error");
  result.hidden = true;
  output.textContent = source.trim() ? "正在准备样例并判题..." : "代码为空，请先编写代码再提交。";
  submitButton.disabled = true;

  let py;
  let passed = false;
  const messages = [];
  try {
    if (!source.trim()) {
      messages.push("代码为空，请先编写代码再提交。");
    } else {
      py = await ensurePyodide(output);
      const testCases = question.testCases || [{ input: "" }];
      const results = [];
      for (let index = 0; index < testCases.length; index += 1) {
        const testCase = testCases[index];
        await prepareTestCase(py, testCase);
        const expected = await executeTestProgram(py, question.answer, testCase.input);
        const expectedFilesProxy = await py.runPythonAsync(
          `_practice_read_outputs(${JSON.stringify(JSON.stringify(testCase.outputFiles || []))})`
        );
        const expectedFiles = JSON.parse(pythonString(expectedFilesProxy));

        await prepareTestCase(py, testCase);
        const actual = await executeTestProgram(py, source, testCase.input);
        const actualFilesProxy = await py.runPythonAsync(
          `_practice_read_outputs(${JSON.stringify(JSON.stringify(testCase.outputFiles || []))})`
        );
        const actualFiles = JSON.parse(pythonString(actualFilesProxy));

        let casePassed = expected.ok && actual.ok &&
          normalizeJudgeText(actual.stdout) === normalizeJudgeText(expected.stdout);
        let reason = "";
        if (!expected.ok) {
          reason = "题库参考答案执行失败，暂时无法判题。";
        } else if (!actual.ok) {
          reason = actual.error || actual.stderr || "程序运行失败。";
        } else if (normalizeJudgeText(actual.stdout) !== normalizeJudgeText(expected.stdout)) {
          reason = `输出不匹配\n期望：\n${expected.stdout || "（无输出）"}\n实际：\n${actual.stdout || "（无输出）"}`;
        }

        for (const path of testCase.outputFiles || []) {
          if (normalizeJudgeText(actualFiles[path]) !== normalizeJudgeText(expectedFiles[path])) {
            casePassed = false;
            reason += `${reason ? "\n" : ""}文件 ${path} 内容不匹配`;
          }
        }

        results.push({ passed: casePassed, reason });
      }

      passed = results.every((item) => item.passed);
      results.forEach((item, index) => {
        messages.push(`样例 ${index + 1}：${item.passed ? "通过" : "未通过"}`);
        if (!item.passed && item.reason) messages.push(item.reason);
      });
    }

    renderJudgeResult(id, passed, messages);
    solution.hidden = false;
    if (passed && !data.completed.includes(id)) {
      data.completed.push(id);
      saveData();
      renderList();
      document.querySelector(".complete-btn").classList.add("active");
      document.querySelector(".complete-btn").textContent = "✓ 已完成";
    }
  } catch (error) {
    output.classList.add("error");
    output.textContent = error.message || String(error);
    result.innerHTML = `
      <div class="judge-banner failed">
        <strong>判题中断</strong>
        <span>运行环境暂不可用；参考答案与解析已显示。</span>
      </div>
    `;
    result.hidden = false;
    solution.hidden = false;
  } finally {
    submitButton.disabled = false;
  }
}

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    state.view = button.dataset.view;
    renderList();
    setDrawerOpen(true);
  });
});

el.questionToggle.addEventListener("click", () => {
  setDrawerOpen(!el.questionDrawer.classList.contains("open"));
});
document.getElementById("drawerClose").addEventListener("click", () => setDrawerOpen(false));
el.drawerBackdrop.addEventListener("click", () => setDrawerOpen(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && el.questionDrawer.classList.contains("open")) {
    setDrawerOpen(false);
    el.questionToggle.focus();
  }
});

el.searchInput.addEventListener("input", () => {
  state.search = el.searchInput.value;
  renderList();
});

el.difficultyFilter.addEventListener("change", () => {
  state.difficulty = el.difficultyFilter.value;
  renderList();
});

document.getElementById("resetData").addEventListener("click", () => {
  if (!confirm("确定要清空完成状态和已保存的代码、输入内容吗？")) return;
  data = defaultData();
  localStorage.removeItem(STORAGE_KEY);
  state.selectedId = null;
  el.detailPanel.innerHTML = `
    <div class="empty-detail"><div class="empty-icon">PY</div><h3>选择一道题开始练习</h3><p>点击顶部“选题”打开题目列表</p></div>
  `;
  renderList();
  updateCounts();
});

function randomDifferent(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function startExam() {
  const basic = window.QUESTION_BANK.filter((q) => q.section === "基础题");
  const advanced = window.QUESTION_BANK.filter((q) => q.section === "进阶题");
  const chosen = [
    randomDifferent(basic),
    randomDifferent(advanced)
  ];
  state.exam = {
    ids: chosen.map((q) => q.id),
    selectedId: chosen[0].id,
    endAt: Date.now() + 45 * 60 * 1000
  };
  state.examAnswers = {};
  localStorage.setItem(EXAM_KEY, JSON.stringify(state.exam));
  el.examOverlay.hidden = false;
  renderExam();
  startExamTimer();
}

function loadExam() {
  try {
    const exam = JSON.parse(localStorage.getItem(EXAM_KEY) || "null");
    if (exam && exam.ids && exam.endAt > Date.now()) {
      state.exam = exam;
      state.examAnswers = {};
      el.examOverlay.hidden = false;
      renderExam();
      startExamTimer();
    }
  } catch {
    localStorage.removeItem(EXAM_KEY);
  }
}

function renderExam() {
  if (!state.exam) return;
  el.examTabs.innerHTML = state.exam.ids.map((id, index) => {
    const q = window.QUESTION_BANK.find((item) => item.id === id);
    return `
      <button class="exam-tab ${state.exam.selectedId === id ? "active" : ""}" data-id="${id}">
        <span>第 ${index + 1} 题</span><b>${q.section}</b>
      </button>
    `;
  }).join("");

  el.examTabs.querySelectorAll(".exam-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.exam.selectedId = tab.dataset.id;
      localStorage.setItem(EXAM_KEY, JSON.stringify(state.exam));
      renderExam();
    });
  });

  const q = window.QUESTION_BANK.find((item) => item.id === state.exam.selectedId);
  const answer = state.examAnswers[q.id] || "";
  el.examWork.innerHTML = `
    <div class="detail-content">
      <div class="detail-head">
        <div>
          <div class="detail-meta">
            <span class="tag blue">${q.section}</span>
            <span class="tag">${q.difficulty}</span>
          </div>
          <h2>${q.number}. ${escapeHtml(q.title)}</h2>
        </div>
      </div>
      <section class="problem-card">
        <div class="section-title">题目描述</div>
        <div class="statement">${escapeHtml(q.statement)}
          ${q.id === "a7" ? '<img class="formula-image" src="assets/a7_formula.png" alt="分段函数公式：x大于0时ln(x)+根号x，x小于等于0时为0">' : ""}
          <strong>输入提示：${escapeHtml(q.inputHint)}</strong>
        </div>
      </section>
      <section class="answer-card">
        <div class="answer-side">
          <h3>答题区</h3>
          <textarea class="exam-answer" spellcheck="false" placeholder="在这里作答...">${escapeHtml(answer)}</textarea>
        </div>
      </section>
    </div>
  `;
  const examAnswer = el.examWork.querySelector(".exam-answer");
  examAnswer.addEventListener("input", () => {
    state.examAnswers[q.id] = examAnswer.value;
  });
}

function startExamTimer() {
  if (state.examTimer) clearInterval(state.examTimer);
  const tick = () => {
    if (!state.exam) return;
    const remain = Math.max(0, state.exam.endAt - Date.now());
    const minutes = Math.floor(remain / 60000);
    const seconds = Math.floor((remain % 60000) / 1000);
    el.examTimer.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    if (remain <= 0) submitExam(true);
  };
  tick();
  state.examTimer = setInterval(tick, 1000);
}

function submitExam(expired = false) {
  if (!expired && !confirm("确认交卷？")) return;
  if (state.examTimer) clearInterval(state.examTimer);
  const questionCount = state.exam ? state.exam.ids.length : 0;
  const answered = state.exam
    ? state.exam.ids.filter((id) => (state.examAnswers[id] || "").trim()).length
    : 0;
  el.examOverlay.hidden = true;
  localStorage.removeItem(EXAM_KEY);
  state.exam = null;
  state.examAnswers = {};
  alert(`${expired ? "考试时间已到！" : "交卷成功！"}\n本次共 ${questionCount} 题，已作答 ${answered} 题。`);
}

document.getElementById("startExam").addEventListener("click", () => {
  if (state.exam) {
    el.examOverlay.hidden = false;
    return;
  }
  startExam();
});
document.getElementById("submitExam").addEventListener("click", () => submitExam(false));

let deferredInstallPrompt = null;
const installButton = document.getElementById("installApp");

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.hidden = false;
});

installButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installButton.hidden = true;
});

window.addEventListener("appinstalled", () => {
  installButton.hidden = true;
});

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

updateCounts();
renderList();
loadExam();
