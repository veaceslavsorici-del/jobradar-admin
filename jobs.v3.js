// Мини-приложение JobRadar (F88, docs/MINIAPP_SPEC.md в хранилище бота; макеты docs/miniapp/1_search.png, 2_vacancy.png, 3_replies.png).
// Вкладки: «🔎 Вакансии» (GET ?jobs=1, «📍 Рядом со мной» — &near), «🗺 Карта» (GET ?map=1, Leaflet + OpenStreetMap), «📨 Отклики» и «👤 Я»
// (POST ?me=1 с подписью Telegram — только свои данные; v1024 бота: «Я» — анкета и радар формой, POST ?prof=1, и «🎯 Подходят мне» — POST ?mine=1). Вакансия — своя страница (GET ?job=<id>, без контактов: телефон и почта компании —
// в боте после номера человека, решение 11.11); «🔥 Откликнуться» ведёт в бот (v<id>_m). Вывод — только textContent, на устройстве ничего не
// хранится. Возможности Telegram — по версии приложения (isVersionAtLeast): весь экран, «На главный экран», место и «Поделиться» — 8.0,
// кнопка «Назад» и отдача — 6.1, без смахивания вниз — 7.7. Вне Telegram (браузер) — то же без них, «Отклики» и «Я» — только в Telegram.
const API = "https://grgsfcutzcyflnqogkbj.supabase.co/functions/v1/bright-worker";
const BOT = "https://t.me/Work_Radar_MD_Bot";
const SITE = "https://jobradar.md";
const TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TEXT = {
  ru: { title: "📡 Работа в Молдове", count: "Открытых вакансий: {n}", q: "🔎 Профессия или компания", all: "📍 Все города", allSpheres: "🗂 Все сферы", near: "📍 Рядом со мной", min: "💰 От 12 000", part: "⏱ Подработка", noexp: "🎓 Без опыта", more: "➕ Ещё", empty: "Ничего не нашлось — уберите фильтр или напишите иначе.", fail: "⚠️ Не удалось загрузить. Попробуйте ещё раз.", home: "📲 Добавить на главный экран", nearNo: "📍 Место не получено — разрешите его Telegram и нажмите ещё раз.", km: "{km} км", map: "На карте ›", similar: "🔎 Похожие вакансии", apply: "🔥 Откликнуться", share: "📤 Поделиться", gone: "Вакансия уже закрыта.", back: "◀️ Назад", tabJobs: "Вакансии", tabMap: "Карта", tabApps: "Отклики", tabMe: "Я", mapCount: "На карте: {n} вакансий", open: "Открыть ›", appsTitle: "📨 Мои отклики", appsSub: "Видно, кто открыл и кто ответил", appsEmpty: "Откликов пока нет — выберите вакансию и нажмите «🔥 Откликнуться».", appsFoot: "📡 Новые подходящие вакансии бот пришлёт сам", favsHead: "⭐ Избранное", closed: "🔒 закрыта", meTitle: "👤 Я", meEmpty: "Анкеты пока нет — заполните её в боте за минуту.", profileHead: "👤 Анкета", newNote: "📝 Анкета за минуту: имя, город и профессия — и радар сам пришлёт подходящие вакансии.", create: "✅ Готово", created: "✅ Анкета готова, радар включён.", radarHead: "📡 Радар", match: "🎯 Подходят вам сейчас: {n} ›", mine: "🎯 Подходят мне", mineCount: "🎯 Подходят вам: {n}", sector: "🏘 Сектор", type: "💼 Тип работы", extra: "➕ Ещё профессии", place: "✏️ Или напишите своё место:", save: "✅ Сохранить", join: "📣 Вступить в группу", joined: "✅ Я вступил", pickPdf: "📎 Выбрать файл PDF", onlyTelegram: "Откройте приложение в Telegram — кнопка «📡 JobRadar» в боте.", botSay: "✍️ Напишите ответ…" },
  ro: { title: "📡 Lucru în Moldova", count: "Posturi deschise: {n}", q: "🔎 Profesie sau companie", all: "📍 Toate orașele", allSpheres: "🗂 Toate domeniile", near: "📍 Lângă mine", min: "💰 De la 12 000", part: "⏱ Part-time", noexp: "🎓 Fără experiență", more: "➕ Mai mult", empty: "Nu s-a găsit nimic — scoateți filtrul sau scrieți altfel.", fail: "⚠️ Nu s-a încărcat. Încercați din nou.", home: "📲 Adaugă pe ecranul principal", nearNo: "📍 Locul nu a fost primit — permiteți-l în Telegram și apăsați din nou.", km: "{km} km", map: "Pe hartă ›", similar: "🔎 Posturi similare", apply: "🔥 Aplică", share: "📤 Distribuie", gone: "Postul este deja închis.", back: "◀️ Înapoi", tabJobs: "Posturi", tabMap: "Hartă", tabApps: "Aplicări", tabMe: "Eu", mapCount: "Pe hartă: {n} posturi", open: "Deschide ›", appsTitle: "📨 Aplicările mele", appsSub: "Se vede cine a deschis și cine a răspuns", appsEmpty: "Încă nu ați aplicat — alegeți un post și apăsați «🔥 Aplică».", appsFoot: "📡 Posturile potrivite noi vi le trimite botul", favsHead: "⭐ Favorite", closed: "🔒 închis", meTitle: "👤 Eu", meEmpty: "Încă nu aveți profil — completați-l în bot într-un minut.", profileHead: "👤 Profil", newNote: "📝 Profilul într-un minut: nume, oraș și profesie — iar radarul vă trimite singur posturile potrivite.", create: "✅ Gata", created: "✅ Profilul este gata, radarul este pornit.", radarHead: "📡 Radar", match: "🎯 Vi se potrivesc acum: {n} ›", mine: "🎯 Potrivite pentru mine", mineCount: "🎯 Vi se potrivesc: {n}", sector: "🏘 Sector", type: "💼 Tip de muncă", extra: "➕ Alte profesii", place: "✏️ Sau scrieți localitatea:", save: "✅ Salvează", join: "📣 Intrați în grup", joined: "✅ Am intrat", pickPdf: "📎 Alegeți fișierul PDF", onlyTelegram: "Deschideți aplicația în Telegram — butonul «📡 JobRadar» din bot.", botSay: "✍️ Scrieți răspunsul…" },
  en: { title: "📡 Jobs in Moldova", count: "Open jobs: {n}", q: "🔎 Profession or company", all: "📍 All cities", allSpheres: "🗂 All fields", near: "📍 Near me", min: "💰 From 12 000", part: "⏱ Part-time", noexp: "🎓 No experience", more: "➕ More", empty: "Nothing found — remove a filter or try other words.", fail: "⚠️ Could not load. Please try again.", home: "📲 Add to home screen", nearNo: "📍 No location — allow it in Telegram and tap again.", km: "{km} km", map: "On the map ›", similar: "🔎 Similar jobs", apply: "🔥 Apply", share: "📤 Share", gone: "This job is already closed.", back: "◀️ Back", tabJobs: "Jobs", tabMap: "Map", tabApps: "Applied", tabMe: "Me", mapCount: "On the map: {n} jobs", open: "Open ›", appsTitle: "📨 My applications", appsSub: "See who opened and who replied", appsEmpty: "No applications yet — pick a job and tap «🔥 Apply».", appsFoot: "📡 The bot sends new matching jobs by itself", favsHead: "⭐ Favorites", closed: "🔒 closed", meTitle: "👤 Me", meEmpty: "No profile yet — fill it in the bot in a minute.", profileHead: "👤 Profile", newNote: "📝 A one-minute profile: name, city and profession — and the radar sends matching jobs by itself.", create: "✅ Done", created: "✅ Profile ready, the radar is on.", radarHead: "📡 Radar", match: "🎯 Matching you now: {n} ›", mine: "🎯 For me", mineCount: "🎯 Matching you: {n}", sector: "🏘 Sector", type: "💼 Job type", extra: "➕ More professions", place: "✏️ Or type your place:", save: "✅ Save", join: "📣 Join the group", joined: "✅ I joined", pickPdf: "📎 Choose a PDF file", onlyTelegram: "Open the app in Telegram — the «📡 JobRadar» button in the bot.", botSay: "✍️ Type your answer…" },
};
// Знакомство при первом входе — экраны-истории, как у Spru (владелец 01.12, снимки @spru): полоски сверху, заголовок, картинка, кнопка.
// Только правда о боте; {n} — открытых вакансий сейчас (из первого списка).
const INTRO = {
  ru: { next: "Далее", start: "🚀 Начать", slides: [
    ["📡", "Вакансии со всей Молдовы", "Сайты, каналы Telegram и работодатели — в одном месте. Открыто сейчас: {n}."],
    ["🎯", "Радар подберёт за вас", "Заполните анкету — новые подходящие вакансии бот пришлёт сам."],
    ["🔥", "Отклик в одно нажатие", "Компания получит вашу анкету, а вы увидите, когда её открыли и ответили."],
    ["👤", "Всё под рукой", "Анкета, радар, отклики и настройки — во вкладке «Я»."],
  ] },
  ro: { next: "Mai departe", start: "🚀 Începe", slides: [
    ["📡", "Posturi din toată Moldova", "Site-uri, canale Telegram și angajatori — într-un singur loc. Deschise acum: {n}."],
    ["🎯", "Radarul caută pentru dvs.", "Completați profilul — botul vă trimite singur posturile potrivite noi."],
    ["🔥", "Aplicare dintr-o atingere", "Compania primește profilul dvs., iar dvs. vedeți când l-a deschis și a răspuns."],
    ["👤", "Totul la îndemână", "Profilul, radarul, aplicările și setările — în fila „Eu”."],
  ] },
  en: { next: "Next", start: "🚀 Start", slides: [
    ["📡", "Jobs from all of Moldova", "Job sites, Telegram channels and employers — in one place. Open now: {n}."],
    ["🎯", "The radar searches for you", "Fill in your profile — the bot sends new matching jobs by itself."],
    ["🔥", "Apply in one tap", "The company gets your profile, and you see when it was opened and answered."],
    ["👤", "Everything at hand", "Profile, radar, applications and settings — in the “Me” tab."],
  ] },
};

const app = window.Telegram?.WebApp;
const has = (version) => Boolean(app?.initData) && app.isVersionAtLeast(version); // только внутри Telegram
const asked = new URLSearchParams(location.search); // ?lang= и ?tab= — после смены языка в «⚙️ Опции» (страница открывается заново)
const code = String(asked.get("lang") ?? app?.initDataUnsafe?.user?.language_code ?? navigator.language ?? "ru").slice(0, 2);
const lang = code === "ro" || code === "mo" ? "ro" : code === "en" ? "en" : "ru";
const text = TEXT[lang];
const el = (id) => document.getElementById(id);
// v1029 бота: у человека с анкетой первым открывается «🎯 Подходят мне» (как «🔎 Вакансии» в боте, решение 04.11, B57); анкеты нет или
// подходящих 0 — общий список (auto: только при первом открытии, дальше — выбор человека).
// v1036 бота: фильтры — как «🔎 Фильтр» бота (f: salary20, noexp, official, training, weekend), сортировка «💰 Зарплата» (sort: hi / lo),
// место — как «📍 Город» бота (city: город, «remote», «abroad» со страной country, район Кишинёва «s_<код>»), профессия в сфере (prof).
const state = { city: "", country: "", f: [], sort: "", q: "", page: 0, near: null, mine: Boolean(window.Telegram?.WebApp?.initData), auto: true, sphere: "", prof: "", co: "", coName: "", widen: "" };
let feed = { filters: [], sorts: [], labels: {} }; // подписи и числа последнего ответа ?jobs — для кнопок фильтров
const opened = []; // открытые вакансии по порядку: «Назад» из похожей — к прежней
let tab = "list"; // вкладка, к которой возвращает «Назад» со страницы вакансии
let timer = null;
let widenAsked = ""; // последняя нажатая кнопка расширения — повтор после «✅ Я вступил»
let listIds = []; // вакансии списка по порядку — для «➡️ Следующая» (v1037 бота)
let me = null; // ответ ?me — один раз на открытие (вкладка «Отклики»)
let form = null; // ответ ?prof — анкета и радар (вкладка «Я»), после каждой правки — новый
let opts = null; // бот v1035: «⚙️ Опции» и «❓ Помощь» (?opts) — с формой «Я»
let creating = false; // v1028 бота: анкеты нет — поля копятся здесь и уходят одним «✅ Готово» (create)
let map = null;
// Подпись Telegram — только с первым запросом списка: бот проверяет её и один раз в сутки считает человека (v1010 бота).
let signed = app?.initData ?? "";

