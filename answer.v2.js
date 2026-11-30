// Страница ответа компании кандидату (кнопки в письме-отклике JobRadar). Адрес: answer.html?k=<i|r|f>&t=<токен>&l=<ru|ro|en>.
// Ответ записывает только нажатие кнопки (POST): почтовые сканеры, открывающие ссылки из писем, ничего не меняют.
// v1005 бота (владелец 30.11: «Делаем всё», docs/AI_AGENT_PLAN.md фаза 1): у «Пригласить» — время собеседования (по Кишинёву) и адрес;
// «Без времени — позвоню сам» — прежний ответ. Время: завтра 10:00, завтра 15:00, ближайший будний день после завтра 10:00 или своё.
// Значения из адреса на страницу не выводятся; весь текст — из словаря ниже, только через textContent.
const API = "https://grgsfcutzcyflnqogkbj.supabase.co/functions/v1/bright-worker?answer=1";
const TEXT = {
  ru: {
    q: { i: "Пригласить кандидата на собеседование?", r: "Сообщить кандидату, что он не подходит?", f: "Сообщить кандидату, что вакансия уже закрыта?" },
    btn: { i: "📞 Да, пригласить", r: "❌ Да, не подходит", f: "🔒 Да, уже нашли" },
    note: "Кандидат сразу получит ваш ответ в боте JobRadar.",
    sent: { i: "✅ Кандидат узнал, что вы его приглашаете. Позвоните ему — номер в письме.", iMail: "✅ Кандидат узнал, что вы его приглашаете. Он напишет вам на почту.", r: "✅ Ответ отправлен кандидату.", f: "✅ Ответ отправлен кандидату." },
    done: "✅ Вы уже ответили этому кандидату.",
    gone: "⚠️ Ссылка больше не работает: кандидат удалил свои данные или ссылка неверная.",
    fail: "⚠️ Не получилось отправить ответ. Попробуйте ещё раз через минуту.",
    when: { pick: "Когда собеседование?", custom: "✏️ Своё время", place: "Адрес — если не тот, что в вакансии", go: "📅 Пригласить на собеседование", plain: "📞 Без времени — позвоню сам", tomorrow: "Завтра", sent: "✅ Кандидат получил приглашение: {when}. Его ответ придёт вам на почту.", bad: "⚠️ Это время не подходит: выберите время с 7:00 до 21:00, не дальше чем через 30 дней." },
    post: "Разместить свою вакансию в JobRadar — бесплатно",
  },
  ro: {
    q: { i: "Invitați candidatul la interviu?", r: "Îi spuneți candidatului că nu se potrivește?", f: "Îi spuneți candidatului că postul este deja ocupat?" },
    btn: { i: "📞 Da, invit", r: "❌ Da, nu se potrivește", f: "🔒 Da, am găsit deja" },
    note: "Candidatul primește răspunsul imediat în botul JobRadar.",
    sent: { i: "✅ Candidatul a aflat că îl invitați. Sunați-l — numărul este în scrisoare.", iMail: "✅ Candidatul a aflat că îl invitați. Vă va scrie pe e-mail.", r: "✅ Răspunsul a fost trimis candidatului.", f: "✅ Răspunsul a fost trimis candidatului." },
    done: "✅ Ați răspuns deja acestui candidat.",
    gone: "⚠️ Linkul nu mai funcționează: candidatul și-a șters datele sau linkul este greșit.",
    fail: "⚠️ Răspunsul nu a fost trimis. Încercați din nou peste un minut.",
    when: { pick: "Când este interviul?", custom: "✏️ Altă oră", place: "Adresa — dacă nu e cea din anunț", go: "📅 Invit la interviu", plain: "📞 Fără oră — sun eu", tomorrow: "Mâine", sent: "✅ Candidatul a primit invitația: {when}. Răspunsul lui vă va veni pe e-mail.", bad: "⚠️ Ora nu se potrivește: alegeți o oră între 7:00 și 21:00, în cel mult 30 de zile." },
    post: "Publicați postul dvs. vacant în JobRadar — gratuit",
  },
  en: {
    q: { i: "Invite the candidate to an interview?", r: "Tell the candidate they are not a fit?", f: "Tell the candidate the job is already filled?" },
    btn: { i: "📞 Yes, invite", r: "❌ Yes, not a fit", f: "🔒 Yes, already filled" },
    note: "The candidate gets your answer right away in the JobRadar bot.",
    sent: { i: "✅ The candidate knows you are inviting them. Call them — the number is in the email.", iMail: "✅ The candidate knows you are inviting them. They will email you.", r: "✅ Your answer was sent to the candidate.", f: "✅ Your answer was sent to the candidate." },
    done: "✅ You have already answered this candidate.",
    gone: "⚠️ This link no longer works: the candidate deleted their data or the link is wrong.",
    fail: "⚠️ The answer was not sent. Please try again in a minute.",
    when: { pick: "When is the interview?", custom: "✏️ Other time", place: "Address — if not the one in the job", go: "📅 Invite to an interview", plain: "📞 No time — I’ll call", tomorrow: "Tomorrow", sent: "✅ The candidate got the invitation: {when}. Their reply will come to your email.", bad: "⚠️ This time doesn’t work: choose between 7:00 and 21:00, within 30 days." },
    post: "Post your job in JobRadar — free",
  },
};

