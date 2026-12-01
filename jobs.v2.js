// Мини-приложение JobRadar (F88, docs/MINIAPP_SPEC.md в хранилище бота; макеты docs/miniapp/1_search.png, 2_vacancy.png, 3_replies.png).
// Вкладки: «🔎 Вакансии» (GET ?jobs=1, «📍 Рядом со мной» — &near), «🗺 Карта» (GET ?map=1, Leaflet + OpenStreetMap), «📨 Отклики» и «👤 Я»
// (POST ?me=1 с подписью Telegram — только свои данные). Вакансия — своя страница (GET ?job=<id>, без контактов: телефон и почта компании —
// в боте после номера человека, решение 11.11); «🔥 Откликнуться» ведёт в бот (v<id>_m). Вывод — только textContent, на устройстве ничего не
// хранится. Возможности Telegram — по версии приложения (isVersionAtLeast): весь экран, «На главный экран», место и «Поделиться» — 8.0,
// кнопка «Назад» и отдача — 6.1, без смахивания вниз — 7.7. Вне Telegram (браузер) — то же без них, «Отклики» и «Я» — только в Telegram.
const API = "https://grgsfcutzcyflnqogkbj.supabase.co/functions/v1/bright-worker";
const BOT = "https://t.me/Work_Radar_MD_Bot";
const SITE = "https://jobradar.md";
const TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TEXT = {
  ru: { title: "📡 Работа в Молдове", count: "Открытых вакансий: {n}", q: "🔎 Профессия или компания", all: "📍 Все города", near: "📍 Рядом со мной", min: "💰 От 12 000", part: "⏱ Подработка", noexp: "🎓 Без опыта", more: "➕ Ещё", empty: "Ничего не нашлось — уберите фильтр или напишите иначе.", fail: "⚠️ Не удалось загрузить. Попробуйте ещё раз.", home: "📲 Добавить на главный экран", nearNo: "📍 Место не получено — разрешите его Telegram и нажмите ещё раз.", km: "{km} км", map: "На карте ›", similar: "🔎 Похожие вакансии", apply: "🔥 Откликнуться", share: "📤 Поделиться", gone: "Вакансия уже закрыта.", back: "◀️ Назад", tabJobs: "Вакансии", tabMap: "Карта", tabApps: "Отклики", tabMe: "Я", mapCount: "На карте: {n} вакансий", open: "Открыть ›", appsTitle: "📨 Мои отклики", appsSub: "Видно, кто открыл и кто ответил", appsEmpty: "Откликов пока нет — выберите вакансию и нажмите «🔥 Откликнуться».", appsFoot: "📡 Новые подходящие вакансии бот пришлёт сам", meTitle: "👤 Я", meEmpty: "Анкеты пока нет — заполните её в боте за минуту.", edit: "✏️ Изменить в боте", radar: "📡 Мой радар", onlyTelegram: "Откройте приложение в Telegram — кнопка «📡 JobRadar» в боте." },
  ro: { title: "📡 Lucru în Moldova", count: "Posturi deschise: {n}", q: "🔎 Profesie sau companie", all: "📍 Toate orașele", near: "📍 Lângă mine", min: "💰 De la 12 000", part: "⏱ Part-time", noexp: "🎓 Fără experiență", more: "➕ Mai mult", empty: "Nu s-a găsit nimic — scoateți filtrul sau scrieți altfel.", fail: "⚠️ Nu s-a încărcat. Încercați din nou.", home: "📲 Adaugă pe ecranul principal", nearNo: "📍 Locul nu a fost primit — permiteți-l în Telegram și apăsați din nou.", km: "{km} km", map: "Pe hartă ›", similar: "🔎 Posturi similare", apply: "🔥 Aplică", share: "📤 Distribuie", gone: "Postul este deja închis.", back: "◀️ Înapoi", tabJobs: "Posturi", tabMap: "Hartă", tabApps: "Aplicări", tabMe: "Eu", mapCount: "Pe hartă: {n} posturi", open: "Deschide ›", appsTitle: "📨 Aplicările mele", appsSub: "Se vede cine a deschis și cine a răspuns", appsEmpty: "Încă nu ați aplicat — alegeți un post și apăsați «🔥 Aplică».", appsFoot: "📡 Posturile potrivite noi vi le trimite botul", meTitle: "👤 Eu", meEmpty: "Încă nu aveți profil — completați-l în bot într-un minut.", edit: "✏️ Modifică în bot", radar: "📡 Radarul meu", onlyTelegram: "Deschideți aplicația în Telegram — butonul «📡 JobRadar» din bot." },
  en: { title: "📡 Jobs in Moldova", count: "Open jobs: {n}", q: "🔎 Profession or company", all: "📍 All cities", near: "📍 Near me", min: "💰 From 12 000", part: "⏱ Part-time", noexp: "🎓 No experience", more: "➕ More", empty: "Nothing found — remove a filter or try other words.", fail: "⚠️ Could not load. Please try again.", home: "📲 Add to home screen", nearNo: "📍 No location — allow it in Telegram and tap again.", km: "{km} km", map: "On the map ›", similar: "🔎 Similar jobs", apply: "🔥 Apply", share: "📤 Share", gone: "This job is already closed.", back: "◀️ Back", tabJobs: "Jobs", tabMap: "Map", tabApps: "Applied", tabMe: "Me", mapCount: "On the map: {n} jobs", open: "Open ›", appsTitle: "📨 My applications", appsSub: "See who opened and who replied", appsEmpty: "No applications yet — pick a job and tap «🔥 Apply».", appsFoot: "📡 The bot sends new matching jobs by itself", meTitle: "👤 Me", meEmpty: "No profile yet — fill it in the bot in a minute.", edit: "✏️ Edit in the bot", radar: "📡 My radar", onlyTelegram: "Open the app in Telegram — the «📡 JobRadar» button in the bot." },
};
const app = window.Telegram?.WebApp;
const has = (version) => Boolean(app?.initData) && app.isVersionAtLeast(version); // только внутри Telegram
const code = String(app?.initDataUnsafe?.user?.language_code ?? navigator.language ?? "ru").slice(0, 2);
const lang = code === "ro" || code === "mo" ? "ro" : code === "en" ? "en" : "ru";
const text = TEXT[lang];
const el = (id) => document.getElementById(id);
const state = { city: "", min: false, part: false, noexp: false, q: "", page: 0, near: null };
const opened = []; // открытые вакансии по порядку: «Назад» из похожей — к прежней
let tab = "list"; // вкладка, к которой возвращает «Назад» со страницы вакансии
let timer = null;
let me = null; // ответ ?me — один раз на открытие (вкладки «Отклики» и «Я»)
let map = null;
// Подпись Telegram — только с первым запросом списка: бот проверяет её и один раз в сутки считает человека (v1010 бота).
let signed = app?.initData ?? "";

