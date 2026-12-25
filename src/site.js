// Page behaviour: menu, scroll effects, card tilt, contact form and the 3D background.
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sections = $$("main > section");

/* menu */
const menu = $("#nl"), burger = $("#hbg");
function toggleMenu(open) {
  menu.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(menu.classList.contains("open")));
}
burger.addEventListener("click", () => toggleMenu());
menu.addEventListener("click", (e) => e.target.closest("a") && toggleMenu(false));
window.addEventListener("keydown", (e) => e.key === "Escape" && toggleMenu(false));

/* scroll: progress bar, active link, back to top, timeline line */
function onScroll() {
  const room = document.documentElement.scrollHeight - innerHeight;
  document.documentElement.style.setProperty("--scroll", room > 0 ? scrollY / room : 0);
  $("#topbtn").classList.toggle("show", scrollY > 600);
  let active = "";
  for (const s of sections) if (s.getBoundingClientRect().top < innerHeight * 0.4) active = s.id;
  for (const link of $$('#nl a[href^="#"]')) link.classList.toggle("active", link.hash === "#" + active);
  for (const head of $$(".s-head")) {
    head.style.setProperty("--p", (head.getBoundingClientRect().top / innerHeight).toFixed(3));
  }
  for (const line of $$(".tl")) {
    const box = line.getBoundingClientRect();
    line.style.setProperty("--drawn", Math.min(1, Math.max(0, (innerHeight * 0.75 - box.top) / box.height)));
  }
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
onScroll();
$("#topbtn").addEventListener("click", () => scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }));

/* things rise into view; numbers count up; skill bars fill */
function countUp(el) {
  const end = Number(el.dataset.count), start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / 1200);
    el.firstChild.textContent = Math.round(end * (1 - (1 - t) ** 3));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const seen = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    seen.unobserve(target);
    target.classList.add("vis");
    target.querySelectorAll(".bf").forEach((bar) => (bar.style.width = bar.dataset.w + "%"));
    if (!calm) target.querySelectorAll("[data-count]").forEach(countUp);
  }
}, { threshold: 0.08 });
$$(".fu, .fl, .fr").forEach((el) => seen.observe(el));

/* headings rise word by word */
for (const title of $$(".s-title")) {
  title.innerHTML = title.textContent.trim().split(/\s+/)
    .map((word, i) => `<span class="word" style="--i:${i}">${word}</span>`).join(" ");
}

/* two moving strips of the tools listed under skills */
const tools = [...new Set($$("#skills .stg").map((tag) => tag.textContent.trim()))];
$$(".marquee .track").forEach((track, row) => {
  const list = tools.filter((_, i) => i % 2 === row);
  track.innerHTML = [...list, ...list].map((name) => `<span>${name}</span>`).join("");
});

/* a soft light follows the mouse */
if (!calm && matchMedia("(pointer: fine)").matches) {
  addEventListener("pointermove", (e) => {
    document.documentElement.style.setProperty("--px", e.clientX + "px");
    document.documentElement.style.setProperty("--py", e.clientY + "px");
    document.documentElement.style.setProperty("--tx", (e.clientX / innerWidth - 0.5).toFixed(3));
    document.documentElement.style.setProperty("--ty", (e.clientY / innerHeight - 0.5).toFixed(3));
  }, { passive: true });
}

/* cards lean toward the mouse */
if (!calm && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  for (const card of $$(".sk-card, .pj-card, .ab-img")) {
    card.addEventListener("pointermove", (e) => {
      const box = card.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5, y = (e.clientY - box.top) / box.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-y * 9}deg) rotateY(${x * 11}deg) translateZ(10px)`;
      card.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
      card.style.setProperty("--my", `${(y + 0.5) * 100}%`);
    });
    card.addEventListener("pointerleave", () => (card.style.transform = ""));
  }
}

/* typed role line */
const phrases = ["Full-Stack Developer", "Frappe / ERPNext Developer", "Node.js · Angular · React", "REST API Builder", "Exploring Agentic AI"];
const typed = $("#typed-el");
if (calm) typed.textContent = phrases[0];
else {
  let phrase = 0, length = 0, erasing = false;
  (function type() {
    const word = phrases[phrase];
    length += erasing ? -1 : 1;
    typed.textContent = word.slice(0, length);
    let wait = erasing ? 40 : 80;
    if (!erasing && length === word.length) [erasing, wait] = [true, 1900];
    else if (erasing && length === 0) [erasing, phrase] = [false, (phrase + 1) % phrases.length];
    setTimeout(type, wait);
  })();
}

/* The site has no server, so the form opens the visitor's email app with the message filled in. */
$("#ct-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const value = (id) => $("#" + id).value.trim();
  const subject = value("f-subj") || "Hello from your portfolio";
  const body = `${value("f-msg")}\n\n- ${value("f-name")} (${value("f-email")})`;
  location.href = `mailto:mousumichirimiri143@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  $("#f-note").textContent = "Opening your email app. If nothing opens, email mousumichirimiri143@gmail.com directly.";
});
$("#yr").textContent = new Date().getFullYear();

/* 3D background, loaded after the page so text appears first */
const CAPTIONS = ["Connected systems", "Database layers", "DocTypes", "Data pipeline", "Reports and dashboards", "Send a request"];
import("./scene.js").then(({ createScene }) => {
  const scene = createScene($("#scene"), sections, (i) => ($("#caption").textContent = CAPTIONS[i]));
  const button = $("#motion");
  let paused = calm;
  const apply = () => {
    scene.setPaused(paused);
    button.textContent = paused ? "▶ Play animation" : "❚❚ Pause animation";
    document.body.classList.toggle("still", paused);
  };
  button.addEventListener("click", () => { paused = !paused; apply(); });
  button.hidden = false;
  apply();
}).catch(() => document.body.classList.add("no-3d")); // no WebGL: the page works without it