document.documentElement.lang = lang;
for (const [id, key] of [["title", "title"], ["more", "more"], ["apply", "apply"], ["back", "back"], ["appsTitle", "appsTitle"],
  ["appsSub", "appsSub"], ["appsFoot", "appsFoot"], ["favsHead", "favsHead"], ["meTitle", "meTitle"], ["profileHead", "profileHead"], ["newNote", "newNote"], ["createBtn", "create"], ["radarHead", "radarHead"], ["editSave", "save"],
  ["tabJobs", "tabJobs"], ["tabMap", "tabMap"], ["tabApps", "tabApps"], ["tabMe", "tabMe"]]) el(id).textContent = text[key];
el("q").placeholder = text.q;
el("share").textContent = "📤"; // v1030: значком, как ⭐, — «🔥 Откликнуться» остаётся широкой; подпись — для чтения с экрана
el("share").setAttribute("aria-label", text.share);
el("fav").setAttribute("aria-label", text.favsHead);
app?.ready();
app?.expand();
// Вид «как geek.md» — всегда тёмный (владелец 02.12): шапка, фон и нижняя полоса Telegram — того же цвета, что страница.
if (has("6.1")) { app.setHeaderColor("#1b1c23"); app.setBackgroundColor("#1b1c23"); }
if (has("7.10")) app.setBottomBarColor("#1b1c23");
if (has("8.0")) app.requestFullscreen();
if (has("7.7")) app.disableVerticalSwipes();

const tap = () => { if (has("6.1")) app.HapticFeedback.impactOccurred("light"); };
// Ссылка на бота с меткой (/start …): Telegram пришлёт её боту, бот покажет нужный экран. Без метки в уже открытом чате бот ничего не получает —
// так «📡 Мой радар» и «✏️ Изменить в боте» не открывались (владелец 01.12). После ссылки приложение закрывается: экран бота — в чате под ним.
const goLink = (link) => { if (app?.initData) { app.openTelegramLink(link); app.close(); } else location.href = link; };

function chip(label, on, click) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.classList.toggle("on", on);
  button.addEventListener("click", () => { tap(); click(); });
  return button;
}

function tag(label, className) {
  const span = document.createElement("span");
  span.className = className;
  span.textContent = label;
  return span;
}

// ── Вкладки ──
const HINT_KEYS = { list: "find", job: "apply", apps: "myapps", me: "me" };

function show(view) {
  const page = view === "job" || view === "edit"; // своя страница: без вкладок, с «Назад»
  for (const name of ["list", "map", "apps", "me", "job", "edit"]) el(`${name}View`).hidden = name !== view;
  el("tabs").hidden = page;
  for (const name of ["list", "map", "apps", "me"]) el(`tab-${name}`).classList.toggle("on", name === view);
  if (has("6.1")) {
    if (page) app.BackButton.show();
    else app.BackButton.hide();
  }
  el("back").hidden = view !== "job" || has("6.1"); // в Telegram — его кнопка «Назад» вверху
  // «❓» — картинка-подсказка этого экрана (бот v1051, та же, что «❓» в боте); у работодателя во вкладке «Я» — свои «❓» на экранах бота.
  const hint = HINT_KEYS[view];
  el("hint").hidden = !hint || !app?.initData || (view === "me" && opts?.role === "employer");
  el("hint").onclick = () => { tap(); seekerPress(`gd:${hint}`, view); };
  animate(el(`${view}View`), page ? "push" : "enter");
  if (!page) animate(el(`tab-${view}`), "pop");
  window.scrollTo(0, 0);
}

// Анимация (владелец 01.12: «мы говорили, что бот будет мини-приложением с анимацией»): класс снимается и ставится снова — движение
// повторяется при каждом показе. Всё движение — в jobs.v2.css; при «уменьшить движение» в телефоне оно выключено там же.
function animate(node, name) {
  node.classList.remove(name);
  void node.offsetWidth;
  node.classList.add(name);
}

// Число «набегает» от нуля (как счётчик), ~0,6 с.
function countUp(node, total, template) {
  const start = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - start) / 600);
    node.textContent = template.replace("{n}", String(Math.round(total * (1 - (1 - k) ** 3))));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Мерцающие заготовки карточек, пока список грузится.
function skeleton() {
  return Array.from({ length: 4 }, () => tag("", "card ghost"));
}

function openTab(name) {
  tap();
  tab = name;
  opened.length = 0;
  show(name);
  if (name === "map") drawMap();
  if (name === "apps") loadMe();
  if (name === "me") loadForm();
}

// ── «🔎 Вакансии» ──
function drawChips() {
  el("chips").replaceChildren(
    ...(app?.initData ? [chip(text.mine, state.mine, toggleMine)] : []), // v1024: подбор по анкете — только в Telegram (подпись)
    chip(text.near, state.near !== null, toggleNear),
    ...feed.filters.map((x) => chip(`${x.label} (${x.count})`, state.f.includes(x.code), () => toggleFilter(x.code))),
    ...feed.sorts.map((x) => chip(x.label, state.sort === x.code, () => pickSort(x.code))),
    // v1039 бота: «🏢 Компании» — выбранная компания видна на кнопке, повторное нажатие снимает.
    ...(feed.labels.companies ? [chip(state.co ? `🏢 ${state.coName}` : feed.labels.companies, state.co !== "", () => (state.co ? pickCompany("", "") : openCompanies("")))] : []),
  );
}

async function openCompanies(q) {
  let data;
  try {
    const response = await fetch(`${API}?companies=1&lang=${lang}&q=${encodeURIComponent(q)}`);
    if (!response.ok) throw new Error(String(response.status));
    data = await response.json();
  } catch {
    return sheet(text.fail);
  }
  editPage(data.title, "list");
  el("editInput").type = "search";
  el("editInput").value = q;
  el("editInput").placeholder = data.search;
  el("editInput").hidden = false;
  el("editSave").textContent = data.search;
  el("editSave").hidden = false;
  el("editSave").onclick = () => { tap(); openCompanies(el("editInput").value.trim()); };
  el("editOptions").replaceChildren(...data.items.map((c) => option(c.label, c.key === state.co, () => pickCompany(c.key, c.label.replace(/^🏢 /, "").replace(/ \(\d+\).*$/, "")))));
}

function pickCompany(key, name) {
  state.co = key;
  state.coName = name;
  state.mine = false;
  show("list");
  reload();
}

// v1039 бота: кнопка расширения под «🎯 Подходят мне», как в боте («🚗 И Кишинёв (+N)»): запись в анкету и радар, затем список заново.
function drawWiden(data) {
  const widen = state.mine ? (data.widen ?? [])[0] : undefined;
  el("widen").hidden = !widen;
  if (!widen) return;
  el("widen").textContent = widen.label;
  el("widen").onclick = () => { tap(); state.widen = widen.kind; reload(); };
}

// Места — как «📍 Город» бота: «Все города», «🏠 Удалённо (N)», «🌍 Работа за границей (N)», города; Кишинёв — районы, заграница — страны.
function drawCities(data) {
  const L = data.labels ?? {};
  const inChisinau = state.city === "chisinau" || state.city.startsWith("s_");
  el("cities").replaceChildren(
    chip(L.all ?? text.all, state.city === "", () => pickCity("")),
    ...(data.remote ? [chip(`${L.remote} (${data.remote})`, state.city === "remote", () => pickCity("remote"))] : []),
    ...(data.abroad ? [chip(`${L.abroad} (${data.abroad})`, state.city === "abroad", () => pickCity("abroad"))] : []),
    ...(data.cities ?? []).map((c) => chip(`${c.label} (${c.count})`, state.city === c.code || (c.code === "chisinau" && inChisinau), () => pickCity(c.code))),
  );
  el("cities").hidden = state.near !== null || state.mine;
  const places = state.city === "abroad"
    ? (data.countries ?? []).map((c) => chip(`${c.label} (${c.count})`, state.country === c.code, () => pickCountry(c.code)))
    : inChisinau && (data.sectors ?? []).length > 0
    ? [chip(L.wholeChisinau, state.city === "chisinau", () => pickCity("chisinau")), ...data.sectors.map((s) => chip(`📍 ${s.label} (${s.count})`, state.city === `s_${s.code}`, () => pickCity(`s_${s.code}`)))]
    : [];
  el("places").replaceChildren(...places);
  el("places").hidden = places.length === 0 || state.near !== null || state.mine;
}

function toggleFilter(code) {
  state.f = state.f.includes(code) ? state.f.filter((x) => x !== code) : [...state.f, code];
  state.mine = false;
  reload();
}

function pickSort(code) {
  state.sort = state.sort === code ? "" : code;
  state.mine = false;
  reload();
}

function pickCountry(code) {
  state.country = state.country === code ? "" : code;
  reload();
}

// Профессии сферы — как «🔎 Выбрать профессию» бота (если в сфере их 2 и больше).
function drawProfs(profs) {
  el("profs").replaceChildren(...profs.map((p) => chip(`${p.label} (${p.count})`, state.prof === p.code, () => pickProf(p.code))));
  el("profs").hidden = profs.length < 2 || state.mine;
}

function pickProf(code) {
  state.prof = state.prof === code ? "" : code;
  reload();
}

// v1031 бота: сферы кнопками с числом (как «🔎 Вакансии» в боте); выбор сужает список и числа городов.
function drawSpheres(spheres) {
  el("spheres").replaceChildren(
    chip(text.allSpheres, state.sphere === "", () => pickSphere("")),
    ...spheres.map((s) => chip(`${s.label} (${s.count})`, state.sphere === s.code, () => pickSphere(s.code))),
  );
  el("spheres").hidden = spheres.length === 0 || state.mine;
}

function pickSphere(sphere) {
  state.sphere = sphere;
  state.prof = "";
  state.mine = false;
  reload();
}

function card(job, i) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "card rise";
  button.style.animationDelay = `${Math.min(i, 12) * 40}ms`;
  const title = document.createElement("b");
  title.textContent = `${job.sphere} ${job.title}`;
  const salary = document.createElement("div");
  salary.className = "salary";
  salary.textContent = `💰 ${job.salary}`;
  const meta = document.createElement("div");
  meta.className = "meta";
  const km = job.km != null ? text.km.replace("{km}", String(job.km)) : "";
  meta.textContent = [job.company && `🏢 ${job.company}`, `📍 ${job.city}${km ? ` · ${km}` : ""}`, job.type].filter(Boolean).join(" · ");
  button.append(title, salary, meta);
  button.addEventListener("click", () => { tap(); openJob(job.id); });
  return button;
}

