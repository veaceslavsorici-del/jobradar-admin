// Страницы вакансий для Google (владелец 09.12: «сделай страницы для Google»; MINIAPP_SPEC шаг 4 в репозитории бота).
// Раз в сутки задача GitHub (.github/workflows/site.yml) берёт у бота ?site=1 — все вакансии Молдовы без контактов — и пишет готовый HTML:
// ru/ и ro/ — «вся Молдова», город, «профессия + город»; sitemap.xml. Скриптов на страницах нет (Google читает готовый текст).
// «🔥 Откликнуться» — ссылка в бот jobradar.md/v<id>_w (бот считает: сайт); «Открыть JobRadar» — jobradar.md/src_web.
// Тексты вакансий приходят с чужих сайтов — всё выводится через esc().

export const BASE = "https://veaceslavsorici-del.github.io/jobradar-admin/";
const PATH = "/jobradar-admin/";
const FEED = "https://grgsfcutzcyflnqogkbj.supabase.co/functions/v1/bright-worker?site=1";
const BOT = "https://jobradar.md/";
export const LANGS = ["ru", "ro"] as const;
type Lang = typeof LANGS[number];
type Both = Record<Lang, string>;
export type Item = { id: number; title: Both; company: string; salary: Both; type: Both; place: string; prof: string | null; sphere: string; date: string };
export type Feed = { items: Item[]; places: Record<string, Both>; professions: Record<string, Both>; spheres: Record<string, Both> };

// Своя страница — у каждого города с вакансиями (человеку из Бричан нужна и одна вакансия; владелец 09.12, снимок списка городов:
// «Исправь» — города с 1–2 вакансиями стояли текстом без ссылки) и у профессии в городе от 3 (меньше — тонкая страница, Google таких
// не любит; её вакансии — на странице города). В списках — только то, у чего есть страница: каждая строка нажимается.
const PAGE_MIN = 3;
const CITY_LIST = 60; // вакансий на странице города и «всей Молдовы» (новые первыми)
const PROF_LIST = 120;
const LINKS = 40; // ссылок «другие профессии» / «в других городах»
const REMOTE = "remote";

const T = {
  ru: {
    jobs: (n: number) => `${num(n)} ${plural(n, "вакансия", "вакансии", "вакансий")}`,
    moldova: "Работа в Молдове",
    place: (p: string, code: string) => code === REMOTE ? "Удалённая работа" : `Работа в городе ${p}`,
    profPlace: (prof: string, p: string, code: string) => code === REMOTE ? `${prof} — удалённая работа` : `${prof} — работа в городе ${p}`,
    cos: (list: string[]) => list.length ? ` — ${list.join(", ")} и другие` : "",
    tail: "Откликнуться и получать новые вакансии — бесплатно в Telegram-боте 📡 JobRadar.",
    fresh: "Новая вакансия",
    cta: "📡 Новые вакансии — сразу в Telegram: бот JobRadar сам пришлёт подходящие, бесплатно.",
    ctaBtn: "Открыть JobRadar",
    apply: "🔥 Откликнуться",
    cities: "Города",
    profs: "Профессии",
    latest: "Свежие вакансии",
    otherPlaces: (prof: string) => `${prof} в других городах`,
    otherProfs: (p: string) => `Другие профессии — ${p}`,
    foot: "📡 JobRadar — вакансии Молдовы в Telegram. Контакты компании — в боте, после «🔥 Откликнуться».",
    home: "Молдова",
    months: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
  },
  ro: {
    jobs: (n: number) => `${num(n)} ${n === 1 ? "post vacant" : n % 100 >= 1 && n % 100 <= 19 ? "posturi vacante" : "de posturi vacante"}`,
    moldova: "Locuri de muncă în Moldova",
    place: (p: string, code: string) => code === REMOTE ? "Lucru la distanță" : `Locuri de muncă în ${p}`,
    profPlace: (prof: string, p: string, code: string) => code === REMOTE ? `${prof} — lucru la distanță` : `${prof} — locuri de muncă în ${p}`,
    cos: (list: string[]) => list.length ? ` — ${list.join(", ")} și alții` : "",
    tail: "Aplicați și primiți posturi noi gratuit în botul Telegram 📡 JobRadar.",
    fresh: "Post nou",
    cta: "📡 Posturi noi — direct în Telegram: botul JobRadar vă trimite singur ce vi se potrivește, gratuit.",
    ctaBtn: "Deschide JobRadar",
    apply: "🔥 Aplică",
    cities: "Orașe",
    profs: "Profesii",
    latest: "Posturi noi",
    otherPlaces: (prof: string) => `${prof} în alte orașe`,
    otherProfs: (p: string) => `Alte profesii — ${p}`,
    foot: "📡 JobRadar — locuri de muncă din Moldova în Telegram. Contactele companiei — în bot, după „🔥 Aplică”.",
    home: "Moldova",
    months: ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"],
  },
};

