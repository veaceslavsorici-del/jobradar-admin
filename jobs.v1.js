// Мини-приложение JobRadar «Поиск» (F88 шаг 1, docs/MINIAPP_SPEC.md в хранилище бота). Данные — GET ?jobs=1 функции бота: только публичные
// поля вакансий (без телефонов и почт). Нажатие карточки открывает вакансию в боте (там «🔥 Откликнуться» и номер). Вывод — только textContent,
// на устройстве ничего не хранится.
const API = "https://grgsfcutzcyflnqogkbj.supabase.co/functions/v1/bright-worker?jobs=1";
const BOT = "https://t.me/Work_Radar_MD_Bot";
const TEXT = {
  ru: { title: "📡 Работа в Молдове", count: "Открытых вакансий: {n}", q: "🔎 Профессия или компания", all: "📍 Все города", min: "💰 От 12 000", part: "⏱ Подработка", noexp: "🎓 Без опыта", more: "➕ Ещё", empty: "Ничего не нашлось — уберите фильтр или напишите иначе.", fail: "⚠️ Не удалось загрузить. Попробуйте ещё раз.", home: "📲 Добавить на главный экран" },
  ro: { title: "📡 Lucru în Moldova", count: "Posturi deschise: {n}", q: "🔎 Profesie sau companie", all: "📍 Toate orașele", min: "💰 De la 12 000", part: "⏱ Part-time", noexp: "🎓 Fără experiență", more: "➕ Mai mult", empty: "Nu s-a găsit nimic — scoateți filtrul sau scrieți altfel.", fail: "⚠️ Nu s-a încărcat. Încercați din nou.", home: "📲 Adaugă pe ecranul principal" },
  en: { title: "📡 Jobs in Moldova", count: "Open jobs: {n}", q: "🔎 Profession or company", all: "📍 All cities", min: "💰 From 12 000", part: "⏱ Part-time", noexp: "🎓 No experience", more: "➕ More", empty: "Nothing found — remove a filter or try other words.", fail: "⚠️ Could not load. Please try again.", home: "📲 Add to home screen" },
};
const app = window.Telegram?.WebApp;
const code = String(app?.initDataUnsafe?.user?.language_code ?? navigator.language ?? "ru").slice(0, 2);
const lang = code === "ro" || code === "mo" ? "ro" : code === "en" ? "en" : "ru";
const text = TEXT[lang];
const el = (id) => document.getElementById(id);
const state = { city: "", min: false, part: false, noexp: false, q: "", page: 0 };
let timer = null;
// Подпись Telegram — только с первым запросом: бот проверяет её и один раз в сутки считает человека в строке сводки «📱 Приложение «Поиск»»
// (v1010 бота). Вне Telegram подписи нет — открытие не считается.
let signed = app?.initData ?? "";

document.documentElement.lang = lang;
el("title").textContent = text.title;
el("q").placeholder = text.q;
el("more").textContent = text.more;
app?.ready();
app?.expand();

function chip(label, on, click) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.classList.toggle("on", on);
  button.addEventListener("click", click);
  return button;
}

function drawChips() {
  el("chips").replaceChildren(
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
  el("cities").hidden = cities.length === 0;
}

function open(id) {
  const link = `${BOT}?start=v${id}_m`; // _m — нажали в приложении (v1010 бота)
  if (app?.openTelegramLink) app.openTelegramLink(link);
  else location.href = link;
}

function card(job) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "card";
  const title = document.createElement("b");
  title.textContent = `${job.sphere} ${job.title}`;
  const salary = document.createElement("div");
  salary.className = "salary";
  salary.textContent = `💰 ${job.salary}`;
  const meta = document.createElement("div");
  meta.className = "meta";
  meta.textContent = [job.company && `🏢 ${job.company}`, `📍 ${job.city}`, job.type].filter(Boolean).join(" · ");
  button.append(title, salary, meta);
  button.addEventListener("click", () => open(job.id));
  return button;
}

async function load(append) {
  const params = new URLSearchParams({ lang, page: String(state.page) });
  if (state.city) params.set("city", state.city);
  if (state.min) params.set("min", "12000");
  if (state.part) params.set("type", "part_time");
  if (state.noexp) params.set("noexp", "1");
  if (state.q) params.set("q", state.q);
  if (signed) params.set("tg", signed);
  signed = "";
  el("more").disabled = true;
  try {
    const response = await fetch(`${API}&${params}`);
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    if (!append) el("list").replaceChildren();
    el("list").append(...data.items.map(card));
    el("count").textContent = text.count.replace("{n}", String(data.total));
    el("empty").textContent = text.empty;
    el("empty").hidden = data.total > 0;
    el("more").hidden = !data.more;
    if (!append) drawCities(data.cities);
  } catch {
    el("empty").textContent = text.fail;
    el("empty").hidden = false;
  } finally {
    el("more").disabled = false;
  }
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

el("q").addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(() => { state.q = el("q").value.trim().toLowerCase(); reload(); }, 400);
});
el("more").addEventListener("click", () => { state.page += 1; load(true); });

// Значок JobRadar на главном экране телефона — есть только в Telegram 8.0+. Ниже 8.0 (и в обычном браузере, где скрипт Telegram
// называет себя 6.0) checkHomeScreenStatus бросает WebAppMethodUnsupported — без этой проверки страница падала до списка вакансий.
if (app?.isVersionAtLeast("8.0")) {
  app.checkHomeScreenStatus((status) => {
    if (status !== "missed") return;
    el("home").textContent = text.home;
    el("home").hidden = false;
    el("home").addEventListener("click", () => app.addToHomeScreen());
  });
}

reload();
