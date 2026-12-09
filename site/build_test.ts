// Страницы вакансий для Google (site/build.ts). Ловит: название или компания с чужого сайта попадают в страницу как код (скрипт, тег);
// у страницы скрипт или нет запрета скриптов; тонкая страница профессии (меньше 3 вакансий), город без своей страницы, строка списка без
// ссылки (владелец 09.12: «Бричаны 1» не нажимались) или ссылка на страницу, которой нет; «Откликнуться» без
// метки сайта (_w) — бот не посчитает; неверное число в заголовке («5 вакансия»); ru и ro страницы не ссылаются друг на друга; карта сайта
// без какой-то страницы.
import { BASE, buildSite, esc, sitemap, slug, type Feed, type Item } from "./build.ts";

function eq(a: unknown, b: unknown, note = "") { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error(`${note ? note + ": " : ""}\n${x}\n!==\n${y}`); }
function assert(c: unknown, msg = "assert failed"): asserts c { if (!c) throw new Error(msg); }

const both = (ru: string, ro = ru) => ({ ru, ro });
let next = 1;
const job = (place: string, prof: string | null, extra: Partial<Item> = {}): Item => ({
  id: next++, title: both("Повар", "Bucătar"), company: "Linella", salary: both("12 000–15 000 лей/мес", "12 000–15 000 lei/lună"),
  type: both("Постоянная работа", "Loc de muncă permanent"), place, prof, sphere: "restaurants", date: "2026-12-08", ...extra,
});
const feedOf = (items: Item[]): Feed => ({
  items,
  places: { chisinau: both("Кишинёв", "Chișinău"), balti: both("Бельцы", "Bălți"), remote: both("Удалённо", "La distanță") },
  professions: { cook: both("Повар", "Bucătar"), "it.developer": both("Программист", "Programator / Software Engineer") },
  spheres: { restaurants: both("Рестораны", "Restaurante") },
});
const page = (pages: ReturnType<typeof buildSite>, path: string) => {
  const found = pages.find((p) => p.path === path);
  assert(found, `нет страницы ${path}; есть: ${pages.map((p) => p.path).join(", ")}`);
  return found.html;
};

Deno.test("сайт 1. чужой текст — только текстом: скрипт и тег из названия и компании экранированы; скриптов на страницах нет, запрет скриптов есть", () => {
  const evil = job("chisinau", "cook", { title: both("<script>alert(1)</script>"), company: `"><img src=x onerror=alert(2)>` });
  const pages = buildSite(feedOf([evil, job("chisinau", "cook"), job("chisinau", "cook")]));
  for (const p of pages) {
    assert(!/<script/i.test(p.html) && !/<img/i.test(p.html), `${p.path}: чужой тег на странице`);
    assert(p.html.includes(`content="default-src 'none'; style-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'"`), `${p.path}: нет запрета скриптов`);
  }
  assert(page(pages, "ru/chisinau/cook.html").includes("&lt;script&gt;alert(1)&lt;/script&gt;"), "название показано текстом");
  eq(esc(`a&b<c>"d'`), "a&amp;b&lt;c&gt;&quot;d&#39;");
});

Deno.test("сайт 2. страница — у каждого города и у «профессии + город» от 3; в списках только ссылки на свои страницы; «Откликнуться» — v<id>_w", () => {
  next = 100;
  const items = [
    job("chisinau", "cook"), job("chisinau", "cook"), job("chisinau", "cook"), // 3 повара — своя страница
    job("chisinau", "it.developer", { title: both("Frontend developer") }), // 1 программист — без страницы
    job("balti", "cook"), job("balti", "cook"), // Бельцы: 2 вакансии — страница города есть, страницы «Повар, Бельцы» нет
  ];
  const pages = buildSite(feedOf(items));
  eq(pages.map((p) => p.path).sort(), ["ro/balti/index.html", "ro/chisinau/cook.html", "ro/chisinau/index.html", "ro/index.html",
    "ru/balti/index.html", "ru/chisinau/cook.html", "ru/chisinau/index.html", "ru/index.html"]);
  const city = page(pages, "ru/chisinau/index.html");
  assert(city.includes(`<li><a href="/jobradar-admin/ru/chisinau/cook.html">Повар <span>3</span></a></li>`), "профессия с 3 — ссылкой");
  assert(!city.includes(`>Программист <span>`), "профессии с 1 нет в списке (страницы нет)");
  assert(city.includes(`<h3>Frontend developer</h3>`), "её вакансия — на странице города");
  assert(city.indexOf(`<ul class="jobs">`) < city.indexOf(`<ul class="links">`), "на странице города вакансии — до списка профессий");
  const home = page(pages, "ru/index.html");
  assert(home.includes(`<li><a href="/jobradar-admin/ru/balti/">Бельцы <span>2</span></a></li>`), "город с 2 — ссылкой на свою страницу");
  assert(!page(pages, "ru/balti/index.html").includes(`<ul class="links">`), "в Бельцах профессий со своей страницей нет — списка нет");
  for (const p of pages) {
    for (const li of p.html.match(/<ul class="links">.*?<\/ul>/gs)?.join("").match(/<li>.*?<\/li>/g) ?? []) {
      assert(li.startsWith("<li><a href="), `${p.path}: строка списка без ссылки: ${li}`);
      const href = li.match(/href="\/jobradar-admin\/(.*?)"/)![1].replace(/\/$/, "/index.html");
      assert(pages.some((q) => q.path === href), `${p.path}: ссылка на страницу, которой нет: ${href}`);
    }
  }
  assert(page(pages, "ru/chisinau/cook.html").includes(`href="https://jobradar.md/v100_w"`), "отклик — ссылка в бот с меткой сайта");
  assert(home.includes(`href="https://jobradar.md/src_web"`), "кнопка «Открыть JobRadar» — с меткой сайта");
  eq(slug("it.developer"), "it-developer");
});