// v1024 «🎯 Подходят мне»: подбор бота по анкете (POST ?mine с подписью), страницами; фильтры и города к нему не относятся.
async function fetchList() {
  if (state.mine) {
    const widen = state.widen;
    const recheck = state.recheck === true;
    widenAsked = widen;
    state.widen = "";
    state.recheck = false;
    return fetch(`${API}?mine=1`, { method: "POST", body: JSON.stringify({ initData: app.initData, lang, page: state.page, ...(widen ? { widen } : {}), ...(recheck ? { recheck: true } : {}) }) });
  }
  const params = new URLSearchParams({ jobs: "1", lang, page: String(state.page) });
  if (state.city && !state.near) params.set("city", state.city);
  if (state.city === "abroad" && state.country) params.set("country", state.country);
  if (state.near) params.set("near", `${state.near.lat},${state.near.lng}`);
  if (state.f.length > 0) params.set("f", state.f.join(","));
  if (state.sort) params.set("sort", state.sort);
  if (state.q) params.set("q", state.q);
  if (state.sphere) params.set("sphere", state.sphere);
  if (state.prof) params.set("prof", state.prof);
  if (state.co) params.set("co", state.co);
  if (signed) params.set("tg", signed);
  signed = "";
  return fetch(`${API}?${params}`);
}

async function load(append) {
  el("more").disabled = true;
  if (!append) el("list").replaceChildren(...skeleton());
  try {
    const response = await fetchList();
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    if (data.group) { // расширение поиска — за барьером группы (как любое нажатие в боте)
      const kind = widenAsked;
      return groupSheet(data, () => { closeSheet(); state.widen = kind; state.recheck = true; reload(); });
    }
    const auto = state.auto;
    state.auto = false;
    if (state.mine && (data.ready === false || (auto && data.total === 0))) {
      state.mine = false;
      return reload();
    }
    if (!append) el("list").replaceChildren();
    el("list").append(...data.items.map(card));
    listIds = append ? [...listIds, ...data.items.map((i) => i.id)] : data.items.map((i) => i.id);
    if (!append) countUp(el("count"), data.total, state.mine ? text.mineCount : text.count);
    if (!append) intro(state.mine ? null : data.total); // в «🎯 Подходят мне» число — не всех вакансий: без него
    splashOff();
    el("empty").textContent = text.empty;
    el("empty").hidden = data.total > 0;
    el("more").hidden = !data.more;
    if (!append && !state.mine) {
      feed = { filters: data.filters ?? [], sorts: data.sorts ?? [], labels: data.labels ?? {} };
      drawChips();
      drawCities(data);
      drawProfs(data.professions ?? []);
    }
    if (!append) drawSpheres(data.spheres ?? []);
    if (!append) drawWiden(data);
    if (data.saved) sheet(data.saved);
  } catch {
    el("list").replaceChildren();
    el("empty").textContent = text.fail;
    el("empty").hidden = false;
    splashOff();
  } finally {
    el("more").disabled = false;
  }
}

// Заставка с радаром — до первого списка, не меньше 0,7 с (иначе мелькает).
const splashFrom = performance.now();
function splashOff() {
  setTimeout(() => el("splash").classList.add("gone"), Math.max(0, 700 - (performance.now() - splashFrom)));
}

function reload() {
  state.page = 0;
  remember();
  drawChips();
  load(false);
}

// Telegram 6.9+ (CloudStorage — хранилище Telegram самого человека, не наша база): город, сфера и фильтры «Вакансий» помнятся между
// открытиями — как «📍 Город» в «🔎 Вакансии» бота. Место «Рядом со мной» и поиск словами не храним.
const KEPT = ["city", "sphere", "f", "sort"];
const keeps = () => Boolean(app?.initData) && has("6.9");

function remember() {
  if (keeps()) app.CloudStorage.setItem("filters", JSON.stringify(Object.fromEntries(KEPT.map((name) => [name, state[name]]))));
}

function recall(done) {
  if (!keeps()) return done();
  app.CloudStorage.getItem("filters", (error, value) => {
    const saved = !error && value ? JSON.parse(value) : {};
    for (const name of KEPT) if (Array.isArray(state[name]) ? Array.isArray(saved[name]) : typeof saved[name] === typeof state[name]) state[name] = saved[name];
    done();
  });
}

function toggleMine() {
  state.mine = !state.mine;
  reload();
}

function pickCity(city) {
  state.city = city;
  state.country = "";
  state.mine = false;
  reload();
}

// «📍 Рядом со мной»: место — только по нажатию и только на этот запрос (на устройстве и у бота не хранится).
function toggleNear() {
  state.mine = false;
  if (state.near) {
    state.near = null;
    reload();
    return;
  }
  el("chips").firstChild.classList.add("seek");
  const got = (point) => {
    el("chips").firstChild.classList.remove("seek");
    if (!point) {
      el("empty").textContent = text.nearNo;
      el("empty").hidden = false;
      return;
    }
    state.near = { lat: point.latitude.toFixed(4), lng: point.longitude.toFixed(4) };
    reload();
  };
  if (has("8.0")) {
    app.LocationManager.init(() => {
      if (!app.LocationManager.isLocationAvailable) return got(null);
      app.LocationManager.getLocation((data) => got(data));
    });
  } else if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition((position) => got(position.coords), () => got(null), { timeout: 10000 });
  } else {
    got(null);
  }
}

// ── «🗺 Карта»: библиотека и точки — при первом открытии вкладки ──
function addScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

async function drawMap() {
  if (map) {
    map.invalidateSize();
    return;
  }
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "vendor/leaflet-1.9.4/leaflet.css";
  document.head.append(css);
  try {
    const [, response] = await Promise.all([addScript("vendor/leaflet-1.9.4/leaflet.js"), fetch(`${API}?map=1&lang=${lang}`)]);
    if (!response.ok) throw new Error(String(response.status));
    const { points } = await response.json();
    map = window.L.map("map", { preferCanvas: true, zoomControl: false }).setView([47.0, 28.85], 8);
    map.attributionControl.setPrefix(false); // в углу — только обязательная подпись OpenStreetMap
    // OpenStreetMap: подпись обязательна, источник страницы — для их правил (у самой страницы ссылки без источника).
    window.L.tileLayer(TILES, { maxZoom: 18, attribution: "© OpenStreetMap", referrerPolicy: "strict-origin-when-cross-origin" }).addTo(map);
    for (const [id, lat, lng, title, salary, sphere] of points) {
      const popup = document.createElement("div");
      popup.className = "pop";
      const head = document.createElement("b");
      head.textContent = `${sphere} ${title}`;
      const sum = document.createElement("div");
      sum.textContent = `💰 ${salary}`;
      const go = document.createElement("button");
      go.type = "button";
      go.className = "link";
      go.textContent = text.open;
      go.addEventListener("click", () => { tap(); openJob(id); });
      popup.append(head, sum, go);
      window.L.circleMarker([lat, lng], { radius: 7, color: "#ffffff", weight: 1.5, fillColor: "#1f9d55", fillOpacity: 0.9 }).bindPopup(popup).addTo(map);
    }
    el("mapCount").textContent = text.mapCount.replace("{n}", String(points.length));
  } catch {
    el("mapCount").textContent = text.fail;
  }
}

// ── «📨 Отклики»: только свои данные, по подписи Telegram ──
async function loadMe() {
  if (!app?.initData) {
    el("appsList").replaceChildren(tag(text.onlyTelegram, "muted"));
    return;
  }
  if (!me) {
    try {
      const response = await fetch(`${API}?me=1`, { method: "POST", body: JSON.stringify({ initData: app.initData, lang }) });
      if (!response.ok) throw new Error(String(response.status));
      me = await response.json();
    } catch {
      el("appsList").replaceChildren(tag(text.fail, "muted"));
      return;
    }
  }
  drawAsks(me.asks ?? []);
  drawApps(me.apps);
  drawRates(me);
  drawFavs(me.favs ?? []);
}

// Вопросы, которые бот прислал сам и на которые человек ещё не ответил (бот v1054: «Вы ещё ищете?», «Нашли работу?», «Что мешает?», оценка
// бота) — сверху вкладки, тем же текстом и кнопками, что в чате; нажатие — боту (seekerPress).
function drawAsks(asks) {
  el("asksList").replaceChildren(...asks.map((ask) => botCard({ text: ask.text, html: false, buttons: ask.buttons }, seekerButton)));
}

// v1038 бота: «🌟 Можно оценить работодателя» (звёзды — как «🌟 N» бота), «🗑 Очистить историю», «🌟 Топ работодателей».
function drawRates(data) {
  const L = data.labels ?? {};
  const rate = data.rate ?? [];
  el("rateHead").hidden = rate.length === 0;
  el("rateRows").hidden = rate.length === 0;
  el("rateHead").textContent = L.rate ?? "";
  el("rateRows").replaceChildren(...rate.map((r) => field(`🌟 ${r.company}`, r.stars ? "⭐".repeat(r.stars) : r.title, () => rateFlow(r.app))));
  const more = [
    ...(L.clear && data.apps.some((a) => a.site) ? [field(L.clear, "", clearApps)] : []),
    ...(L.top ? [field(L.top, "", showTop)] : []),
  ];
  el("appsMore").replaceChildren(...more);
  el("appsMore").hidden = more.length === 0;
}