const params = new URLSearchParams(location.search);
const kind = ["i", "r", "f"].includes(params.get("k")) ? params.get("k") : null;
const token = /^\d{1,15}_\d{1,15}_[a-f0-9]{24}$/.test(params.get("t") ?? "") ? params.get("t") : null;
const lang = TEXT[params.get("l")] ? params.get("l") : "ru";
const text = TEXT[lang];
const LOCALE = { ru: "ru-RU", ro: "ro-RO", en: "en-GB" }[lang];
const el = (id) => document.getElementById(id);

document.documentElement.lang = lang;

// Дни — по Кишинёву (там собеседование), не по часам устройства.
const DAY = 24 * 3600 * 1000;
const ymd = (shift) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Chisinau" }).format(new Date(Date.now() + shift * DAY));
const weekday = (date) => new Date(`${date}T12:00:00Z`).getUTCDay();
const dayLabel = (date) => new Intl.DateTimeFormat(LOCALE, { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
let chosen = null; // «ГГГГ-ММ-ДДTЧЧ:ММ» по Кишинёву

function slots() {
  let next = 2;
  while ([0, 6].includes(weekday(ymd(next)))) next++;
  return [
    [`${text.when.tomorrow}, 10:00`, `${ymd(1)}T10:00`],
    [`${text.when.tomorrow}, 15:00`, `${ymd(1)}T15:00`],
    [`${dayLabel(ymd(next))}, 10:00`, `${ymd(next)}T10:00`],
  ];
}

function choose(value, button) {
  chosen = value;
  for (const other of el("slots").querySelectorAll("button")) other.classList.toggle("on", other === button);
}

function whenLabel(value) {
  const [date, time] = value.split("T");
  return `${dayLabel(date)}, ${time}`;
}

function showWhen() {
  el("question").textContent = text.when.pick;
  for (const [label, value] of slots()) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => { el("custom").hidden = true; choose(value, button); });
    el("slots").append(button);
  }
  const own = document.createElement("button");
  own.type = "button";
  own.textContent = text.when.custom;
  own.addEventListener("click", () => { el("custom").hidden = false; el("custom").focus(); choose(el("custom").value || null, own); });
  el("slots").append(own);
  el("custom").min = `${ymd(0)}T00:00`;
  el("custom").addEventListener("input", () => { chosen = el("custom").value || null; });
  el("place").placeholder = text.when.place;
  choose(slots()[0][1], el("slots").querySelector("button"));
  el("when").hidden = false;
  el("plain").textContent = text.when.plain;
  el("plain").hidden = false;
}

async function send(body, okText) {
  for (const id of ["confirm", "plain"]) el(id).disabled = true;
  try {
    const response = await fetch(API, { method: "POST", body: JSON.stringify(body) });
    const answer = await response.json();
    if (response.status === 404) return finish(text.gone);
    if (response.status === 400 && answer.error === "bad_time") throw new Error(text.when.bad);
    if (!answer.ok) throw new Error(text.fail);
    finish(answer.state === "done" ? text.done : okText(answer));
    offerPost();
  } catch (error) {
    for (const id of ["confirm", "plain"]) el(id).disabled = false;
    el("result").textContent = error instanceof Error && error.message === text.when.bad ? text.when.bad : text.fail;
    el("result").hidden = false;
  }
}

function finish(message) {
  el("question").hidden = true;
  el("when").hidden = true;
  el("plain").hidden = true;
  el("confirm").hidden = true;
  el("note").hidden = true;
  el("result").textContent = message;
  el("result").hidden = false;
}

function offerPost() {
  el("post").textContent = text.post;
  el("post").href = `https://jobradar.md/src_mail_${token.split("_")[0]}`;
  el("more").hidden = false;
}

if (!kind || !token) {
  finish(text.gone);
} else {
  el("question").textContent = text.q[kind];
  el("note").textContent = text.note;
  el("confirm").textContent = text.btn[kind];
  el("confirm").hidden = false;
  const sentText = (answer) => kind === "i" && !answer.phone ? text.sent.iMail : text.sent[kind];
  if (kind === "i") {
    showWhen();
    el("confirm").textContent = text.when.go;
    el("confirm").addEventListener("click", () => {
      if (!chosen) { el("custom").hidden = false; el("custom").focus(); return; }
      const when = chosen;
      send({ kind, token, when, place: el("place").value.trim() }, () => text.when.sent.replace("{when}", whenLabel(when)));
    });
    el("plain").addEventListener("click", () => send({ kind, token }, sentText));
  } else {
    el("confirm").addEventListener("click", () => send({ kind, token }, sentText));
  }
}
