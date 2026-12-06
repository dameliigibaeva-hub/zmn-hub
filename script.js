
"use strict";

// Opportunity Hub — демонстрационный прототип.
// Данные хранятся локально в браузере, а не в общей школьной базе.

const STORAGE = {
  programs: "oh_programs_v1",
  saved: "oh_saved_v1",
  profile: "oh_profile_v1",
  portfolio: "oh_portfolio_v1",
  completed: "oh_completed_v1",
  collections: "oh_collections_v1"
};

const $ = (selector) => document.querySelector(selector);

function load(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function validURL(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function openExternal(url) {
  if (!validURL(url)) {
    toast("Добавь корректную ссылку на сайт.");
    return;
  }

  window.open(url, "_blank", "noopener,noreferrer");
}

function makeId() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

// Примеры интерфейса, а не реальные проверенные возможности.
// Замени их настоящими программами и официальными ссылками.
const DEMO_PROGRAMS = [
  {
    id: "demo-1",
    title: "Шаблон исследовательской программы",
    organizer: "Добавь реального организатора",
    category: "Research",
    format: "Online",
    deadline: dateOffset(14),
    grades: "7-11",
    url: "https://example.org/",
    contact: "Добавь официальный контакт",
    description: "Демонстрационная карточка для исследовательских проектов. Перед публикацией внеси настоящие требования и сроки.",
    status: "demo"
  },
  {
    id: "demo-2",
    title: "Шаблон научного конкурса",
    organizer: "Добавь реального организатора",
    category: "Competition",
    format: "Offline",
    deadline: dateOffset(25),
    grades: "7-11",
    url: "https://example.org/",
    contact: "Добавь официальный контакт",
    description: "Пример карточки конкурса. Укажи реальные условия участия, этапы отбора и стоимость, если она есть.",
    status: "demo"
  },
  {
    id: "demo-3",
    title: "Шаблон предметной олимпиады",
    organizer: "Добавь реального организатора",
    category: "Olympiad",
    format: "Online",
    deadline: dateOffset(35),
    grades: "7-9",
    url: "https://example.org/",
    contact: "Добавь официальный контакт",
    description: "Пример карточки олимпиады для тестирования фильтров по предметам, классам и датам.",
    status: "demo"
  },
  {
    id: "demo-4",
    title: "Шаблон стипендиальной программы",
    organizer: "Добавь реального организатора",
    category: "Scholarship",
    format: "Online",
    deadline: dateOffset(50),
    grades: "10-11",
    url: "https://example.org/",
    contact: "Добавь официальный контакт",
    description: "Демонстрация возможности размещать стипендии и финансовую поддержку для школьников.",
    status: "demo"
  },
  {
    id: "demo-5",
    title: "Шаблон летней школы",
    organizer: "Добавь реального организатора",
    category: "Summer school",
    format: "Hybrid",
    deadline: dateOffset(70),
    grades: "7-11",
    url: "https://example.org/",
    contact: "Добавь официальный контакт",
    description: "Пример карточки образовательной школы с возможностью указать формат, требования и даты.",
    status: "demo"
  },
  {
    id: "demo-6",
    title: "Шаблон волонтёрского проекта",
    organizer: "Добавь реального организатора",
    category: "Volunteering",
    format: "Offline",
    deadline: dateOffset(10),
    grades: "7-11",
    url: "https://example.org/",
    contact: "Добавь официальный контакт",
    description: "Демонстрационная возможность для социальных проектов, волонтёрства и развития лидерства.",
    status: "demo"
  }
];

let programs = load(STORAGE.programs, DEMO_PROGRAMS);
let savedIds = load(STORAGE.saved, []);
let profile = load(STORAGE.profile, {
  name: "",
  grade: "",
  interest: "",
  goal: "",
  skills: ""
});
let portfolio = load(STORAGE.portfolio, []);
let completed = load(STORAGE.completed, []);
let collectionTasks = load(STORAGE.collections, {});

let toastTimer;

const CATEGORY_NAMES = {
  Research: "Исследования",
  Competition: "Конкурсы",
  Olympiad: "Олимпиады",
  Scholarship: "Гранты и стипендии",
  Internship: "Стажировки",
  "Summer school": "Летние школы",
  Volunteering: "Волонтёрство"
};

function toast(message) {
  const element = $("#toast");
  element.textContent = message;
  element.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    element.classList.remove("show");
  }, 3000);
}