async function postMe(body) {
  const response = await fetch(`${API}?me=1`, { method: "POST", body: JSON.stringify({ initData: app.initData, lang, ...body }) });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

async function rateFlow(appId, stars, recheck) {
  let answer;
  try {
    answer = await postMe({ act: "rate", app: appId, ...(stars ? { stars } : {}), ...(recheck ? { recheck: true } : {}) });
  } catch {
    return sheet(text.fail);
  }
  if (answer.group) return groupSheet(answer, () => rateFlow(appId, stars, true));
  if (answer.ask) {
    editPage(answer.ask, "apps");
    el("editOptions").replaceChildren(
      ...answer.stars.map((s) => option(s.label, false, () => rateFlow(appId, s.n))),
      option(answer.skip, false, () => show("apps")),
    );
    return;
  }
  show("apps");
  sheet(answer.done);
  me = null;
  loadMe();
}

async function clearApps(recheck) {
  try {
    const answer = await postMe({ act: "clear", ...(recheck === true ? { recheck: true } : {}) });
    if (answer.group) return groupSheet(answer, () => clearApps(true));
  } catch {
    return sheet(text.fail);
  }
  me = null;
  loadMe();
}

async function showTop() {
  let answer;
  try {
    answer = await postMe({ act: "top" });
  } catch {
    return sheet(text.fail);
  }
  // Кнопка компании — её открытые вакансии поиском по названию во вкладке «Вакансии» (в боте — «Вакансии: компания»).
  textPage(answer.text.split("\n")[0], answer.text.split("\n").slice(2).join("\n"), answer.items.map((item) => ({ label: item.label, click: () => {
    state.q = item.company.toLowerCase();
    el("q").value = item.company;
    state.mine = false;
    openTab("list");
    reload();
  } })), "apps");
}

// v1030 бота: ⭐ избранное — под откликами; закрытая — бледной, с «🔒».
function drawFavs(favs) {
  el("favsHead").hidden = favs.length === 0;
  el("favsList").replaceChildren(...favs.map((item) => {
    const box = document.createElement("button");
    box.type = "button";
    box.className = item.open ? "card app rise" : "card app closed";
    const body = document.createElement("div");
    const title = document.createElement("b");
    title.textContent = item.title;
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = [item.company && `🏢 ${item.company}`, !item.open && text.closed].filter(Boolean).join(" · ");
    body.append(title, meta);
    box.append(tag(item.sphere, "appicon"), body, trash(() => unfav(item)));
    if (item.open) box.addEventListener("click", () => { tap(); openJob(item.id); });
    return box;
  }));
}

// ⭐ на вакансии: состояние — с сервера (только в Telegram), нажатие — добавить/убрать (тот же список, что в боте).
async function postFav(body) {
  const response = await fetch(`${API}?fav=1`, { method: "POST", body: JSON.stringify({ initData: app.initData, lang, ...body }) });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

function drawFav(on) {
  el("fav").textContent = on ? "⭐" : "☆";
  el("fav").classList.toggle("on", on);
}

async function loadFav(job) {
  el("fav").hidden = !app?.initData;
  if (!app?.initData) return;
  drawFav(false);
  try {
    drawFav((await postFav({ id: job.id })).fav === true);
  } catch {
    // состояние неизвестно — пустая звезда, нажатие спросит сервер заново
  }
  el("fav").onclick = () => { tap(); toggleFav(job); };
}

async function toggleFav(job, recheck = false) {
  try {
    const answer = await postFav({ id: job.id, on: !el("fav").classList.contains("on"), ...(recheck ? { recheck: true } : {}) });
    if (answer.group) return groupSheet(answer, () => toggleFav(job, true));
    if (answer.need === "profile") return sheet(answer.text, { label: answer.button, click: () => { closeSheet(); openTab("me"); } });
    if (answer.error) return sheet(answer.error);
    closeSheet();
    drawFav(answer.fav === true);
    if (has("6.1")) app.HapticFeedback.impactOccurred(answer.fav ? "medium" : "light");
    me = null; // «📨 Отклики» перечитаются
  } catch {
    sheet(text.fail);
  }
}

// ── «👤 Я»: анкета и радар формой (v1024 бота). Каждое поле — своей страницей правки, запись — сразу, теми же проверками, что в боте. ──
async function prof(set, recheck, create) {
  const body = { initData: app.initData, lang, ...(set ? { set } : {}), ...(recheck ? { recheck: true } : {}), ...(create ? { create } : {}) };
  const response = await fetch(`${API}?prof=1`, { method: "POST", body: JSON.stringify(body) });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

function meNote(message) {
  el("meForm").hidden = true;
  el("meEmpty").textContent = message;
  el("meEmpty").hidden = false;
}

async function loadForm() {
  if (!app?.initData) return meNote(text.onlyTelegram);
  try {
    [form, opts] = await Promise.all([prof(), postOpts().catch(() => null)]);
  } catch {
    return meNote(text.fail);
  }
  if (opts && followLang(opts.lang)) return;
  creating = !form.ready && Boolean(form.labels); // форма без анкеты — новая анкета; без формы (работодатель) — в боте
  if (!form.ready && !creating) return opts?.role === "employer" ? drawEmployer() : meNote(text.meEmpty);
  drawForm();
}

const money = (n) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} ${form.labels.currency}`;
const labelOf = (options, code) => options.find((o) => o.code === code)?.label;

// Строка формы: подпись слева, значение справа, нажатие — правка поля.
function field(label, value, click) {
  const row = document.createElement("button");
  row.type = "button";
  row.className = "row";
  row.append(tiled(label), tag(String(value), "value"));
  row.addEventListener("click", () => { tap(); click(); });
  return row;
}

// Подпись «👤 Имя» → цветной квадратик со значком + «Имя» (как у Spru); цвет — по значку, у одного значка всегда один цвет.
const TINTS = ["#8e5cf7", "#ff3b30", "#0a84ff", "#34c759", "#ff9500", "#ff2d55", "#30b0c7", "#5856d6"];
function tiled(label) {
  const box = document.createElement("span");
  box.className = "label";
  const icon = label.match(/^(\p{Extended_Pictographic}\uFE0F?)\s*/u);
  if (icon) {
    const tile = tag(icon[1], "tile");
    tile.style.setProperty("--tint", `${TINTS[[...icon[1]].reduce((sum, ch) => sum + ch.codePointAt(0), 0) % TINTS.length]}2e`);
    box.append(tile);
  }
  box.append(document.createTextNode(icon ? label.slice(icon[0].length) : label));
  return box;
}

function chipRow(label, chips) {
  const row = document.createElement("div");
  row.className = "row chiprow";
  const box = document.createElement("div");
  box.className = "chips";
  box.append(...chips);
  if (label) row.append(tiled(label));
  row.append(box);
  return row;
}

// ── Кабинет работодателя (бот v1046, POST ?screen; владелец 01.12: «Быстро: экраны бота»): те же экраны, что в чате бота — текст, кнопки
// под ним, нижнее меню и поле ответа. Нажатие и ответ идут тому же коду бота; сменил роль на соискателя — вкладка снова анкета. ──
let botScreens = [];
let botMenu = [];

async function postScreen(body) {
  const response = await fetch(`${API}?screen=1`, { method: "POST", body: JSON.stringify({ initData: app.initData, lang, ...body }) });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

function openAdmin() {
  el("meForm").hidden = true;
  el("botView").hidden = false;
  el("botText").placeholder = text.botSay;
  botAct({ text: "/admin" });
}

function drawEmployer() {
  el("meEmpty").hidden = true;
  el("meForm").hidden = true;
  el("botView").hidden = false;
  el("botText").placeholder = text.botSay;
  botAct({});
}

// tapped — экран, под которым нажали кнопку: правка его кнопок (editMessageReplyMarkup) меняет его на месте; новые и переписанные экраны
// заменяют прежние; нет ни тех, ни других (только всплывающая строка) — экраны остаются.
async function botAct(body, tapped = null) {
  let answer;
  try {
    answer = await postScreen(body);
  } catch {
    return sheet(text.fail);
  }
  if (!answer.employer && !answer.admin) {
    el("botView").hidden = true;
    return loadForm();
  }
  if (followLang(answer.lang)) return;
  if (answer.menu) botMenu = answer.menu;
  const next = [];
  for (const screen of answer.screens) {
    if (screen.edit === "markup") {
      if (tapped) tapped.buttons = screen.buttons;
    } else {
      next.push(screen);
    }
  }
  if (next.length > 0) botScreens = next;
  drawBot();
  if (next.length > 0) window.scrollTo(0, 0);
  if (answer.toast) sheet(answer.toast.text);
}

function drawBot() {
  // Не .map(botCard): map передаёт вторым параметром номер экрана, и он подменял обработчик нажатия (botCard(screen, press)) — кнопки
  // админки и кабинета работодателя молчали (владелец 02.12: «Админка не работает»).
  el("botScreens").replaceChildren(...botScreens.map((screen) => botCard(screen)));
  el("botMenu").replaceChildren(...botMenu.flat().map((b) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = b.style === "primary" ? "chip on" : "chip"; // бот v1061: главная кнопка — style primary (была success)
    chip.textContent = b.text;
    chip.addEventListener("click", () => { tap(); if (b.request_contact) botContact(); else botAct({ text: b.text }); });
    return chip;
  }));
}

// Надпись кнопки со значком: значок — картинка (бот v1059: свой эмодзи Telegram кнопки — логотип MIA, «Поделиться», логотипы фирм —
// приходит ссылкой icon; владелец 02.12: «Логотип MIA нету — нужно добавить»). Без значка — одна надпись, как прежде.
function labelWithIcon(node, label, icon) {
  if (!icon) {
    node.textContent = label;
    return;
  }
  const picture = document.createElement("img");
  picture.className = "btnicon";
  picture.src = icon;
  picture.alt = "";
  node.replaceChildren(picture, document.createTextNode(label));
}

function botCard(screen, press = botPress) {
  const card = document.createElement("div");
  card.className = "botcard";
  if (screen.photo) {
    const picture = document.createElement("img");
    picture.src = screen.photo;
    picture.alt = "";
    card.append(picture);
  }
  if (screen.text) {
    const body = document.createElement("p");
    if (screen.html) body.append(safeHtml(screen.text));
    else body.textContent = screen.text;
    card.append(body);
  }
  // Файл экрана (бот v1049: резюме кандидата, «📦 Мои данные») — скачать окном Telegram (8.0+), иначе открыть ссылку.
  if (screen.file) {
    const line = document.createElement("div");
    line.className = "botrow";
    const node = document.createElement("button");
    node.type = "button";
    node.className = "botbtn primary";
    node.textContent = `📎 ${screen.file.name}`;
    node.addEventListener("click", () => {
      tap();
      if (has("8.0")) app.downloadFile({ url: screen.file.url, file_name: screen.file.name });
      else openOut(screen.file.url);
    });
    line.append(node);
    card.append(line);
  }
  for (const row of screen.buttons) {
    const line = document.createElement("div");
    line.className = "botrow";
    for (const b of row) {
      const node = document.createElement("button");
      node.type = "button";
      node.className = b.style === "primary" ? "botbtn primary" : b.style === "danger" ? "botbtn danger" : "botbtn";
      labelWithIcon(node, b.text, b.icon);
      node.addEventListener("click", () => { tap(); press(b, screen); });
      line.append(node);
    }
    card.append(line);
  }
  return card;
}

// Кнопка под экраном — как в чате: нажатие — боту, ссылка на сам бот (t.me/…?start= или jobradar.md/…) — экран бота здесь же («/start …»),
// другая ссылка — открыть, «Скопировать» — в буфер, «Telegram» (выбор чата) — окно выбора чата.
function botPress(b, screen) {
  if (b.callback_data) return botAct({ data: b.callback_data }, screen);
  if (b.copy_text) return copyText(b.copy_text.text);
  if (b.switch_inline_query_chosen_chat) return has("6.7") && app.switchInlineQuery(b.switch_inline_query_chosen_chat.query, ["users", "groups", "channels"]);
  const url = b.url ?? b.web_app?.url ?? b.login_url?.url;
  if (!url) return;
  const start = botStart(url);
  if (start !== null) return botAct({ text: start ? `/start ${start}` : "/start" });
  if (url.startsWith("https://t.me/")) return app.openTelegramLink(url);
  openOut(url);
}

function botStart(url) {
  const link = new URL(url);
  if (link.origin + link.pathname === BOT) return link.searchParams.get("start") ?? "";
  if (link.origin === SITE && link.pathname.length > 1) return link.pathname.slice(1);
  return null;
}

// Кнопка «📱 Мой номер» нижнего меню: номер уходит окном Telegram в чат бота, экран здесь обновляется после.
function botContact() {
  if (!has("6.9")) return;
  app.requestContact((shared) => { if (shared) setTimeout(() => botAct({}), 1500); });
}

// Текст бота с разметкой HTML (жирный, курсив, ссылки, цитата) — новыми элементами, только из этого списка; остальное — простым текстом.
const SAFE_TAGS = { B: "b", STRONG: "b", I: "i", EM: "i", U: "u", INS: "u", S: "s", STRIKE: "s", DEL: "s", CODE: "code", PRE: "pre", BLOCKQUOTE: "blockquote" };
function safeHtml(html) {
  const copy = (from, to) => {
    for (const node of from.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        to.append(node.textContent);
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "A" && /^https:/.test(node.getAttribute("href") ?? "")) {
        const href = node.getAttribute("href");
        const link = document.createElement("a");
        link.href = "#";
        link.addEventListener("click", (event) => { event.preventDefault(); botPress({ url: href }); });
        copy(node, link);
        to.append(link);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const tagName = SAFE_TAGS[node.tagName];
        const box = tagName ? document.createElement(tagName) : to;
        copy(node, box);
        if (box !== to) to.append(box);
      }
    }
  };
  const fragment = document.createDocumentFragment();
  copy(new DOMParser().parseFromString(html, "text/html").body, fragment);
  return fragment;
}

// «📷» (бот v1050: логотип компании): фото уменьшается до 1600 px по большей стороне (JPEG, белый фон под прозрачным), бот получает его
// как фото в чате; слова в поле — подписью.
el("botPhotoBtn").addEventListener("click", () => { tap(); el("botPhoto").click(); });
el("botPhoto").addEventListener("change", async () => {
  const file = el("botPhoto").files?.[0];
  el("botPhoto").value = "";
  if (!file) return;
  const photo = await shrinkPhoto(file).catch(() => null);
  if (!photo) return sheet(text.fail);
  const caption = el("botText").value.trim();
  el("botText").value = "";
  botAct({ photo, ...(caption ? { text: caption } : {}) });
});

async function shrinkPhoto(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.9);
}

el("botSend").addEventListener("click", () => {
  const value = el("botText").value.trim();
  if (!value) return;
  tap();
  el("botText").value = "";
  botAct({ text: value });
});

function drawForm() {
  const { labels: L, values: v, options: o } = form;
  el("botView").hidden = true; // вернулись из админ-панели (бот v1051)
  for (const id of ["profileHead", "profileRows"]) el(id).hidden = false;
  el("meEmpty").hidden = true;
  el("meForm").hidden = false;
  for (const id of ["topRows", "radarHead", "radarRows"]) el(id).hidden = creating;
  el("newNote").hidden = !creating;
  el("createBtn").hidden = !creating;
  el("createBtn").onclick = () => { tap(); createProfile(); };
  drawOptions();
  // Верх «Я» — как «👤 Я» бота (v1035): «📡 Мой радар» переключателем, «🎯 Подходят мне», «📨 Мои отклики», «🗂 Мой кабинет».
  el("topRows").replaceChildren(
    toggleRow(L.radar, !v.paused, () => save("paused", !v.paused), v.paused ? L.paused : L.on),
    field(text.mine, String(form.match), openMine),
    field(text.appsTitle, "", () => openTab("apps")),
    ...(opts?.texts.cabinet ? [field(opts.labels.cabinet, "", () => textPage(opts.labels.cabinet, opts.texts.cabinet, [{ label: opts.labels.favs, click: () => openTab("apps") }]))] : []),
  );
  const city = v.city ? labelOf(o.cities, v.city) : v.place || L.none;
  // Значок у каждой строки (владелец 01.12: «Добавить иконки к рубрикам») — те же, что в «👤 Я» бота: 👤 Имя, 📍 Город, 🎯 Профессия, 🗓 График,
  // 💰 Мин. зарплата, 📱 Телефон, ✉️ Почта, 👤 Возраст, 👤 Пол, 📝 О себе. Подпись — от бота, значок — здесь.
  const ICON = { name: "👤", city: "📍", profession: "🎯", schedule: "🗓", salary: "💰", phone: "📱", email: "✉️", age: "👤", gender: "👤", about: "📝" };
  const T = Object.fromEntries(Object.keys(ICON).map((name) => [name, `${ICON[name]} ${L[name]}`]));
  if (creating) {
    return el("profileRows").replaceChildren(
      field(T.name, v.name || L.none, editName),
      field(T.city, city, () => editChoice("city", T.city, o.cities, v.city, "place")),
      field(T.profession, v.professionText || L.none, () => editProfession("profession", T.profession)),
      field(T.salary, v.salary == null ? L.anySalary : money(v.salary), () => editChoice("salary", T.salary, [{ code: null, label: L.anySalary }, ...o.salaries.map((n) => ({ code: n, label: money(n) }))], v.salary)),
    );
  }
  el("profileRows").replaceChildren(
    field(T.name, v.name || L.none, editName),
    field(T.city, city, () => editChoice("city", T.city, o.cities, v.city, "place")),
    ...(v.sector !== null ? [field(text.sector, labelOf(o.sectors, v.sector) ?? L.anySector, () => editChoice("sector", text.sector, [{ code: "any", label: L.anySector }, ...o.sectors], v.sector))] : []),
    ...(v.commute !== null ? [field(L.commute, v.commute ? L.yes : L.no, () => editChoice("commute", L.commute, [{ code: true, label: L.yes }, { code: false, label: L.no }], v.commute))] : []),
    field(T.profession, v.professionText || L.none, () => editProfession("profession", T.profession)),
    field(T.schedule, labelOf(o.schedules, v.schedule) ?? L.none, () => editChoice("schedule", T.schedule, o.schedules, v.schedule)),
    ...(v.salary !== undefined ? [field(T.salary, v.salary == null ? L.anySalary : money(v.salary), () => editChoice("salary", T.salary, [{ code: null, label: L.anySalary }, ...o.salaries.map((n) => ({ code: n, label: money(n) }))], v.salary))] : []),
    field(T.phone, v.phone || L.none, askPhone),
    field(T.email, v.email || L.none, () => editText("email", T.email, v.email, "email")),
    field(T.age, v.age ?? L.none, () => editText("age", T.age, v.age ?? "", "number")),
    field(T.gender, v.gender ? L[`gender_${v.gender}`] : L.none, () => editChoice("gender", T.gender, [{ code: "m", label: L.gender_m }, { code: "f", label: L.gender_f }], v.gender)),
    field(T.about, v.about || L.none, () => editText("about", T.about, v.about, "area")),
    // v1033 бота: как в «✏️ Изменить» бота — место дома (для «🏠 N км» и «🛣 Как добраться») и резюме (файл — в чате бота).
    ...(L.home ? [field(L.home, v.home ? "✅" : L.none, askHome)] : []),
    // v1083 бота: «📍 Км до работы» — как «🏠 До N км» / «🚗 Любое расстояние» в боте (v1079); есть только при отмеченном доме.
    ...(L.maxKm && v.home ? [field(L.maxKm, v.maxKm ? labelOf(o.kmChoices, v.maxKm) : L.kmAny, () => editChoice("maxKm", L.maxKm, [...o.kmChoices, { code: null, label: L.kmAny }], v.maxKm))] : []),
    // v1040 бота: резюме PDF — прямо отсюда (файл с телефона); старый бот (без cvOffer) — экран резюме в чате.
    ...(L.cv ? [field(L.cv, v.cv ? v.cvName || "✅" : L.none, () => (L.cvOffer ? cvPage() : goLink(`${BOT}?start=cv`)))] : []),
  );
  el("radarRows").replaceChildren(
    chipRow(text.type, o.seekTypes.map((type) => chip(type.label, v.seekType === type.code, () => save("seekType", type.code)))),
    chipRow(text.extra, [
      ...v.extras.map((extra) => chip(`✖️ ${extra.label}`, false, () => save("extraDel", extra.code))),
      ...(v.extras.length < o.extraMax ? [chip(L.extraAdd, false, () => editProfession("extraAdd", L.extraAdd))] : []),
    ]),
    toggleRow(L.abroad, v.abroad, () => save("abroad", !v.abroad)),
    ...(L.parent ? [toggleRow(L.parent, v.parent, () => save("parent", !v.parent))] : []), // v1035: как «🕐 Я родитель» в «🔎 Фильтр» бота
    ...(L.paid ? [toggleRow(L.paid, v.paid, () => save("paid", !v.paid))] : []), // v1078 бота: «💰 Только с зарплатой»
  );
}

// Строка с переключателем, как в настройках iPhone (у Spru): нажатие — на всю строку.
function toggleRow(label, on, click, value) {
  const row = document.createElement("button");
  row.type = "button";
  row.className = "row";
  const right = document.createElement("span");
  right.className = "right";
  if (value) right.append(tag(value, "state"));
  right.append(tag("", on ? "switch on" : "switch"));
  row.append(tiled(label), right);
  row.addEventListener("click", () => { tap(); row.querySelector(".switch").classList.toggle("on"); click(); });
  return row;
}

// ── «⚙️ Опции» и «❓ Помощь» бота во вкладке «Я» (бот v1035, POST ?opts): подписи и тексты — бота. ──
async function postOpts(body = {}) {
  const response = await fetch(`${API}?opts=1`, { method: "POST", body: JSON.stringify({ initData: app.initData, lang, ...body }) });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

// Язык страницы — язык бота (выбран в боте или здесь): другой — страница открывается заново на нём, на вкладке «Я».
function followLang(botLang) {
  if (!botLang || botLang === lang) return false;
  const url = new URL(location.href);
  url.searchParams.set("lang", botLang);
  url.searchParams.set("tab", "me");
  location.replace(url.toString());
  return true;
}

function drawOptions() {
  for (const id of ["optsHead", "optsRows", "helpHead", "helpRows"]) el(id).hidden = !opts;
  el("invite").hidden = !opts?.invite || creating;
  if (!opts) return;
  const O = opts;
  const current = O.langs.find((l) => l.code === O.lang)?.label ?? "";
  el("optsHead").textContent = O.labels.options;
  el("optsRows").replaceChildren(
    // v1051 бота: «🛠 Админ-панель» — только владельцу; её экраны — экранами бота здесь же.
    ...(O.admin ? [field(O.admin, "", openAdmin)] : []),
    field(O.labels.language, current, () => {
      editPage(O.labels.language);
      el("editOptions").replaceChildren(...O.langs.map((l) => option(l.label, l.code === O.lang, () => setLang(l.code))));
    }),
    // v1043 бота (владелец: «Кнопка роль не сработала правильно, всё должно работать в мини апп»): выбор роли — здесь; старый бот — экран в чате.
    field(O.labels.role, O.labels.roleSeek ? (O.role === "employer" ? O.labels.roleEmployer : O.labels.roleSeek) : "", () => (O.labels.roleSeek ? rolePage() : goLink(`${BOT}?start=role`))),
    field(O.labels.donate, "", () => textPage(O.labels.donate, O.texts.donate, [{ label: O.labels.donatePay, icon: "icons/mia.png", click: () => openOut(O.links.donate), main: true }])),
    field(O.labels.fb, "", () => openOut(O.links.fb)),
  );
  el("helpHead").textContent = O.labels.help;
  el("helpRows").replaceChildren(
    field(O.labels.help, "", () => textPage(O.labels.help, O.texts.help, [])),
    // v1044 бота: обращения и отзыв — здесь, без перехода в бот (старый бот — экран в чате).
    field(O.labels.support, "", () => (O.labels.reviewWrite ? supportFlow("problem") : goLink(`${BOT}?start=support`))),
    field(O.labels.idea, "", () => (O.labels.reviewWrite ? supportFlow("idea") : goLink(`${BOT}?start=idea`))),
    field(O.labels.review, "", () => (O.labels.reviewWrite ? voteFlow() : goLink(`${BOT}?start=review`))),
    field(O.labels.privacy, "", () => textPage(O.labels.privacy, O.texts.privacy, [
      { label: O.labels.mydata, click: myData },
      { label: O.labels.terms, click: () => textPage(O.labels.terms, O.texts.terms, []) },
      { label: O.labels.erase, click: () => erase(), danger: true },
    ])),
  );
  if (O.invite) {
    el("inviteTitle").textContent = O.labels.invite;
    el("inviteText").textContent = O.invite.count ?? "";
    el("inviteText").hidden = !O.invite.count;
    el("inviteBtn").textContent = O.labels.share;
    el("inviteBtn").onclick = () => { tap(); invitePage(); };
  }
}

// «📤 Поделиться» (бот v1045; владелец 01.12: «Реф ссылка не правильно работает»): экран бота «🤝 Ваша ссылка для друга» с теми же кнопками.
// «Telegram» — готовая карточка-приглашение в выбранный чат (бот готовит её по подписи; Telegram 8.0+), а не ссылка t.me/share/url: та ставила
// адрес первой строкой, текст — после него. WhatsApp и Facebook — их окно, «Скопировать» — текст со ссылкой (Viber, SMS).
// Логотипы кнопок — как в боте (бот v1059: icons — ссылки на картинки своих эмодзи Telegram; до выкладки бота — без логотипов).
function invitePage() {
  const I = opts.invite;
  textPage(opts.labels.invite, I.screen, [
    ...(has("8.0") ? [{ label: "Telegram", icon: I.icons?.telegram, click: () => shareInvite(), main: true }] : []),
    { label: "WhatsApp", icon: I.icons?.whatsapp, click: () => openOut(I.whatsapp) },
    { label: "Facebook", icon: I.icons?.facebook, click: () => openOut(I.facebook) },
    { label: I.copyLabel, click: () => copyText(I.copy) },
  ]);
}

async function shareInvite(recheck) {
  let answer;
  try {
    answer = await postOpts({ act: "invite", ...(recheck ? { recheck: true } : {}) });
  } catch {
    return sheet(text.fail);
  }
  if (answer.group) return groupSheet(answer, () => shareInvite(true));
  app.shareMessage(answer.id);
}

function copyText(value) {
  navigator.clipboard?.writeText(value).then(() => { if (has("6.1")) app.HapticFeedback.notificationOccurred("success"); }).catch(() => {});
}

const openOut = (link) => { if (has("6.1")) app.openLink(link); else window.open(link, "_blank", "noopener"); };

// Своя страница с текстом бота (кабинет, помощь, политика, условия) и кнопками под ним.
function textPage(title, body, buttons, from = "me") {
  editPage(title, from);
  const note = document.createElement("p");
  note.className = "note doc";
  note.textContent = body;
  el("editOptions").replaceChildren(note, ...buttons.map((b) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = b.danger ? "wide danger" : b.main ? "wide primary" : "wide";
    labelWithIcon(button, b.label, b.icon);
    button.addEventListener("click", () => { tap(); b.click(); });
    return button;
  }));
}

function rolePage() {
  const O = opts;
  editPage(O.labels.roleTitle);
  el("editOptions").replaceChildren(
    option(O.labels.roleSeek, O.role === "seeker", () => (O.role === "seeker" ? show("me") : setRole("seeker"))),
    option(O.labels.roleEmployer, O.role === "employer", () => setRole("employer")),
  );
}

// «🏢 Я работодатель»: роль меняется здесь, кабинет работодателя — экранами бота во вкладке «👤 Я» (бот v1046).
async function setRole(value, recheck) {
  let answer;
  try {
    answer = await postOpts({ act: "role", value, ...(recheck ? { recheck: true } : {}) });
  } catch {
    return sheet(text.fail);
  }
  if (answer.group) return groupSheet(answer, () => setRole(value, true));
  show("me");
  await loadForm(); // v1046: работодатель — кабинет экранами бота здесь же
}

async function setLang(code, recheck) {
  let answer;
  try {
    answer = await postOpts({ act: "lang", value: code, ...(recheck ? { recheck: true } : {}) });
  } catch {
    return sheet(text.fail);
  }
  if (answer.group) return groupSheet(answer, () => setLang(code, true));
  followLang(answer.lang);
}

// Обращение (🆘 / 💡 / ✍️ отзыв словами): вопрос бота, поле текста, ответ бота — листом здесь (бот v1044).
async function supportFlow(kind, message, recheck) {
  let answer;
  try {
    answer = await postOpts({ act: "support", kind, ...(message ? { text: message } : {}), ...(recheck ? { recheck: true } : {}) });
  } catch {
    return sheet(text.fail);
  }
  if (answer.group) return groupSheet(answer, () => supportFlow(kind, message, true));
  if (answer.ask) {
    editPage(answer.ask);
    el("editArea").maxLength = answer.max;
    el("editArea").value = "";
    el("editArea").hidden = false;
    el("editSave").hidden = false;
    el("editSave").onclick = () => { tap(); if (el("editArea").value.trim()) supportFlow(kind, el("editArea").value.trim()); };
    el("editArea").focus();
    return;
  }
  show("me");
  sheet(answer.done);
}

// «⭐ Оставить отзыв»: звёзды (голос за бота, раз в месяц) и «✍️ Написать отзыв».
async function voteFlow(stars, recheck) {
  let answer;
  try {
    answer = await postOpts({ act: "vote", ...(stars ? { stars } : {}), ...(recheck ? { recheck: true } : {}) });
  } catch {
    return sheet(text.fail);
  }
  if (answer.group) return groupSheet(answer, () => voteFlow(stars, true));
  if (answer.ask) {
    editPage(answer.ask);
    el("editOptions").replaceChildren(...answer.stars.map((s) => option(s.label, false, () => voteFlow(s.n))), option(answer.write, false, () => supportFlow("review")));
    return;
  }
  show("me");
  if (has("6.1")) app.HapticFeedback.notificationOccurred("success");
  sheet(answer.done);
}

// «📦 Мои данные»: Telegram 8.0+ — файл прямо на телефон (downloadFile по ссылке бота на 10 минут); старый Telegram — файл в чат.
async function myData() {
  if (!has("8.0")) return optAct({ act: "mydata" });
  try {
    const answer = await postOpts({ act: "mydata", download: true });
    if (!answer.url) return sheet(answer.done); // бот до v1044: файл уже ушёл в чат — второй раз не шлём
    app.downloadFile({ url: answer.url, file_name: answer.name });
  } catch {
    sheet(text.fail);
  }
}

async function optAct(body) {
  try {
    const answer = await postOpts(body);
    sheet(answer.done);
  } catch {
    sheet(text.fail);
  }
}

// «🗑 Удалить мои данные»: вопрос бота, «да» — красной кнопкой; после — приложение закрывается (данных больше нет, в чате — «Почему уходите?»).
async function erase() {
  let answer;
  try {
    answer = await postOpts({ act: "erase" });
  } catch {
    return sheet(text.fail);
  }
  sheet(answer.confirm, { label: answer.yes, danger: true, click: async () => {
    try {
      const done = await postOpts({ act: "erase", yes: true });
      sheet(done.done);
      setTimeout(() => app.close(), 1500);
    } catch {
      sheet(text.fail);
    }
  } }, { label: answer.no, click: closeSheet });
}

// «📎 Резюме» (бот v1040): есть — имя файла, «🔄 Заменить» и «🗑 Удалить»; нет — текст бота и выбор файла PDF.
function cvPage() {
  const { labels: L, values: v } = form;
  if (v.cv) {
    textPage(L.cv, `📎 ${v.cvName}`, [{ label: L.cvReplace, click: pickCv, main: true }, { label: L.cvDelete, click: () => postCv({ delete: true }), danger: true }]);
  } else {
    textPage(L.cv, L.cvOffer, [{ label: text.pickPdf, click: pickCv, main: true }]);
  }
}

function pickCv() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "application/pdf,.pdf";
  input.onchange = () => {
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => postCv({ name: file.name, data: String(reader.result).split(",")[1] ?? "" });
    reader.readAsDataURL(file);
  };
  input.click();
}

async function postCv(body) {
  let answer;
  try {
    const response = await fetch(`${API}?cv=1`, { method: "POST", body: JSON.stringify({ initData: app.initData, lang, ...body }) });
    if (!response.ok) throw new Error(String(response.status));
    answer = await response.json();
  } catch {
    return sheet(text.fail);
  }
  if (answer.group) return groupSheet(answer, () => postCv({ ...body, recheck: true }));
  if (answer.error) return sheet(answer.error);
  if (answer.done) {
    sheet(answer.done);
    await loadForm();
    show("me");
  }
}

// Имя: поле и, как в боте, «👤 Как в Telegram» (имя из Telegram — от бота v1041, без ников и значков).
function editName() {
  const { labels: L, values: v } = form;
  editText("name", `👤 ${L.name}`, v.name);
  if (L.nameTg && v.tgName) el("editOptions").replaceChildren(option(`${L.nameTg}: ${v.tgName}`, false, () => save("name", v.tgName)));
}

// Запись одного поля. Ответ — новая форма; ошибка — текст бота на странице правки (или окном); не в группе — лист «Вступить».
async function save(name, value, recheck) {
  if (creating) return keep(name, value);
  try {
    const answer = await prof({ field: name, value }, recheck);
    if (answer.group) return groupSheet(answer, () => save(name, value, true));
    closeSheet();
    if (answer.error) return fault(answer.error);
    form = answer;
    if (has("6.1")) app.HapticFeedback.notificationOccurred("success");
    if (!el("editView").hidden) show("me");
    drawForm();
  } catch {
    fault(text.fail);
  }
}

// Новая анкета: поле — в форму на странице (проверит бот при «✅ Готово»).
function keep(name, value) {
  const v = form.values;
  if (name === "city") Object.assign(v, { city: value, place: "" });
  else if (name === "place") Object.assign(v, { place: String(value).trim(), city: "" });
  else if (name === "profession") {
    v.profession = value;
    v.professionText = form.options.spheres.flatMap((sphere) => sphere.items).find((item) => item.code === value)?.label ?? "";
  } else v[name] = typeof value === "string" ? value.trim() : value;
  show("me");
  drawForm();
}

async function createProfile() {
  const v = form.values;
  const create = { name: v.name, profession: v.profession, salary: v.salary ?? null, ...(v.city ? { city: v.city } : { place: v.place }) };
  try {
    const answer = await prof(undefined, false, create);
    if (answer.group) return groupSheet(answer, () => createProfile());
    if (answer.error) return sheet(answer.error);
    form = answer;
    creating = false;
    if (has("6.1")) app.HapticFeedback.notificationOccurred("success");
    drawForm();
    sheet(text.created);
  } catch {
    sheet(text.fail);
  }
}

function fault(message) {
  if (!el("editView").hidden) {
    el("editError").textContent = message;
    el("editError").hidden = false;
  } else if (has("6.2")) app.showAlert(message);
  else window.alert(message);
}

// Страница правки: заголовок, поле ввода (text/email/number/area) с «✅ Сохранить» и/или варианты кнопками.
let editFrom = "me"; // куда ведёт «Назад» со страницы правки: «Я» или вакансия (v1037: её кнопки бота)
function editPage(title, from = "me") {
  editFrom = from;
  el("editSave").textContent = text.save;
  el("editInput").placeholder = "";
  el("editTitle").textContent = title;
  el("editTitle").classList.toggle("long", title.length > 40); // вопрос бота длинный — заголовок мельче
  el("editError").hidden = true;
  for (const id of ["editInput", "editArea", "editSave"]) el(id).hidden = true;
  el("editOptions").replaceChildren();
  show("edit");
}

function editText(name, title, value, kind = "text") {
  editPage(title);
  el("editArea").maxLength = 100;
  const input = kind === "area" ? el("editArea") : el("editInput");
  if (kind !== "area") input.type = kind;
  input.value = value ?? "";
  input.hidden = false;
  el("editSave").hidden = false;
  el("editSave").onclick = () => { tap(); save(name, kind === "number" ? Number(input.value) : input.value); };
  input.focus();
}

function option(label, on, click) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = on ? "card on" : "card";
  button.textContent = on ? `✅ ${label}` : label;
  button.addEventListener("click", () => { tap(); click(); });
  return button;
}

// Варианты кнопками; free — поле для своего текста (город: «своё место»).
function editChoice(name, title, options, current, free) {
  editPage(title);
  if (free) {
    el("editInput").type = "text";
    el("editInput").value = form.values.place;
    el("editInput").placeholder = text.place;
    el("editInput").hidden = false;
    el("editSave").hidden = false;
    el("editSave").onclick = () => { tap(); save(free, el("editInput").value); };
  }
  el("editOptions").replaceChildren(...options.map((o) => option(o.label, o.code === current, () => save(name, o.code))));
}

// Профессия: сферы → профессии сферы. extraAdd — только профессии, которые можно добавить радару.
function editProfession(name, title) {
  const extra = name === "extraAdd";
  const spheres = form.options.spheres.filter((sphere) => !extra || sphere.items.some((item) => item.extra));
  editPage(title);
  el("editOptions").replaceChildren(...spheres.map((sphere) => option(sphere.label, false, () => {
    el("editTitle").textContent = sphere.label;
    el("editOptions").replaceChildren(...sphere.items.filter((item) => !extra || item.extra)
      .map((item) => option(item.label, !extra && item.code === form.values.profession, () => save(name, item.code))));
    animate(el("editOptions"), "enter");
    window.scrollTo(0, 0);
  })));
}

// «📍 Где я живу»: место — с разрешения Telegram (8.0+) или браузера; бот хранит его с точностью ~100 м.
function askHome() {
  const got = async (point) => {
    if (!point) return sheet(text.nearNo);
    await save("home", { lat: point.latitude, lng: point.longitude });
    if (form?.values?.home) sheet(form.labels.homeSaved);
  };
  if (has("8.0")) {
    app.LocationManager.init(() => {
      if (!app.LocationManager.isLocationAvailable) return got(null);
      app.LocationManager.getLocation((data) => got(data));
    });
  } else if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition((position) => got(position.coords), () => got(null), { timeout: 10000 });
  } else {
    got(null);
  }
}

// Телефон — только кнопкой Telegram (номер подтверждён): окно «Поделиться номером» шлёт контакт боту, бот его записывает.
function askPhone() {
  if (!has("6.9")) return goLink(`${BOT}?start=edit`);
  app.requestContact((shared) => {
    if (shared) setTimeout(loadForm, 1500);
  });
}

// ── Лист снизу: текст бота и до двух кнопок (подписи — от бота). Один на всё: барьер группы, отклик. ──
function sheet(message, main, alt, more) {
  el("sheetText").textContent = message;
  for (const [id, button] of [["sheetMain", main], ["sheetAlt", alt], ["sheetMore", more]]) {
    el(id).hidden = !button;
    if (button) {
      if (id === "sheetMain") el(id).className = button.danger ? "wide danger" : "wide primary";
      el(id).textContent = button.label;
      el(id).onclick = () => { tap(); button.click(); };
    }
  }
  el("sheet").hidden = false;
  animate(el("sheet"), "rise");
}

function closeSheet() {
  el("sheet").hidden = true;
}

// Не в группе (v911 бота): «📣 Вступить» — ссылка группы, «✅ Я вступил» — то же действие заново с recheck.
function groupSheet(answer, retry) {
  sheet(answer.text, { label: text.join, click: () => app.openTelegramLink(answer.group) }, { label: text.joined, click: retry });
}

// ── «🔥 Откликнуться» внутри приложения (бот v1027, POST ?apply): ответ бота — что сделать дальше. ──
async function postApply(body) {
  const response = await fetch(`${API}?apply=1`, { method: "POST", body: JSON.stringify({ initData: app.initData, lang, ...body }) });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

async function applyJob(job, extra = {}, tries = 0) {
  if (!app?.initData) return goLink(`${BOT}?start=v${job.id}_m`); // вне Telegram — бот, как раньше
  let answer;
  try {
    answer = await postApply({ id: job.id, ...extra });
  } catch {
    return sheet(text.fail);
  }
  // Номер только что отдан окном Telegram — бот записывает его чуть позже: ещё две попытки.
  if (answer.need === "phone" && extra.shared && tries < 2) return setTimeout(() => applyJob(job, extra, tries + 1), 1500);
  if (answer.group) return groupSheet(answer, () => applyJob(job, { ...extra, recheck: true }));
  // Анкеты нет — она во вкладке «Я» (v1028 бота); работодателю там — «в боте».
  if (answer.need === "profile") return sheet(answer.text, { label: answer.button, click: () => { closeSheet(); openTab("me"); } });
  if (answer.need === "phone") return sheet(answer.text, { label: answer.button, click: () => sharePhone(job, extra) });
  // v1042 бота: «✍️ Написать самому» — как в боте; письмо самому — своя страница с готовым письмом.
  const selfButton = answer.self && answer.self !== true ? { label: answer.self, click: () => { closeSheet(); applyJob(job, { self: true }); } } : null;
  if (answer.ask === "mail") {
    return sheet(answer.text, { label: answer.button, click: () => applyJob(job, { mail: true }) }, answer.phone ? copyButton(answer) : selfButton, answer.phone ? selfButton : null);
  }
  if (answer.self === true) return selfMailPage(job, answer);
  // v1037 бота: «📞 Я позвонил» / «📝 Я отправил анкету» — как в боте (отметка отклика на сайте).
  const sent = answer.sent ? { label: answer.sent.label, click: () => vact(job, { act: "sent", value: answer.sent.kind }) } : null;
  if (answer.call) return sheet(answer.text, copyButton(answer), answer.viber ? { label: answer.viberLabel, click: () => app.openLink(answer.viber) } : null, sent);
  if (answer.open) return sheet(answer.text, { label: answer.button, click: () => app.openLink(answer.open) }, sent);
  if (answer.done) {
    // бот v1055: письмо уходит через 2 минуты — «↩️ Отменить письмо» здесь, как в чате.
    sheet(answer.done, null, answer.undo ? { label: answer.undo.text, click: () => undoMail(answer.undo.data) } : null);
    if (has("6.1")) app.HapticFeedback.notificationOccurred("success");
    el("apply").textContent = answer.button ?? text.apply;
    el("apply").classList.add("done");
    me = null; // «📨 Отклики» перечитаются
    return;
  }
  sheet(answer.error ?? text.fail);
}

// «↩️ Отменить письмо» (бот v1055, smundo — тот же обработчик, что кнопка в чате): отменено — экран бота и снова «🔥 Откликнуться»;
// поздно или не вышло — всплывающая строка бота, отклик остаётся.
async function undoMail(data) {
  closeSheet();
  let answer;
  try {
    answer = await postScreen({ data });
  } catch {
    return sheet(text.fail);
  }
  const undone = (answer.screens ?? []).find((screen) => screen.edit !== "markup" && screen.text);
  sheet(undone?.text ?? answer.toast?.text ?? text.fail);
  if (!undone) return;
  el("apply").textContent = text.apply;
  el("apply").classList.remove("done");
  me = null;
}

// Номер — только окном Telegram «Поделиться номером» (6.9+): контакт приходит боту, потом отклик заново.
function sharePhone(job, extra) {
  if (!has("6.9")) return goLink(`${BOT}?start=v${job.id}_m`);
  app.requestContact((shared) => {
    if (shared) applyJob(job, { ...extra, shared: true });
  });
}

// Письмо компании своими руками (бот v1042, как sendSiteApply): текст, готовое письмо, «✉️ Открыть письмо», «📋 Скопировать почту», Viber,
// «📨 Я отправил письмо» (отметка отклика на сайте).
function selfMailPage(job, answer) {
  closeSheet();
  textPage(answer.text, answer.letter, [
    { label: answer.mailLabel, click: () => openOut(answer.mail), main: true },
    { label: answer.copyEmail, click: () => navigator.clipboard?.writeText(answer.email).catch(() => {}) },
    ...(answer.viber ? [{ label: answer.viberLabel, click: () => openOut(answer.viber) }] : []),
    { label: answer.sent.label, click: () => vact(job, { act: "sent", value: answer.sent.kind }) },
  ], "job");
}

function copyButton(answer) {
  return { label: answer.copy, click: () => navigator.clipboard?.writeText(answer.phone ?? answer.call).catch(() => {}) };
}

function openMine() {
  state.mine = true;
  state.page = 0;
  openTab("list");
  reload();
}

function drawApps(apps) {
  el("appsCount").textContent = apps.length > 0 ? String(apps.length) : "";
  if (apps.length === 0) {
    el("appsList").replaceChildren(tag(text.appsEmpty, "muted"));
    return;
  }
  el("appsList").replaceChildren(...apps.map((item) => {
    const box = document.createElement("button");
    box.type = "button";
    box.className = "card app rise";
    const icon = tag(item.sphere, "appicon");
    const body = document.createElement("div");
    const title = document.createElement("b");
    title.textContent = item.title;
    const company = document.createElement("div");
    company.className = "meta";
    company.textContent = item.company ? `🏢 ${item.company}` : "";
    const steps = document.createElement("div");
    steps.className = "steps";
    steps.append(...item.steps.map((step, i) => {
      const chipStep = tag(step, i === item.steps.length - 1 ? "step last" : "step");
      chipStep.style.animationDelay = `${150 + i * 140}ms`;
      return chipStep;
    }));
    body.append(title, company, steps, ...(item.actions ? [appActions(item.actions)] : []));
    box.append(icon, body, ...(me.del ? [trash(() => deleteApp(item))] : []));
    box.addEventListener("click", () => { tap(); openJob(item.id); });
    return box;
  }));
}

// Кнопки под откликом — те же, что в сообщении бота: собеседование (бот v1048: «✅ Подойдёт / ❌ Не смогу», «Как прошло?») и вопросы
// об отклике на сайте (бот v1053: «Получилось отправить?», «💬 Вам ответили?», «🔁 Напомнить компании»); span внутри
// кнопки-карточки — нажатие не открывает вакансию.
function appActions(rows) {
  const box = document.createElement("div");
  box.className = "appacts";
  for (const row of rows) {
    const line = document.createElement("div");
    line.className = "botrow";
    for (const b of row) {
      const act = tag(b.text, b.style === "primary" ? "botbtn primary" : "botbtn");
      act.setAttribute("role", "button");
      act.addEventListener("click", (event) => { event.stopPropagation(); tap(); seekerPress(b.callback_data); });
      line.append(act);
    }
    box.append(line);
  }
  return box;
}

// Нажатие соискателя на кнопку бота (бот v1048, POST ?screen): ответ бота — экраном здесь (не в чате); «Мои отклики» обновляются.
async function seekerPress(data, from = "apps") {
  let answer;
  try {
    answer = await postScreen({ data });
  } catch {
    return sheet(text.fail);
  }
  const shown = (answer.screens ?? []).filter((screen) => screen.edit !== "markup" && (screen.text || screen.buttons.length > 0));
  if (shown.length > 0) {
    editPage("", from);
    el("editOptions").replaceChildren(...shown.map((screen) => botCard(screen, seekerButton)));
  } else if (answer.toast) {
    sheet(answer.toast.text);
  }
  me = null; // ответ записан — «📨 Отклики» перечитываются, отвеченный вопрос уходит
  loadMe();
}

// Кнопка под экраном бота у соискателя: «похожая вакансия» — её страница здесь; «✅ Я вступил», кнопки собеседования и вопросов об отклике
// на сайте — боту (v1053); «📋 Скопировать номер / почту» — копия здесь; ссылка — открыть.
function seekerButton(b) {
  const similar = /^vsim:(\d+)$/.exec(b.callback_data ?? "");
  if (similar) return openJob(Number(similar[1]));
  if (b.callback_data) return seekerPress(b.callback_data);
  if (b.copy_text) return copyText(b.copy_text.text);
  if (b.url?.startsWith("https://t.me/")) return app.openTelegramLink(b.url);
  if (b.url) openOut(b.url);
}

// ✖️ на карточке (владелец 01.12, снимок «📨 Мои отклики»: «Добавить кнопку удаление» → «Удалить не корзина а крестик»): span внутри
// кнопки-карточки — нажатие не открывает вакансию.
function trash(click) {
  const del = tag("✖️", "del");
  del.setAttribute("role", "button");
  del.addEventListener("click", (event) => { event.stopPropagation(); tap(); click(); });
  return del;
}

// Отклик (бот v1034, POST ?appdel): без yes — вопрос бота; отклик на вакансию из бота — отзыв (работодатель узнает, как «🗑 N» в боте),
// письмо и отклик на сайте — только из списка. Не в группе — «Вступить», как любая правка.
async function postDel(body) {
  const response = await fetch(`${API}?appdel=1`, { method: "POST", body: JSON.stringify({ initData: app.initData, lang, ...body }) });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

async function deleteApp(item, extra = {}) {
  let answer;
  try {
    answer = await postDel({ id: item.id, ...extra });
  } catch {
    return sheet(text.fail);
  }
  if (answer.group) return groupSheet(answer, () => deleteApp(item, { yes: true, recheck: true }));
  if (answer.confirm) return sheet(answer.confirm, { label: answer.yes, danger: true, click: () => deleteApp(item, { yes: true }) }, { label: answer.no, click: closeSheet });
  closeSheet();
  if (answer.error) return sheet(answer.error);
  if (has("6.1")) app.HapticFeedback.notificationOccurred("success");
  me = null;
  loadMe();
}

// ⭐ из избранного — тем же ?fav, что звезда на вакансии (закрытую вакансию иначе не убрать: она не открывается).
async function unfav(item, extra = {}) {
  let answer;
  try {
    answer = await postFav({ id: item.id, on: false, ...extra });
  } catch {
    return sheet(text.fail);
  }
  if (answer.group) return groupSheet(answer, () => unfav(item, { recheck: true }));
  closeSheet();
  if (answer.error) return sheet(answer.error);
  me = null;
  loadMe();
}

// ── Вакансия внутри приложения ──
function line(icon, value, link) {
  const row = document.createElement("div");
  row.className = "row";
  row.append(tag(icon ? `${icon} ${value}` : value, ""));
  if (link) {
    const go = document.createElement("button");
    go.type = "button";
    go.className = "link";
    go.textContent = text.map;
    go.addEventListener("click", () => { tap(); if (has("6.1")) app.openLink(link); else window.open(link, "_blank", "noopener"); });
    row.append(go);
  }
  return row;
}

function drawJob(job) {
  el("jobChip").textContent = `🆔 ${job.number}${job.date ? ` · ${job.date}` : ""}`;
  el("jobIcon").textContent = job.sphere;
  el("jobTitle").textContent = job.title;
  el("jobCompany").textContent = job.company ? `🏢 ${job.company}` : "";
  el("jobRows").replaceChildren(line("💰", job.salary), line("", job.place, job.map), line("", job.schedule), ...job.lines.map((value) => line("", value)));
  el("jobSections").replaceChildren(...job.sections.map((section) => {
    const block = document.createElement("section");
    const head = document.createElement("h3");
    head.textContent = section.title;
    const body = document.createElement("p");
    body.textContent = section.text;
    block.append(head, body);
    return block;
  }));
  el("similarHead").textContent = text.similar;
  el("similarHead").hidden = job.similar.length === 0;
  el("similar").replaceChildren(...job.similar.map((item) => chip(`${item.title} · ${item.salary}`, false, () => openJob(item.id))));
  el("apply").textContent = text.apply;
  el("apply").classList.remove("done");
  el("apply").onclick = () => { tap(); applyJob(job); };
  el("share").onclick = () => { tap(); share(job); };
  loadFav(job);
}

// ── Кнопки вакансии бота (бот v1037, POST ?vact): «👎 Не подходит», «⚠️ Пожаловаться», «❓ Вопрос работодателю», «🛣 Как добраться»,
// «➡️ Следующая». Ответ бота — варианты (своя страница), вопрос (поле текста) или итог (лист снизу). ──
function drawJobActs(job) {
  const L = job.labels ?? {};
  const signed = Boolean(app?.initData);
  const next = tab === "list" && opened.length === 1 ? listIds[listIds.indexOf(job.id) + 1] : undefined;
  el("jobActs").replaceChildren(
    ...(job.route ? [field(L.route, "", () => openOut(job.route))] : []),
    ...(signed && L.question ? [field(L.question, "", () => vact(job, { act: "question" }))] : []),
    ...(signed && L.dislike ? [field(L.dislike, "", () => vact(job, { act: "dislike" }))] : []),
    ...(signed && L.report ? [field(L.report, "", () => vact(job, { act: "report" }))] : []),
    ...(next && L.next ? [field(L.next, "", () => { opened.length = 0; openJob(next); })] : []),
  );
  el("jobActs").hidden = el("jobActs").children.length === 0;
}

async function postVact(body) {
  const response = await fetch(`${API}?vact=1`, { method: "POST", body: JSON.stringify({ initData: app.initData, lang, ...body }) });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

async function vact(job, body) {
  let answer;
  try {
    answer = await postVact({ id: job.id, ...body });
  } catch {
    return sheet(text.fail);
  }
  if (answer.group) return groupSheet(answer, () => vact(job, { ...body, recheck: true }));
  if (answer.need === "profile") return sheet(answer.text, { label: answer.button, click: () => { closeSheet(); openTab("me"); } });
  if (answer.error) return fault(answer.error);
  if (answer.choices) {
    editPage(answer.text, "job");
    const button = answer.undo ? document.createElement("button") : null;
    if (button) {
      button.type = "button";
      button.className = "wide";
      button.textContent = answer.undo;
      button.addEventListener("click", () => { tap(); vact(job, { act: "undo" }); });
    }
    el("editOptions").replaceChildren(...answer.choices.map((c) => option(c.label, false, () => vact(job, { act: answer.next ?? "reason", value: c.code }))), ...(button ? [button] : []));
    return;
  }
  if (answer.ask) {
    editPage(answer.ask, "job");
    el("editArea").maxLength = answer.max;
    el("editArea").value = "";
    el("editArea").hidden = false;
    el("editSave").hidden = false;
    el("editSave").onclick = () => { tap(); vact(job, { act: "question", text: el("editArea").value }); };
    el("editArea").focus();
    return;
  }
  show("job");
  closeSheet();
  if (has("6.1")) app.HapticFeedback.notificationOccurred("success");
  sheet(answer.done, answer.profession ? { label: `✏️ ${form?.labels?.profession ?? ""}`.trim(), click: editMyProfession } : null);
}

// «✏️ Профессия» после «💼 Не та работа» (v754 бота) — правка профессии во вкладке «Я».
async function editMyProfession() {
  closeSheet();
  tab = "me";
  await loadForm();
  if (form?.labels) editProfession("profession", form.labels.profession);
}

async function openJob(id) {
  opened.push(id);
  show("job");
  el("jobError").hidden = true;
  el("jobBody").hidden = true;
  try {
    const response = await fetch(`${API}?job=${encodeURIComponent(id)}&lang=${lang}`);
    if (response.status === 404) throw new Error(text.gone);
    if (!response.ok) throw new Error(text.fail);
    const job = await response.json();
    drawJob(job);
    drawJobActs(job);
    el("jobBody").hidden = false;
  } catch (error) {
    el("jobError").textContent = error.message === text.gone ? text.gone : text.fail;
    el("jobError").hidden = false;
  }
}

function back() {
  tap();
  if (!el("editView").hidden) return show(editFrom);
  opened.pop();
  if (opened.length > 0) openJob(opened.pop());
  else show(tab);
}

// «📤 Поделиться»: в Telegram 8.0+ — готовая карточка вакансии в выбранный чат (бот готовит её по подписи, ?share); ниже — ссылка в чат.
async function share(job) {
  const plain = `https://t.me/share/url?url=${encodeURIComponent(`${SITE}/v${job.id}`)}&text=${encodeURIComponent(`${job.title} · ${job.salary}`)}`;
  if (!has("8.0")) {
    if (app?.initData) app.openTelegramLink(plain);
    else window.open(plain, "_blank", "noopener");
    return;
  }
  try {
    const response = await fetch(`${API}?share=1`, { method: "POST", body: JSON.stringify({ initData: app.initData, id: job.id, lang }) });
    const prepared = await response.json();
    if (!response.ok || !prepared.id) throw new Error(String(response.status));
    app.shareMessage(prepared.id);
  } catch {
    app.showAlert(text.fail);
  }
}

el("q").addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(() => { state.q = el("q").value.trim().toLowerCase(); reload(); }, 400);
});
el("more").addEventListener("click", () => { state.page += 1; load(true); });
el("back").addEventListener("click", back);
el("sheetClose").addEventListener("click", () => { tap(); closeSheet(); });
for (const name of ["list", "map", "apps", "me"]) el(`tab-${name}`).addEventListener("click", () => openTab(name));
if (has("6.1")) app.BackButton.onClick(back);

