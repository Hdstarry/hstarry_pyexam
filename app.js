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
  code: {},
  stdin: {}
});

function loadData() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    const restored = { ...defaultData(), ...stored };
    if (Object.prototype.hasOwnProperty.call(restored, "drafts")) {
      delete restored.drafts;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(restored));
    }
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
  const code = data.code[id] !== undefined ? data.code[id] : q.starter;
  const stdin = data.stdin[id] || "";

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

      <section class="answer-card answer-only">
        <div class="answer-side answer-reveal-side">
          <button class="reveal-answer" type="button" data-id="${id}">显示参考答案与解析</button>
          <div class="answer-reference" hidden>
            <pre>${escapeHtml(q.answer)}</pre>
            <p><b>解析：</b>${escapeHtml(q.explanation)}</p>
          </div>
        </div>
      </section>

      ${codeEditorTemplate(id, code, stdin)}
    </div>
  `;

  bindDetailEvents(id);
}

function codeEditorTemplate(id, code, stdin) {
  return `
    <section class="code-card">
      <div class="section-title">
        Python 在线运行
        <div class="code-toolbar">
          <button class="secondary clear-code" data-id="${id}">清空代码</button>
          <button class="run-code" data-id="${id}">运行代码</button>
        </div>
      </div>
      <div class="code-layout">
        <textarea class="code-editor" data-id="${id}" spellcheck="false">${escapeHtml(code)}</textarea>
        <div class="run-pane">
          <div class="stdin-wrap">
            <label>标准输入（多行）</label>
            <textarea class="stdin-input" data-id="${id}" spellcheck="false" placeholder="每行一个输入">${escapeHtml(stdin)}</textarea>
          </div>
          <div class="output-wrap">
            <label>运行输出</label>
            <pre class="output" data-id="${id}">等待运行</pre>
          </div>
        </div>
      </div>
    </section>
  `;
}

function bindDetailEvents(id) {
  document.querySelector(".complete-btn").addEventListener("click", (event) => toggleCompleted(event.currentTarget.dataset.id));

  const revealButton = document.querySelector(".reveal-answer");
  revealButton.addEventListener("click", () => {
    const reference = document.querySelector(".answer-reference");
    const shown = reference.hidden;
    reference.hidden = !shown;
    revealButton.textContent = shown ? "隐藏参考答案与解析" : "显示参考答案与解析";
  });

  const code = document.querySelector(".code-editor");
  code.addEventListener("input", () => {
    data.code[id] = code.value;
    saveData();
  });

  const stdin = document.querySelector(".stdin-input");
  stdin.addEventListener("input", () => {
    data.stdin[id] = stdin.value;
    saveData();
  });

  document.querySelector(".run-code").addEventListener("click", () => runCode(id));
  document.querySelector(".clear-code").addEventListener("click", () => {
    code.value = "";
    data.code[id] = "";
    saveData();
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

async function runCode(id, outputElement) {
  let output = outputElement;
  if (!output) output = document.querySelector(`.output[data-id="${id}"]`);
  if (!output) return;

  const code = document.querySelector(`.code-editor[data-id="${id}"]`);
  const stdin = document.querySelector(`.stdin-input[data-id="${id}"]`);
  output.classList.remove("error");

  let py;
  try {
    output.textContent = "正在加载 Python 环境...";
    py = await ensurePyodide(output);
  } catch (error) {
    output.classList.add("error");
    output.textContent = error.message;
    return;
  }

  const source = code ? code.value : "";
  const inputs = stdin ? stdin.value : "";
  output.textContent = "运行中...";

  try {
    await py.runPythonAsync(`
import sys, io
sys.stdin = io.StringIO(${JSON.stringify(inputs)})
sys.stdout = io.StringIO()
sys.stderr = io.StringIO()
`);
    await py.runPythonAsync(source);
    const stdout = await py.runPythonAsync("sys.stdout.getvalue()");
    const stderr = await py.runPythonAsync("sys.stderr.getvalue()");
    const result = [stdout, stderr].filter(Boolean).join("");
    output.textContent = result || "运行成功（无输出）";
  } catch (error) {
    output.classList.add("error");
    output.textContent = String(error);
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