document.documentElement.lang = lang;
for (const [id, key] of [["title", "title"], ["more", "more"], ["apply", "apply"], ["share", "share"], ["back", "back"], ["appsTitle", "appsTitle"],
  ["appsSub", "appsSub"], ["appsFoot", "appsFoot"], ["meTitle", "meTitle"], ["edit", "edit"], ["radar", "radar"],
  ["tabJobs", "tabJobs"], ["tabMap", "tabMap"], ["tabApps", "tabApps"], ["tabMe", "tabMe"]]) el(id).textContent = text[key];
el("q").placeholder = text.q;
app?.ready();
app?.expand();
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
function show(view) {
  for (const name of ["list", "map", "apps", "me", "job"]) el(`${name}View`).hidden = name !== view;
  el("tabs").hidden = view === "job";
  for (const name of ["list", "map", "apps", "me"]) el(`tab-${name}`).classList.toggle("on", name === view);
  if (has("6.1")) {
    if (view === "job") app.BackButton.show();
    else app.BackButton.hide();
  }
  el("back").hidden = view !== "job" || has("6.1"); // в Telegram — его кнопка «Назад» вверху
  animate(el(`${view}View`), view === "job" ? "push" : "enter");
  if (view !== "job") animate(el(`tab-${view}`), "pop");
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
  if (name === "apps" || name === "me") loadMe();
}