Deno.test("сайт 3. заголовки: число и слово (ru 1/3/5/21, ro 1/3/20), удалённая работа; ru и ro ссылаются друг на друга", () => {
  const titled = (n: number) => buildSite(feedOf(Array.from({ length: n }, () => job("chisinau", "cook"))));
  const title = (pages: ReturnType<typeof buildSite>, path: string) => page(pages, path).match(/<title>(.*?)<\/title>/)![1];
  eq([3, 5, 21].map((n) => title(titled(n), "ru/chisinau/cook.html")),
    ["Повар — работа в городе Кишинёв: 3 вакансии | JobRadar", "Повар — работа в городе Кишинёв: 5 вакансий | JobRadar", "Повар — работа в городе Кишинёв: 21 вакансия | JobRadar"]);
  eq([3, 20].map((n) => title(titled(n), "ro/chisinau/cook.html")),
    ["Bucătar — locuri de muncă în Chișinău: 3 posturi vacante | JobRadar", "Bucătar — locuri de muncă în Chișinău: 20 de posturi vacante | JobRadar"]);
  const remote = buildSite(feedOf([job("remote", "cook"), job("remote", "cook"), job("remote", "cook"), job("chisinau", null)]));
  eq(title(remote, "ru/remote/index.html"), "Удалённая работа — 3 вакансии | JobRadar");
  eq(title(remote, "ru/index.html"), "Работа в Молдове — 4 вакансии | JobRadar");
  eq(title(remote, "ro/index.html").startsWith("Locuri de muncă în Moldova — 4 posturi vacante"), true);
  const html = page(titled(3), "ru/chisinau/cook.html");
  for (const tag of [
    `<link rel="canonical" href="${BASE}ru/chisinau/cook.html">`,
    `<link rel="alternate" hreflang="ro" href="${BASE}ro/chisinau/cook.html">`,
    `<a class="lang" href="/jobradar-admin/ro/chisinau/cook.html">RO</a>`,
  ]) assert(html.includes(tag), `нет ${tag}`);
});

Deno.test("сайт 4. карта сайта — все страницы, адрес папки без index.html, дата — самой новой вакансии страницы", () => {
  const items = [job("chisinau", "cook", { date: "2026-12-01" }), job("chisinau", "cook", { date: "2026-12-07" }), job("chisinau", "cook", { date: "2026-12-03" })];
  const pages = buildSite(feedOf(items));
  const xml = sitemap(pages);
  eq((xml.match(/<url>/g) ?? []).length, pages.length);
  assert(xml.includes(`<url><loc>${BASE}ru/chisinau/</loc><lastmod>2026-12-07</lastmod></url>`), xml);
  assert(xml.includes(`<url><loc>${BASE}ro/chisinau/cook.html</loc><lastmod>2026-12-07</lastmod></url>`), xml);
});

Deno.test("сайт 5. IndexNow: только страницы ru/ и ro/, папка — без index.html; ключ лежит файлом в корне сайта", async () => {
  const { KEY, pageUrls } = await import("./indexnow.ts");
  eq(pageUrls("ru/chisinau/index.html ro/chisinau/cook.html sitemap.xml index.html "),
    [`${BASE}ru/chisinau/`, `${BASE}ro/chisinau/cook.html`]);
  eq(await Deno.readTextFile(`${KEY}.txt`), KEY);
});