function persistPrograms() {
  save(STORAGE.programs, programs);
}

function isStaff() {
  // Демонстрационная заглушка.
  // В настоящей версии роль должен проверять сервер.
  return false;
}

function formatDate(dateString) {
  if (!dateString) return "Не указан";

  const date = new Date(dateString + "T12:00:00");

  if (Number.isNaN(date.getTime())) return "Не указан";

  return date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function daysLeft(dateString) {
  if (!dateString) return null;

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const deadline = new Date(dateString + "T00:00:00");

  if (Number.isNaN(deadline.getTime())) return null;

  return Math.round((deadline - now) / 86400000);
}

function deadlineLabel(dateString) {
  const days = daysLeft(dateString);

  if (days === null) return "Срок не указан";
  if (days < 0) return "Дедлайн прошёл";
  if (days === 0) return "Дедлайн сегодня";
  if (days === 1) return "Остался 1 день";

  return `Осталось ${days} дн.`;
}

function isActive(program) {
  const days = daysLeft(program.deadline);

  return days === null || days >= 0;
}

function getVisiblePrograms() {
  // В реальной версии проверенные программы должны приходить
  // с сервера после применения серверных правил доступа.
  return programs;
}

function getSavedPrograms() {
  return getVisiblePrograms().filter(p => savedIds.includes(p.id));
}

function categoryName(category) {
  return CATEGORY_NAMES[category] || category || "Другое";
}

function showPage(page) {
  document.querySelectorAll(".page").forEach(section => {
    section.classList.add("hidden");
  });

  const target = $("#page-" + page);

  if (!target) return;

  target.classList.remove("hidden");

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  if (page === "admin" && !isStaff()) {
    toast("Админ-панель демонстрационная. Нужна серверная авторизация.");
  }

  renderAll();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function saveProgram(id) {
  if (savedIds.includes(id)) {
    savedIds = savedIds.filter(item => item !== id);
    toast("Программа удалена из избранного.");
  } else {
    savedIds.push(id);
    toast("Программа сохранена!");
  }

  save(STORAGE.saved, savedIds);
  renderAll();
}

function programCard(program) {
  const saved = savedIds.includes(program.id);
  const days = daysLeft(program.deadline);
  const demo = program.status === "demo";

  return `
    <article class="program-card">
      <div class="card-top">
        <span class="category-tag">
          ${escapeHTML(categoryName(program.category))}
        </span>
        <span class="status-tag">
          ${demo ? "Пример" : "Добавлена"}
        </span>
      </div>

      <h3>${escapeHTML(program.title)}</h3>
      <p class="organizer">
        Организатор: ${escapeHTML(program.organizer)}
      </p>
      <p class="description">${escapeHTML(program.description)}</p>

      <div class="card-meta">
        <div>◷ Дедлайн: ${escapeHTML(formatDate(program.deadline))}</div>
        <div>⌘ Формат: ${escapeHTML(program.format || "Не указан")}</div>
        <div>♙ Классы: ${escapeHTML(program.grades || "Не указаны")}</div>
        <div>${escapeHTML(deadlineLabel(program.deadline))}</div>
      </div>

      <div class="card-actions">
        <button class="btn btn-primary"
          onclick="openExternal('${escapeHTML(program.url)}')">
          Официальный сайт ↗
        </button>
        <button class="save-btn ${saved ? "saved" : ""}"
          onclick="saveProgram('${escapeHTML(program.id)}')"
          aria-label="${saved ? "Убрать из избранного" : "Сохранить"}">
          ${saved ? "♥ Сохранено" : "♡ Сохранить"}
        </button>
      </div>

      <div class="card-meta">
        Контакт: ${escapeHTML(program.contact || "Не указан")}
        ${program.lastChecked
          ? `<div>Проверено: ${escapeHTML(formatDate(program.lastChecked))}</div>`
          : `<div>Дата проверки не подтверждена</div>`}
      </div>
    </article>
  `;
}

function deadlineItem(program) {
  const date = program.deadline
    ? new Date(program.deadline + "T12:00:00")
    : null;

  const day = date ? date.getDate() : "—";
  const month = date
    ? date.toLocaleDateString("ru-RU", { month: "short" })
    : "Нет даты";

  return `
    <article class="deadline-item">
      <div class="deadline-date">
        <strong>${escapeHTML(day)}</strong>
        <span>${escapeHTML(month)}</span>
      </div>
      <div class="deadline-info">
        <h3>${escapeHTML(program.title)}</h3>
        <p>${escapeHTML(categoryName(program.category))} ·
          ${escapeHTML(program.organizer)}</p>
      </div>
      <div class="deadline-remaining">
        ${escapeHTML(deadlineLabel(program.deadline))}
      </div>
    </article>
  `;
}

function renderHome() {
  const all = getVisiblePrograms();
  const saved = getSavedPrograms();

  const upcoming = saved
    .filter(isActive)
    .filter(p => p.deadline)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 4);

  $("#stat-programs").textContent = all.length;
  $("#stat-deadlines").textContent = upcoming.length;
  $("#stat-completed").textContent = portfolio.length;
  $("#stat-saved").textContent = savedIds.length;

  $("#home-deadlines").innerHTML = upcoming.length
    ? upcoming.map(deadlineItem).join("")
    : `<div class="empty-state">
        <h3>Пока нет сохранённых дедлайнов</h3>
        <p>Сохрани интересную программу в каталоге, чтобы следить за её сроком.</p>
        <button class="btn btn-primary" onclick="showPage('catalog')">
          Открыть каталог
        </button>
      </div>`;

  const recommendations = all
    .filter(p => p.status !== "demo" && !savedIds.includes(p.id))
    .slice(0, 3);

  const display = recommendations.length
    ? recommendations
    : all.slice(0, 3);

  $("#home-programs").innerHTML = display.length
    ? display.map(programCard).join("")
    : `<div class="empty-state">Пока нет программ.</div>`;
}

function renderCatalog() {
  const query = ($("#search").value || "").trim().toLowerCase();
  const category = $("#category-filter").value;
  const format = $("#format-filter").value;
  const grade = $("#grade-filter").value;

  const filtered = getVisiblePrograms().filter(program => {
    const text = [
      program.title,
      program.organizer,
      program.description,
      program.category
    ].join(" ").toLowerCase();

    const matchesSearch = text.includes(query);
    const matchesCategory = !category || program.category === category;
    const matchesFormat = !format || program.format === format;
    const matchesGrade = !grade || program.grades === grade ||
      program.grades === "7-11";

    return matchesSearch && matchesCategory &&
      matchesFormat && matchesGrade;
  });

  $("#catalog-count").textContent = `${filtered.length} программ`;
  $("#catalog-programs").innerHTML = filtered.map(programCard).join("");
  $("#empty-catalog").classList.toggle("hidden", filtered.length > 0);
}

function renderDeadlines() {
  const deadlines = getSavedPrograms()
    .filter(p => p.deadline)
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  $("#all-deadlines").innerHTML = deadlines.length
    ? deadlines.map(deadlineItem).join("")
    : `<div class="empty-state">
        <h3>Список пока пуст</h3>
        <p>Добавляй программы в избранное, и их дедлайны появятся здесь.</p>
        <button class="btn btn-primary" onclick="showPage('catalog')">
          Найти программу
        </button>
      </div>`;
}

const COLLECTIONS = {
  month: [
    "Определить 2–3 интересующих направления",
    "Найти и сохранить 5 подходящих возможностей",
    "Проверить требования и сроки на официальных сайтах",
    "Подготовить резюме или краткое описание опыта",
    "Подать хотя бы одну подходящую заявку",
    "Записать результаты и следующие шаги"
  ],
  quarter: [
    "Выбрать тему исследования и сформулировать вопрос",
    "Найти 5–10 надёжных источников",
    "Подготовить обзор литературы",
    "Определить метод исследования",
    "Собрать данные с соблюдением этических правил",
    "Проанализировать результаты",
    "Оформить выводы и ограничения исследования",
    "Подготовить презентацию или постер",
    "Получить обратную связь",
    "Добавить работу в портфолио"
  ],
  competition: [
    "Выбрать предмет или направление конкурса",
    "Найти официальный регламент",
    "Составить план подготовки",
    "Изучить критерии оценки",
    "Выполнить пробное задание",
    "Получить обратную связь",
    "Подготовить финальную работу",
    "Проверить документы и отправить заявку"
  ]
};

const COLLECTION_NAMES = {
  month: "Месяц открытий",
  quarter: "Исследовательский путь",
  competition: "Конкурсный старт"
};

let currentCollection = "month";

function startCollection(id) {
  currentCollection = id;

  if (!collectionTasks[id]) {
    collectionTasks[id] = [];
    save(STORAGE.collections, collectionTasks);
  }

  renderCollections();
  toast("Маршрут открыт! Отмечай выполненные шаги.");
  $("#collection-progress").scrollIntoView({ behavior: "smooth" });
}

function renderCollections() {
  const tasks = COLLECTIONS[currentCollection];
  const done = collectionTasks[currentCollection] || [];
  const completedCount = done.length;
  const percent = Math.round(completedCount / tasks.length * 100);

  $("#collection-progress").innerHTML = `
    <div class="panel">
      <h3>${escapeHTML(COLLECTION_NAMES[currentCollection])}</h3>
      <p class="muted">${completedCount} из ${tasks.length} шагов · ${percent}%</p>
      <div style="height:8px;background:#edf1f8;border-radius:10px;overflow:hidden">
        <div style="height:100%;width:${percent}%;background:#20395f;border-radius:10px"></div>
      </div>
    </div>
    ${tasks.map((task, index) => `
      <div class="progress-item ${done.includes(index) ? "done" : ""}">
        <input type="checkbox" id="task-${index}"
          ${done.includes(index) ? "checked" : ""}
          onchange="toggleTask('${currentCollection}',${index},this.checked)">
        <label for="task-${index}">
          <strong>Шаг ${index + 1}.</strong> ${escapeHTML(task)}
        </label>
      </div>
    `).join("")}
  `;
}

function toggleTask(collection, index, checked) {
  const done = collectionTasks[collection] || [];

  collectionTasks[collection] = checked
    ? [...new Set([...done, index])]
    : done.filter(i => i !== index);

  save(STORAGE.collections, collectionTasks);
  renderCollections();
}

function renderPortfolio() {
  $("#portfolio-list").innerHTML = portfolio.length
    ? portfolio.map(item => `
      <article class="program-card">
        <span class="category-tag">${escapeHTML(item.type)}</span>
        <h3>${escapeHTML(item.title)}</h3>
        <p class="muted">${escapeHTML(item.date || "Дата не указана")}</p>
        <p class="description">${escapeHTML(item.description || "")}</p>
        ${item.url && validURL(item.url)
          ? `<button class="btn btn-primary"
              onclick="openExternal('${escapeHTML(item.url)}')">
              Открыть подтверждение ↗
            </button>`
          : ""}
        <button class="save-btn" style="margin-top:10px"
          onclick="deletePortfolio('${escapeHTML(item.id)}')">
          Удалить
        </button>
      </article>
    `).join("")
    : `<div class="empty-state">
        <h3>Твоё портфолио начинается здесь</h3>
        <p>Добавь первый проект, сертификат или достижение.</p>
      </div>`;
}

function deletePortfolio(id) {
  portfolio = portfolio.filter(item => item.id !== id);
  save(STORAGE.portfolio, portfolio);
  renderAll();
  toast("Запись удалена.");
}

function renderProfile() {
  const form = $("#profile-form");

  Object.entries(profile).forEach(([key, value]) => {
    const field = form.elements.namedItem(key);
    if (field) field.value = value || "";
  });
}

function renderAdmin() {
  $("#admin-programs").innerHTML = programs.length
    ? programs.map(program => `
      <article class="deadline-item">
        <div class="deadline-info">
          <h3>${escapeHTML(program.title)}</h3>
          <p>${escapeHTML(program.organizer)} ·
            ${escapeHTML(categoryName(program.category))}</p>
          <p>${escapeHTML(program.url || "")}</p>
        </div>
        <div>
          <span class="status-tag">
            ${program.status === "demo" ? "Демо" : "Добавлена"}
          </span>
          <button class="save-btn" style="display:block;margin-top:8px"
            onclick="deleteProgram('${escapeHTML(program.id)}')">
            Удалить
          </button>
        </div>
      </article>
    `).join("")
    : `<div class="empty-state">Программ пока нет.</div>`;
}

function deleteProgram(id) {
  programs = programs.filter(p => p.id !== id);
  savedIds = savedIds.filter(savedId => savedId !== id);

  persistPrograms();
  save(STORAGE.saved, savedIds);
  renderAll();
  toast("Программа удалена.");
}

function renderAll() {
  renderHome();
  renderCatalog();
  renderDeadlines();
  renderCollections();
  renderPortfolio();
  renderProfile();
  renderAdmin();
}

function init() {
  $("#today").textContent = new Date().toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  ["search", "category-filter", "format-filter", "grade-filter"]
    .forEach(id => {
      const element = $("#" + id);
      element.addEventListener("input", renderCatalog);
      element.addEventListener("change", renderCatalog);
    });

  $("#profile-form").addEventListener("submit", event => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    profile = {
      name: String(form.get("name") || "").trim(),
      grade: String(form.get("grade") || ""),
      interest: String(form.get("interest") || ""),
      goal: String(form.get("goal") || "").trim(),
      skills: String(form.get("skills") || "").trim()
    };

    save(STORAGE.profile, profile);
    toast("Профиль сохранён на этом устройстве.");
  });

  $("#portfolio-form").addEventListener("submit", event => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const url = String(form.get("url") || "").trim();

    if (url && !validURL(url)) {
      toast("Ссылка должна начинаться с http:// или https://");
      return;
    }

    portfolio.unshift({
      id: makeId(),
      title: String(form.get("title") || "").trim(),
      type: String(form.get("type") || ""),
      date: String(form.get("date") || ""),
      url,
      description: String(form.get("description") || "").trim()
    });

    save(STORAGE.portfolio, portfolio);
    event.currentTarget.reset();
    renderAll();
    toast("Достижение добавлено в портфолио.");
  });

  $("#program-form").addEventListener("submit", event => {
    event.preventDefault();

    if (!isStaff()) {
      toast("Добавлять программы могут только авторизованные сотрудники.");
      return;
    }

    const form = new FormData(event.currentTarget);
    const url = String(form.get("url") || "").trim();

    if (!validURL(url)) {
      toast("Введи корректный официальный URL.");
      return;
    }

    programs.unshift({
      id: makeId(),
      title: String(form.get("title") || "").trim(),
      organizer: String(form.get("organizer") || "").trim(),
      category: String(form.get("category") || ""),
      format: String(form.get("format") || ""),
      deadline: String(form.get("deadline") || ""),
      grades: String(form.get("grades") || "7-11"),
      url,
      contact: String(form.get("contact") || "").trim(),
      description: String(form.get("description") || "").trim(),
      status: "pending",
      lastChecked: ""
    });

    persistPrograms();
    event.currentTarget.reset();
    renderAll();
    toast("Программа добавлена.");
  });

  renderAll();
}

document.addEventListener("DOMContentLoaded", init);