// ── «🔎 Вакансии» ──
function drawChips() {
  el("chips").replaceChildren(
    chip(text.near, state.near !== null, toggleNear),
    chip(text.min, state.min, () => toggle("min")),
    chip(text.part, state.part, () => toggle("part")),
    chip(text.noexp, state.noexp, () => toggle("noexp")),
  );
}

function drawCities(cities) {
  el("cities").replaceChildren(
    chip(text.all, state.city === "", () => pickCity("")),
    ...cities.map((c) => chip(`${c.label} (${c.count})`, state.city === c.code, () => pickCity(c.code))),
  );
  el("cities").hidden = cities.length === 0 || state.near !== null;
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

async function load(append) {
  const params = new URLSearchParams({ jobs: "1", lang, page: String(state.page) });
  if (state.city && !state.near) params.set("city", state.city);
  if (state.near) params.set("near", `${state.near.lat},${state.near.lng}`);
  if (state.min) params.set("min", "12000");
  if (state.part) params.set("type", "part_time");
  if (state.noexp) params.set("noexp", "1");
  if (state.q) params.set("q", state.q);
  if (signed) params.set("tg", signed);
  signed = "";
  el("more").disabled = true;
  if (!append) el("list").replaceChildren(...skeleton());
  try {
    const response = await fetch(`${API}?${params}`);
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    if (!append) el("list").replaceChildren();
    el("list").append(...data.items.map(card));
    if (!append) countUp(el("count"), data.total, text.count);
    splashOff();
    el("empty").textContent = text.empty;
    el("empty").hidden = data.total > 0;
    el("more").hidden = !data.more;
    if (!append) drawCities(data.cities);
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
  drawChips();
  load(false);
}

function toggle(name) {
  state[name] = !state[name];
  reload();
}

function pickCity(city) {
  state.city = city;
  reload();
}

// «📍 Рядом со мной»: место — только по нажатию и только на этот запрос (на устройстве и у бота не хранится).
function toggleNear() {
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

// ── «📨 Отклики» и «👤 Я»: только свои данные, по подписи Telegram ──
async function loadMe() {
  if (!app?.initData) {
    for (const id of ["appsList", "meText"]) el(id).replaceChildren(tag(text.onlyTelegram, "muted"));
    return;
  }
  if (!me) {
    try {
      const response = await fetch(`${API}?me=1`, { method: "POST", body: JSON.stringify({ initData: app.initData, lang }) });
      if (!response.ok) throw new Error(String(response.status));
      me = await response.json();
    } catch {
      for (const id of ["appsList", "meText"]) el(id).replaceChildren(tag(text.fail, "muted"));
      return;
    }
  }
  drawApps(me.apps);
  el("meText").replaceChildren(tag(me.profile ?? text.meEmpty, me.profile ? "profile" : "muted"));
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
    body.append(title, company, steps);
    box.append(icon, body);
    box.addEventListener("click", () => { tap(); openJob(item.id); });
    return box;
  }));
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
  el("apply").onclick = () => { tap(); goLink(`${BOT}?start=v${job.id}_m`); }; // _m — нажали в приложении (v1010 бота)
  el("share").onclick = () => { tap(); share(job); };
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
    drawJob(await response.json());
    el("jobBody").hidden = false;
  } catch (error) {
    el("jobError").textContent = error.message === text.gone ? text.gone : text.fail;
    el("jobError").hidden = false;
  }
}

function back() {
  tap();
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
el("edit").addEventListener("click", () => { tap(); goLink(`${BOT}?start=edit`); }); // бот v1019: меню правки анкеты
el("radar").addEventListener("click", () => { tap(); goLink(`${BOT}?start=radar`); }); // бот v1019: экран «📡 Мой радар»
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

show("list");
reload();
