(() => {
  const STORAGE_KEY = "kanban.tasks.v1";
  const THEME_KEY = "kanban.theme";
  let tasks = [];

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  const els = {
    search: $("#search"),
    addBtn: $("#addBtn"),
    themeBtn: $("#themeBtn"),
    dialog: $("#taskDialog"),
    form: $("#taskForm"),
    id: $("#taskId"),
    title: $("#title"),
    desc: $("#desc"),
    priority: $("#priority"),
    due: $("#due"),
    status: $("#status"),
    counts: {
      backlog: document.querySelector("[data-count='backlog']"),
      progress: document.querySelector("[data-count='progress']"),
      done: document.querySelector("[data-count='done']")
    },
    dropzones: {
      backlog: document.querySelector("[data-dropzone='backlog']"),
      progress: document.querySelector("[data-dropzone='progress']"),
      done: document.querySelector("[data-dropzone='done']")
    },
    tpl: $("#taskTpl")
  };

  function uid() { return Math.random().toString(36).slice(2, 9); }
  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
  function load() { tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }

  function render() {
    const q = (els.search?.value || "").trim().toLowerCase();  // << ใช้คำค้น

    ["backlog","progress","done"].forEach(st => {
      const host = els.dropzones[st];
      host.innerHTML = "";

      // << กรองตามสถานะ + คำค้น (เช็คทั้ง title และ desc)
      const list = tasks.filter(t =>
        t.status === st &&
        (q === "" || (t.title + " " + (t.desc || "")).toLowerCase().includes(q))
      );

      list.forEach(task => host.appendChild(createTaskEl(task)));
      els.counts[st].textContent = list.length; // นับตามผลค้นหา (ต้องการให้นับทั้งหมดให้เปลี่ยนที่นี่)
    });
  }

  function createTaskEl(task) {
    const node = els.tpl.content.firstElementChild.cloneNode(true);
    node.dataset.id = task.id;
    node.querySelector(".title").textContent = task.title;
    node.querySelector(".desc").textContent = task.desc || "";
    node.querySelector(".priority").textContent = task.priority;
    node.querySelector(".due").textContent = task.due || "";

    node.querySelector(".delete").addEventListener("click", () => {
      tasks = tasks.filter(t => t.id !== task.id);
      save(); render();
    });
    node.querySelector(".edit").addEventListener("click", () => openDialog(task));
    return node;
  }

  function openDialog(edit) {
    els.form.reset();
    if (edit) {
      els.id.value = edit.id;
      els.title.value = edit.title;
      els.desc.value = edit.desc || "";
      els.priority.value = edit.priority;
      els.due.value = edit.due || "";
      els.status.value = edit.status;
    } else {
      els.id.value = "";
    }
    els.dialog.showModal();
  }

  els.addBtn.addEventListener("click", () => openDialog());
  els.form.addEventListener("submit", e => {
    e.preventDefault();
    const id = els.id.value || uid();
    const obj = {
      id,
      title: els.title.value.trim(),
      desc: els.desc.value.trim(),
      priority: els.priority.value,
      due: els.due.value,
      status: els.status.value
    };
    const existing = tasks.find(t => t.id === id);
    if (existing) Object.assign(existing, obj); else tasks.push(obj);
    save(); render(); els.dialog.close();
  });

  // Toggle theme
  els.themeBtn.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    const next = cur === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
  });

  // ✅ ค้นหาแบบ realtime + ช็อตคัต
  els.search?.addEventListener("input", render);
  window.addEventListener("keydown", (e) => {
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === "k") { e.preventDefault(); els.search?.focus(); }
    if (e.key === "Escape" && document.activeElement === els.search) {
      els.search.value = ""; render();
    }
  });

  load();
  render();
})();
