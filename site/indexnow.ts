// Сообщить Bing и Яндексу (IndexNow) об изменённых страницах вакансий. Ключ — открытый по правилам IndexNow: файл <ключ>.txt лежит в корне
// сайта (каталог /jobradar-admin/ — сообщать можно только адреса внутри него). Google IndexNow не читает — он находит страницы по ссылкам
// и карте сайта. Запуск: CHANGED="ru/chisinau/index.html ro/…" deno run --allow-net=api.indexnow.org --allow-env=CHANGED site/indexnow.ts
import { BASE } from "./build.ts";

export const KEY = "3c32cbfc554aed6ab020885d9f861115";

export function pageUrls(changed: string): string[] {
  return changed.split(/\s+/).filter((path) => /^(ru|ro)\/.*\.html$/.test(path)).map((path) => `${BASE}${path.replace(/index\.html$/, "")}`);
}

if (import.meta.main) {
  const urlList = pageUrls(Deno.env.get("CHANGED") ?? "").slice(0, 10000);
  if (urlList.length === 0) Deno.exit(0);
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(BASE).host, key: KEY, keyLocation: `${BASE}${KEY}.txt`, urlList }),
  });
  console.log(`IndexNow: ${res.status}, адресов: ${urlList.length}`);
  if (!res.ok && res.status !== 202) throw new Error(`IndexNow ответил ${res.status}: ${await res.text()}`);
}