// Значок JobRadar на главном экране телефона — есть только в Telegram 8.0+ (ниже 8.0 checkHomeScreenStatus бросает WebAppMethodUnsupported).
if (has("8.0")) {
  app.checkHomeScreenStatus((status) => {
    if (status !== "missed") return;
    el("home").textContent = text.home;
    el("home").hidden = false;
    el("home").addEventListener("click", () => app.addToHomeScreen());
  });
}

// Знакомство — один раз на человека (отметка «intro» в CloudStorage Telegram); вне Telegram и в старом Telegram — без него.
let introAsked = false;
function intro(total) {
  if (introAsked || !keeps()) return;
  introAsked = true;
  app.CloudStorage.getItem("intro", (error, value) => { if (!error && !value) showIntro(total); });
}

function showIntro(total) {
  const words = INTRO[lang];
  const slides = words.slides.map(([icon, title, body]) => [icon, title, total === null ? body.replace(/\s*[^.]*\{n\}\./, "") : body.replace("{n}", total.toLocaleString("ru-RU").replace(/\u00a0/g, " "))]);
  let at = 0;
  let timer = null;
  el("introBars").replaceChildren(...slides.map(() => { const bar = document.createElement("span"); bar.append(document.createElement("i")); return bar; }));
  const done = () => {
    clearTimeout(timer);
    app.CloudStorage.setItem("intro", "1");
    el("intro").classList.add("gone");
    setTimeout(() => { el("intro").hidden = true; }, 350);
  };
  const go = (i) => {
    if (i >= slides.length) return done();
    at = Math.max(0, i);
    const [icon, title, body] = slides[at];
    el("introIcon").textContent = icon;
    el("introTitle").textContent = title;
    el("introText").textContent = body;
    el("introNext").textContent = at === slides.length - 1 ? words.start : words.next;
    [...el("introBars").children].forEach((bar, n) => { bar.className = n < at ? "done" : n === at ? "now" : ""; });
    for (const id of ["introTitle", "introText", "introIcon"]) animate(el(id), "rise");
    clearTimeout(timer);
    timer = setTimeout(() => go(at + 1), 5000); // как истории: полоска заполняется за 5 с, потом следующий экран
  };
  el("introNext").onclick = () => { tap(); go(at + 1); };
  el("introSkip").onclick = () => { tap(); done(); };
  el("intro").onclick = (event) => { if (event.target === el("intro")) go(event.clientX < window.innerWidth / 3 ? at - 1 : at + 1); };
  el("intro").hidden = false;
  go(0);
}

// Telegram 8.0+: вернулись в приложение из чата (прислали резюме, дали номер, ответили боту) — свежие «Отклики» и анкета на открытой
// вкладке. Новую анкету, которую человек ещё заполняет здесь, не трогаем.
if (has("8.0")) {
  app.onEvent("activated", () => {
    me = null;
    if (!el("appsView").hidden) loadMe();
    if (!el("meView").hidden && !creating) loadForm();
  });
}

// Telegram 7.0+: «Настройки» в меню «⋮» самого Telegram — вкладка «Я», раздел «⚙️ Опции» (как у Spru: настройки в меню приложения).
if (has("7.0")) {
  app.SettingsButton.show();
  app.SettingsButton.onClick(async () => {
    tab = "me";
    opened.length = 0;
    show("me");
    await loadForm(); // один запрос анкеты (openTab загрузил бы её ещё раз)
    if (!el("optsHead").hidden) el("optsHead").scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

show("list");
recall(reload);
if (asked.get("tab") === "me") openTab("me"); // после смены языка — назад во вкладку «Я»
