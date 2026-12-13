document.documentElement.classList.add("js");
const root = document.documentElement;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Pantalla de bienvenida: se muestra una vez por visita
const intro = document.getElementById("intro");
let introDelay = 0;
if (sessionStorage.getItem("introSeen") || reduceMotion) {
  intro.remove();
} else {
  sessionStorage.setItem("introSeen", "1");
  introDelay = 1900;
  setTimeout(() => {
    intro.classList.add("hide");
    setTimeout(() => intro.remove(), 700);
  }, 1700);
}

// Tema claro / oscuro (se recuerda entre visitas)
const savedTheme = localStorage.getItem("theme");
if (savedTheme) root.dataset.theme = savedTheme;
else if (matchMedia("(prefers-color-scheme: dark)").matches) root.dataset.theme = "dark";

document.getElementById("themeToggle").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", root.dataset.theme);
});

// ===== Idioma (español / inglés) =====
const EN = window.I18N_EN || {};
const textEls = [...document.querySelectorAll("[data-i18n]")];
const attrEls = [...document.querySelectorAll("[data-i18n-attr]")];
// Guardamos el español original que viene en el HTML
const esText = new Map(textEls.map(el => [el, el.innerHTML]));
const esAttr = new Map(attrEls.map(el => [el, Object.fromEntries(
  el.dataset.i18nAttr.split(";").map(pair => {
    const [attr] = pair.split(":");
    return [attr, el.getAttribute(attr)];
  })
)]));
const langBtn = document.getElementById("langToggle");
// Si la persona ya eligió idioma se respeta; si no, se usa el del navegador
let lang = localStorage.getItem("lang")
  || ((navigator.language || "es").toLowerCase().startsWith("es") ? "es" : "en");

function applyLang(l) {
  lang = l;
  root.lang = l;
  textEls.forEach(el => {
    const key = el.dataset.i18n;
    el.innerHTML = l === "en" && EN[key] ? EN[key] : esText.get(el);
  });
  attrEls.forEach(el => {
    el.dataset.i18nAttr.split(";").forEach(pair => {
      const [attr, key] = pair.split(":");
      el.setAttribute(attr, l === "en" && EN[key] ? EN[key] : esAttr.get(el)[attr]);
    });
  });
  langBtn.textContent = l === "en" ? "ES" : "EN";
  const label = l === "en" ? "Cambiar a español" : "Switch to English";
  langBtn.setAttribute("aria-label", label);
  langBtn.title = label;
}

langBtn.addEventListener("click", () => {
  const next = lang === "en" ? "es" : "en";
  localStorage.setItem("lang", next);
  applyLang(next);
  startCode(0);
});
applyLang(lang);

// Menú móvil
const links = document.getElementById("navLinks");
document.getElementById("menuBtn").addEventListener("click", () => links.classList.toggle("open"));
links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => links.classList.remove("open")));

// Animación al hacer scroll
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

// Resalta en el menú la sección que se está viendo
const navAnchors = [...links.querySelectorAll("a")];
const sections = navAnchors.map(a => document.querySelector(a.getAttribute("href")));
const toTop = document.getElementById("toTop");

function onScroll() {
  const y = window.scrollY + window.innerHeight * 0.35;
  let current = sections[0];
  sections.forEach(s => { if (s && s.offsetTop <= y) current = s; });
  navAnchors.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + current.id));
  toTop.classList.toggle("show", window.scrollY > 600);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Año del footer
document.getElementById("year").textContent = new Date().getFullYear();

// ===== Ventanita de código animada =====
const codeEl = document.getElementById("code");
const gutter = document.getElementById("gutter");
const statusEl = document.getElementById("codeStatus");
const lnEl = document.getElementById("codeLn");
const codeWindow = document.getElementById("codeWindow");

const CODE = {
  es: {
    keys: { role: "rol", loc: "ubicacion", db: "datos", coffee: "cafe", avail: "disponible", build: "construir" },
    phrases: ["tu próxima app", "un dashboard", "una API REST", "tu tienda en línea", "algo increíble"],
    typing: "✎ escribiendo…",
    done: "✓ compilado sin errores",
  },
  en: {
    keys: { role: "role", loc: "location", db: "databases", coffee: "coffee", avail: "available", build: "build" },
    phrases: ["your next app", "a dashboard", "a REST API", "your online store", "something great"],
    typing: "✎ typing…",
    done: "✓ compiled, 0 errors",
  },
};