export function esc(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function num(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function plural(n: number, one: string, few: string, many: string): string {
  const d = n % 10, h = n % 100;
  return d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
}

function day(lang: Lang, date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return `${d} ${T[lang].months[m - 1]} ${y}`;
}

// Адрес страницы профессии — код профессии латиницей («it.developer» → «it-developer»).
export function slug(code: string): string {
  return code.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function newestFirst(a: Item, b: Item): number {
  return b.date.localeCompare(a.date) || b.id - a.id;
}

function topCompanies(items: Item[]): string[] {
  const counts = new Map<string, number>();
  for (const v of items) if (v.company) counts.set(v.company, (counts.get(v.company) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3).map(([name]) => name);
}

type Page = { path: string; lastmod: string; html: string };

function layout(lang: Lang, path: string, title: string, companies: string[], crumbs: [string, string][], body: string): string {
  const other = (l: Lang) => `${BASE}${l}${path.slice(2)}`;
  const t = T[lang];
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'">
<title>${esc(title)} | JobRadar</title>
<meta name="description" content="${esc(`${title}${t.cos(companies)}. ${t.tail}`)}">
<link rel="canonical" href="${other(lang)}">
<link rel="alternate" hreflang="ru" href="${other("ru")}">
<link rel="alternate" hreflang="ro" href="${other("ro")}">
<link rel="alternate" hreflang="x-default" href="${other("ro")}">
<link rel="stylesheet" href="${PATH}site.v1.css">
</head>
<body>
<header><a class="logo" href="${PATH}${lang}/">📡 JobRadar</a><a class="lang" href="${PATH}${lang === "ru" ? "ro" : "ru"}${path.slice(2)}">${lang === "ru" ? "RO" : "RU"}</a></header>
<nav class="crumbs">${crumbs.map(([href, label]) => href ? `<a href="${href}">${esc(label)}</a>` : `<span>${esc(label)}</span>`).join(" › ")}</nav>
<main>
<h1>${esc(title)}</h1>
${body}
</main>
<footer>${esc(t.foot)}</footer>
</body>
</html>
`;
}

function cta(lang: Lang): string {
  return `<div class="cta"><p>${esc(T[lang].cta)}</p><a class="btn" href="${BOT}src_web" rel="nofollow">${esc(T[lang].ctaBtn)}</a></div>`;
}

function jobList(lang: Lang, items: Item[]): string {
  return `<ul class="jobs">${items.map((v) => `
<li class="job"><h3>${esc(v.title[lang])}</h3>${v.company ? `<p class="co">${esc(v.company)}</p>` : ""}${v.salary[lang] ? `<p class="salary">${esc(v.salary[lang])}</p>` : ""}<p class="meta">${esc(v.type[lang])} · ${esc(day(lang, v.date))}</p><a class="apply" href="${BOT}v${v.id}_w" rel="nofollow">${esc(T[lang].apply)}</a></li>`).join("")}
</ul>`;
}

function links(title: string, rows: [string, string, number][]): string {
  if (rows.length === 0) return "";
  return `<h2>${esc(title)}</h2><ul class="links">${rows.map(([href, label, n]) => `<li><a href="${href}">${esc(label)} <span>${n}</span></a></li>`).join("")}</ul>`;
}

function countBy<K>(items: Item[], key: (v: Item) => K): Map<K, Item[]> {
  const map = new Map<K, Item[]>();
  for (const v of items) {
    const list = map.get(key(v));
    if (list) list.push(v);
    else map.set(key(v), [v]);
  }
  return map;
}

export function buildSite(feed: Feed): Page[] {
  const items = [...feed.items].sort(newestFirst);
  const byPlace = countBy(items, (v) => v.place);
  const profPage = (place: string, prof: string) => (byPlace.get(place) ?? []).filter((v) => v.prof === prof).length >= PAGE_MIN;
  const placesSorted = [...byPlace].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  const pages: Page[] = [];

  for (const lang of LANGS) {
    const t = T[lang];
    const placeName = (code: string) => feed.places[code][lang];
    const profName = (code: string) => feed.professions[code][lang];
    const home: [string, string] = [`${PATH}${lang}/`, t.home];

    // Вся Молдова: города и свежие вакансии.
    pages.push({
      path: `${lang}/index.html`,
      lastmod: items[0].date,
      html: layout(lang, `${lang}/`, `${t.moldova} — ${t.jobs(items.length)}`,
        topCompanies(items), [["", t.home]],
        `<p class="fresh">${esc(t.fresh)}: ${esc(day(lang, items[0].date))}</p>${cta(lang)}` +
          links(t.cities, placesSorted.map(([code, list]) => [`${PATH}${lang}/${code}/`, placeName(code), list.length])) +
          `<h2>${esc(t.latest)}</h2>${jobList(lang, items.slice(0, CITY_LIST))}`),
    });

    for (const [place, list] of placesSorted) {
      const where = t.place(placeName(place), place);
      const profs = [...countBy(list.filter((v) => v.prof), (v) => v.prof!)].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
      pages.push({
        path: `${lang}/${place}/index.html`,
        lastmod: list[0].date,
        html: layout(lang, `${lang}/${place}/`, `${where} — ${t.jobs(list.length)}`,
          topCompanies(list), [home, ["", placeName(place)]],
          // Сначала вакансии, потом профессии (владелец 09.12: «да» — у Кишинёва ~120 профессий стояли 4 экрана до первой вакансии).
          `<p class="fresh">${esc(t.fresh)}: ${esc(day(lang, list[0].date))}</p>${cta(lang)}` +
            `<h2>${esc(t.latest)}</h2>${jobList(lang, list.slice(0, CITY_LIST))}` +
            links(t.profs, profs.filter(([prof]) => profPage(place, prof)).map(([prof, of]) => [`${PATH}${lang}/${place}/${slug(prof)}.html`, profName(prof), of.length]))),
      });

      for (const [prof, of] of profs.filter(([prof]) => profPage(place, prof))) {
        const title = t.profPlace(profName(prof), placeName(place), place);
        const elsewhere = placesSorted.filter(([code]) => code !== place && profPage(code, prof))
          .map(([code, l]): [string, string, number] => [`${PATH}${lang}/${code}/${slug(prof)}.html`, placeName(code), l.filter((v) => v.prof === prof).length]);
        const nearby = profs.filter(([p]) => p !== prof && profPage(place, p)).slice(0, LINKS)
          .map(([p, l]): [string, string, number] => [`${PATH}${lang}/${place}/${slug(p)}.html`, profName(p), l.length]);
        pages.push({
          path: `${lang}/${place}/${slug(prof)}.html`,
          lastmod: of[0].date,
          html: layout(lang, `${lang}/${place}/${slug(prof)}.html`, `${title}: ${t.jobs(of.length)}`,
            topCompanies(of),
            [home, [`${PATH}${lang}/${place}/`, placeName(place)], ["", profName(prof)]],
            `<p class="fresh">${esc(t.fresh)}: ${esc(day(lang, of[0].date))}</p>${cta(lang)}${jobList(lang, of.slice(0, PROF_LIST))}` +
              links(t.otherPlaces(profName(prof)), elsewhere.slice(0, LINKS)) + links(t.otherProfs(placeName(place)), nearby)),
        });
      }
    }
  }
  return pages;
}

export function sitemap(pages: Page[]): string {
  const url = (p: Page) => `${BASE}${p.path.replace(/index\.html$/, "")}`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `<url><loc>${url(p)}</loc><lastmod>${p.lastmod}</lastmod></url>`).join("\n")}
</urlset>
`;
}

// Запуск: deno run --allow-net --allow-read --allow-write site/build.ts — из корня репозитория. Прежние ru/ и ro/ стираются целиком:
// страница города или профессии, где вакансий не осталось, исчезает (и из карты сайта).
if (import.meta.main) {
  const res = await fetch(FEED);
  if (!res.ok) throw new Error(`бот ответил ${res.status}`);
  const feed: Feed = await res.json();
  if (feed.items.length < 100) throw new Error(`слишком мало вакансий: ${feed.items.length} — не перезаписываю страницы`);
  const pages = buildSite(feed);
  for (const lang of LANGS) await Deno.remove(lang, { recursive: true }).catch((e) => { if (!(e instanceof Deno.errors.NotFound)) throw e; });
  for (const page of pages) {
    await Deno.mkdir(page.path.split("/").slice(0, -1).join("/"), { recursive: true });
    await Deno.writeTextFile(page.path, page.html);
  }
  await Deno.writeTextFile("sitemap.xml", sitemap(pages));
  console.log(`страниц: ${pages.length}, вакансий: ${feed.items.length}`);
}
