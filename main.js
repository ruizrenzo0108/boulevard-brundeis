/* =========================================================
   Boulevard Brundeis — interacción
   ---------------------------------------------------------
   PARA CAMBIAR HORARIOS: edita solo el objeto HORARIOS.
   Días: 0 = domingo, 1 = lunes ... 6 = sábado.
   null = cerrado ese día.
   ========================================================= */

const HORARIOS = {
  cafeteria: {
    nombre: "Boulevard y cafetería",
    dias: {
      1: ["07:00", "21:30"], 2: ["07:00", "21:30"], 3: ["07:00", "21:30"],
      4: ["07:00", "21:30"], 5: ["07:00", "21:30"], 6: ["07:00", "21:30"],
      0: ["10:00", "18:00"],
    },
  },
  salad: {
    nombre: "Salad",
    dias: {
      1: ["08:00", "20:00"], 2: ["08:00", "20:00"], 3: ["08:00", "20:00"],
      4: ["08:00", "20:00"], 5: ["08:00", "20:00"], 6: ["08:00", "20:00"],
      0: null,
    },
  },
};

const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const ORDEN = [1, 2, 3, 4, 5, 6, 0]; // lunes primero

/* Hora actual en Antofagasta, sin importar dónde esté el visitante */
function ahoraEnChile() {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Santiago", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t) => partes.find((p) => p.type === t).value;
  const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { dia, minutos: Number(get("hour")) * 60 + Number(get("minute")) };
}
const aMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
const rango = (r) => (r ? `${r[0]} a ${r[1]}` : "Cerrado");

function estado(concepto, ahora) {
  const hoy = concepto.dias[ahora.dia];
  if (hoy && ahora.minutos >= aMin(hoy[0]) && ahora.minutos < aMin(hoy[1])) {
    return { abierto: true, cierra: hoy[1] };
  }
  // próxima apertura
  for (let i = 0; i < 7; i++) {
    const d = (ahora.dia + i) % 7;
    const r = concepto.dias[d];
    if (!r) continue;
    if (i === 0 && ahora.minutos >= aMin(r[0])) continue;
    return { abierto: false, abre: r[0], dia: i === 0 ? "hoy" : i === 1 ? "mañana" : DIAS[d].toLowerCase() };
  }
  return { abierto: false };
}

function pintarHorarios() {
  const ahora = ahoraEnChile();

  // Tabla
  const tbody = document.getElementById("hoursBody");
  if (tbody) {
    tbody.innerHTML = ORDEN.map((d) => `
      <tr class="${d === ahora.dia ? "is-today" : ""}">
        <td>${DIAS[d]}</td>
        <td>${rango(HORARIOS.cafeteria.dias[d])}</td>
        <td>${rango(HORARIOS.salad.dias[d])}</td>
      </tr>`).join("");
  }

  // Línea de horario en cada concepto
  document.querySelectorAll("[data-hours]").forEach((el) => {
    const c = HORARIOS[el.dataset.hours];
    const e = estado(c, ahora);
    el.innerHTML = e.abierto
      ? `<strong>Abierto ahora</strong>, hasta las ${e.cierra}.`
      : e.abre ? `<strong>Cerrado ahora.</strong> Abre ${e.dia} a las ${e.abre}.` : "<strong>Cerrado.</strong>";
  });

  // Estado general en la portada
  const chip = document.querySelector("[data-status]");
  const txt = document.querySelector("[data-status-text]");
  if (chip && txt) {
    const estados = Object.values(HORARIOS).map((c) => estado(c, ahora));
    const abiertos = estados.filter((e) => e.abierto);
    chip.classList.remove("is-open", "is-closed");
    if (abiertos.length) {
      const ultimo = abiertos.map((e) => e.cierra).sort().pop();
      chip.classList.add("is-open");
      txt.textContent = `Abierto ahora, hasta las ${ultimo}`;
    } else {
      const prox = estados.filter((e) => e.abre).sort((a, b) =>
        (a.dia === b.dia ? aMin(a.abre) - aMin(b.abre) : a.dia === "hoy" ? -1 : b.dia === "hoy" ? 1 : a.dia === "mañana" ? -1 : 1))[0];
      chip.classList.add("is-closed");
      txt.textContent = prox ? `Cerrado. Abrimos ${prox.dia} a las ${prox.abre}` : "Cerrado";
    }
  }
}

/* Menú móvil */
function menu() {
  const btn = document.getElementById("menuBtn");
  const panel = document.getElementById("menu");
  const nav = document.getElementById("nav");
  const set = (open) => {
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    panel.hidden = !open;
    nav.classList.toggle("is-open", open);
  };
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  panel.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => set(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
}

/* Encabezado sólido al bajar */
function navScroll() {
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("is-solid", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* Filtros de galería */
function galeria() {
  const chips = document.querySelectorAll(".chip");
  const items = document.querySelectorAll(".grid__item");
  chips.forEach((chip) => chip.addEventListener("click", () => {
    const f = chip.dataset.filter;
    chips.forEach((c) => { const on = c === chip; c.classList.toggle("is-active", on); c.setAttribute("aria-pressed", String(on)); });
    items.forEach((it) => {
      const show = f === "all" || it.dataset.cat === f;
      it.hidden = !show;
      it.classList.remove("is-shown");
      if (show) { void it.offsetWidth; it.classList.add("is-shown"); }
    });
  }));
}

/* Visor de fotos */
function visor() {
  const dlg = document.getElementById("lightbox");
  if (!dlg || typeof dlg.showModal !== "function") return;
  const img = document.getElementById("lbImg");
  const cap = document.getElementById("lbCap");
  document.querySelectorAll(".shot").forEach((s) => s.addEventListener("click", () => {
    img.src = s.dataset.full;
    img.alt = s.querySelector("img").alt;
    cap.textContent = s.dataset.caption || "";
    dlg.showModal();
  }));
  document.getElementById("lbClose").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
}

/* El letrero de neón se enciende una vez al llegar a él */
function neon() {
  const el = document.getElementById("neon");
  if (!el) return;
  if (!("IntersectionObserver" in window)) { el.classList.add("is-on"); return; }
  const io = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) { el.classList.add("is-on"); io.disconnect(); }
  }, { threshold: 0.6 });
  io.observe(el);
}

/* Aparición suave de tarjetas y fotos al bajar */
function aparecer() {
  const els = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
  }, { threshold: 0.18, rootMargin: "0px 0px -40px 0px" });
  els.forEach((e) => io.observe(e));
}

document.getElementById("year").textContent = new Date().getFullYear();
pintarHorarios();
setInterval(pintarHorarios, 60 * 1000);
menu();
navScroll();
galeria();
visor();
neon();
aparecer();