// Cada línea es una lista de [clase, texto]
function codeLines(l) {
  const K = CODE[l].keys;
  const o = t => ["", t], p = t => ["p", t], s = t => ["s", `"${t}"`];
  const arr = (...xs) => {
    const r = [o("[")];
    xs.forEach((x, i) => { if (i) r.push(o(", ")); r.push(s(x)); });
    r.push(o("],"));
    return r;
  };
  return [
    [["k", "const"], o(" "), ["v", "yoselin"], o(" = {")],
    [o("  "), p(K.role), o(": "), s("Full Stack Developer"), o(",")],
    [o("  "), p(K.loc), o(": "), s("Cartago, CR"), o(",")],
    [o("  "), p("frontend"), o(": "), ...arr("React", "Angular", "TypeScript")],
    [o("  "), p("backend"), o(": "), ...arr(".NET", "Node.js", "Express")],
    [o("  "), p(K.db), o(": "), ...arr("SQL Server", "PostgreSQL")],
    [o("  "), p(K.coffee), o(": "), ["n", "Infinity"], o(",")],
    [o("  "), p(K.avail), o(": "), ["k", "true"], o(",")],
    [o("};")],
    [],
    [["v", "yoselin"], o("."), ["f", K.build], o("("), ["s", '"'], ["s arg", ""], ["s", '"'], o(");")],
  ];
}

let run = 0; // cambia cada vez que reiniciamos, para cancelar la animación anterior
const cursor = document.createElement("span");
cursor.className = "cursor";

const sleep = ms => new Promise(r => setTimeout(r, ms));
function setLine(n, col) {
  [...gutter.children].forEach((li, i) => li.classList.toggle("current", i === n - 1));
  lnEl.textContent = `Ln ${n}, Col ${col}`;
}
function setStatus(text, ok) {
  statusEl.textContent = text;
  statusEl.classList.toggle("ok", !!ok);
}

function renderInstant(l) {
  codeEl.innerHTML = "";
  codeLines(l).forEach((line, i) => {
    if (i) codeEl.append("\n");
    line.forEach(([cls, text]) => {
      const sp = document.createElement("span");
      if (cls) sp.className = cls;
      sp.textContent = cls === "s arg" ? CODE[l].phrases[0] : text;
      codeEl.append(sp);
    });
  });
  setStatus(CODE[l].done, true);
  setLine(11, 1);
}

async function typeCode(id, l) {
  const lines = codeLines(l);
  codeEl.innerHTML = "";
  codeEl.append(cursor);
  setStatus(CODE[l].typing);
  let argSpan = null;
  for (let i = 0; i < lines.length; i++) {
    if (i) codeEl.insertBefore(document.createTextNode("\n"), cursor);
    let col = 1;
    setLine(i + 1, col);
    for (const [cls, text] of lines[i]) {
      const sp = document.createElement("span");
      if (cls) sp.className = cls;
      codeEl.insertBefore(sp, cursor);
      if (cls === "s arg") { argSpan = sp; continue; }
      for (const ch of text) {
        if (id !== run) return;
        sp.textContent += ch;
        col++;
        if (ch !== " ") { lnEl.textContent = `Ln ${i + 1}, Col ${col}`; await sleep(10 + Math.random() * 26); }
      }
    }
    await sleep(70);
  }
  // Coloca el cursor dentro de las comillas y escribe las frases en bucle
  codeEl.insertBefore(cursor, argSpan.nextSibling);
  await cyclePhrases(id, l, argSpan);
}

async function cyclePhrases(id, l, argSpan) {
  const phrases = CODE[l].phrases;
  let i = 0;
  while (id === run) {
    const word = phrases[i % phrases.length];
    setStatus(CODE[l].typing);
    for (const ch of word) {
      if (id !== run) return;
      argSpan.textContent += ch;
      await sleep(45 + Math.random() * 60);
    }
    setStatus(CODE[l].done, true);
    codeWindow.classList.remove("pulse");
    void codeWindow.offsetWidth; // reinicia la animación
    codeWindow.classList.add("pulse");
    await sleep(2200);
    while (argSpan.textContent.length) {
      if (id !== run) return;
      argSpan.textContent = argSpan.textContent.slice(0, -1);
      await sleep(28);
    }
    await sleep(350);
    i++;
  }
}

function startCode(delay) {
  run++;
  const id = run;
  if (reduceMotion) { renderInstant(lang); return; }
  setTimeout(() => { if (id === run) typeCode(id, lang); }, delay);
}
startCode(introDelay + 500);

// Inclinación 3D siguiendo el mouse
const hero = document.querySelector(".hero");
if (!reduceMotion && matchMedia("(pointer: fine)").matches) {
  hero.addEventListener("mousemove", e => {
    const r = codeWindow.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2);
    const y = (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2);
    codeWindow.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
    codeWindow.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
    codeWindow.style.setProperty("--mx", `${e.clientX - r.left}px`);
    codeWindow.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
  hero.addEventListener("mouseleave", () => {
    codeWindow.style.setProperty("--ry", "0deg");
    codeWindow.style.setProperty("--rx", "0deg");
  });
}
