document.documentElement.classList.add("js");

// Pantalla de bienvenida: se muestra una vez por visita
const intro = document.getElementById("intro");
if (sessionStorage.getItem("introSeen") || matchMedia("(prefers-reduced-motion: reduce)").matches) {
  intro.remove();
} else {
  sessionStorage.setItem("introSeen", "1");
  setTimeout(() => {
    intro.classList.add("hide");
    setTimeout(() => intro.remove(), 700);
  }, 1700);
}

// Tema claro / oscuro (se recuerda entre visitas)
const root = document.documentElement;
const saved = localStorage.getItem("theme");
if (saved) root.dataset.theme = saved;
else if (matchMedia("(prefers-color-scheme: dark)").matches) root.dataset.theme = "dark";

document.getElementById("themeToggle").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", root.dataset.theme);
});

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
