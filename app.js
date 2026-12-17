const $ = (selector) => document.querySelector(selector);
const english = document.documentElement.lang === "en";
const tr = (ro, en) => (english ? en : ro);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
if (!english && new URLSearchParams(location.search).get("lang") === "en") {
  const target = new URL(location.href);
  target.pathname = "/en/";
  target.searchParams.delete("lang");
  location.replace(target);
}
const menuButton = $(".menuToggle");
const nav = $("header nav");
function showMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
}
menuButton.onclick = () =>
  showMenu(menuButton.getAttribute("aria-expanded") !== "true");
document.addEventListener("click", (e) => {
  if (!menuButton.contains(e.target)) showMenu(false);
});
nav.addEventListener("keydown", (e) => {
  if (
    e.key === "Escape" &&
    menuButton.getAttribute("aria-expanded") === "true"
  ) {
    showMenu(false);
    menuButton.focus();
  }
});
nav.addEventListener("focusout", (e) => {
  if (e.relatedTarget && !nav.contains(e.relatedTarget)) showMenu(false);
});
matchMedia("(max-width:740px)").addEventListener("change", () =>
  showMenu(false),
);
function updateProgress() {
  const extent = document.documentElement.scrollHeight - innerHeight;
  $(".reading").style.transform =
    "scaleX(" +
    Math.max(0, Math.min(1, extent > 0 ? scrollY / extent : 0)) +
    ")";
}
addEventListener("scroll", updateProgress, { passive: true });
addEventListener("resize", updateProgress);
addEventListener("load", updateProgress);
updateProgress();
if (!reduced.matches && "IntersectionObserver" in window) {
  const enter = new IntersectionObserver((entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        entry.target.classList.add("entered");
        enter.unobserve(entry.target);
      }
  });
  for (const section of document.querySelectorAll("main > section.wrap"))
    enter.observe(section);
}
$(".lang").addEventListener("click", (e) => {
  e.currentTarget.hash = location.hash;
});
const formatClock = new Intl.DateTimeFormat("ro-RO", {
  timeStyle: "medium",
  timeZone: "Europe/Bucharest",
});
function tick() {
  $("time").textContent = formatClock.format(new Date());
}
tick();
setInterval(tick, 1000);
const email = document.querySelector("#mail").href.slice(7);
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
document.querySelector("#yr").textContent = new Date().getFullYear();
const portrait = document.querySelector(".portrait video");
if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
  portrait.play().catch(() => {});
for (const trigger of document.querySelectorAll("[data-dialog]")) {
  const panel = document.getElementById(trigger.dataset.dialog);
  const clip = panel.querySelector("video");
  trigger.onclick = () => {
    panel.showModal();
    panel.scrollTop = 0;
    panel.querySelector("input")?.focus();
    clip?.play().catch(() => {});
  };
  panel.querySelector("button").onclick = () => panel.close();
  panel.onclick = (e) => {
    if (e.target === panel) panel.close();
  };
  panel.onclose = () => {
    clip?.pause();
    if (trigger.classList.contains("terminal") && menuButton.offsetWidth)
      menuButton.focus({ preventScroll: true });
  };
}
const term = document.getElementById("term"),
  tout = document.getElementById("tout"),
  tin = document.getElementById("tin");
const socials = [
  ["github", "https://github.com/CreesteeM"],
  ["linkedin", document.querySelector('.list a[href*="linkedin"]').href],
  ["instagram", "https://instagram.com/creestee_"],
  ["facebook", "https://www.facebook.com/cristian.mihailescu2"],
];
const out = (content, cls = "o") => {
  const d = document.createElement("div");
  d.className = "ln ul " + cls;
  d.append(content); // strings become text nodes — user input is never parsed as HTML
  tout.append(d);
};
const link = (label, href) => {
  const a = document.createElement("a");
  a.href = href;
  a.textContent = label;
  if (href.startsWith("http")) {
    a.target = "_blank";
    a.rel = "noopener";
  }
  return a;
};
const go = (id) => (term.close(), document.getElementById(id).scrollIntoView());
const cmds = {
  help: () =>
    out(
      tr(
        "comenzi: whoami, about, skills, promptera, proiecte, socials, contact, ls, cat, cd, date, echo, clear",
        "commands: whoami, about, skills, promptera, projects, socials, contact, ls, cat, cd, date, echo, clear",
      ),
    ),
  whoami: () => out("cristian mihailescu"),
  about: () =>
    out(
      tr(
        "Fondator Promptera Hub și dezvoltator iOS.",
        "Founder of Promptera Hub and iOS developer.",
      ),
    ),
  skills: () =>
    out(
      tr(
        "iOS · Bluetooth · OBD · Home Assistant · automatizări · web",
        "iOS · Bluetooth · OBD · Home Assistant · automation · web",
      ),
    ),
  socials: () => socials.forEach(([n, u]) => out(link(n + " ↗", u))),
  contact: () => {
    out(link("Promptera Hub ↗", $(".phMail").href));
    out(link(email + " ✉", "mailto:" + email));
    out(link("LinkedIn ↗", socials[1][1]));
  },
  ls: () =>
    out(
      tr(
        "despre/  proiecte/  linkuri/  pasiuni.txt  despre.txt  contact.txt",
        "about/  projects/  links/  skills.txt  about.txt  contact.txt",
      ),
    ),
  proiecte: () => {
    out("Constellation · Hyto · C-HR Key · Smart Home · MASIV · PlayKid");
    go("proiecte");
  },
  cat: (f) =>
    ["pasiuni.txt", "skills.txt"].includes(f)
      ? cmds.skills()
      : ["despre.txt", "about.txt"].includes(f)
        ? cmds.about()
        : f === "contact.txt"
          ? cmds.contact()
          : out(
              `cat: ${f || "?"}: ${tr("fișier inexistent", "file not found")}`,
              "err",
            ),
  cd: (d) =>
    /^(despre|about)/.test(d)
      ? (go("despre"), out(tr("→ despre/", "→ about/")))
      : /^(linkuri|links)/.test(d)
        ? (go("linkuri"), out(tr("→ linkuri/", "→ links/")))
        : /^(proiecte|projects)/.test(d)
          ? (go("proiecte"), out(tr("→ proiecte/", "→ projects/")))
          : out(`cd: ${d || "~"}: ${tr("nu există", "not found")}`, "err"),
  date: () =>
    out(
      new Date().toLocaleString(tr("ro-RO", "en-GB"), {
        timeZone: "Europe/Bucharest",
      }),
    ),
  echo: (t) => out(t),
  clear: () => {
    tout.querySelectorAll(".ul").forEach((n) => n.remove());
    term.classList.add("cleared");
  },
  sudo: () =>
    out(
      tr("nice try 😏 permisiune refuzată", "nice try 😏 permission denied"),
      "err",
    ),
  rm: () =>
    out(
      tr("frumos încercat. sistemul e protejat 🔒", "system protected 🔒"),
      "err",
    ),
  exit: () => term.close(),
};
cmds.projects = cmds.proiecte;
cmds.revolut = () => out(link("Revolut ↗", "https://revolut.me/creestee"));
cmds.links = cmds.socials;
cmds.pasiuni = cmds.skills;
const hist = [];
let hi = 0;
tin.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    const line = tin.value.trim();
    tin.value = "";
    if (!line) return;
    hist.push(line);
    hi = hist.length;
    term.classList.add("used");
    out(line, "c");
    const [c, ...rest] = line.split(/\s+/),
      f = cmds[c.toLowerCase()];
    Object.hasOwn(cmds, c.toLowerCase())
      ? f(rest.join(" "))
      : out(
          tr(
            `comandă necunoscută: ${c} — scrie help`,
            `unknown command: ${c} — type help`,
          ),
          "err",
        );
    tout.scrollTop = tout.scrollHeight;
  } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
    e.preventDefault();
    hi = clamp(hi + (e.key === "ArrowUp" ? -1 : 1), 0, hist.length);
    tin.value = hist[hi] || "";
  } else if (e.key === "Tab" && tin.value && !e.shiftKey) {
    const m = Object.keys(cmds).filter((k) =>
      k.startsWith(tin.value.toLowerCase()),
    );
    if (m.length === 1 && m[0] !== tin.value) {
      e.preventDefault();
      tin.value = m[0] + " ";
    }
  }
});
$(".shortcut").onclick = () => $(".terminal").click();
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (term.open) term.close();
    else if (!document.querySelector("dialog[open]")) $(".terminal").click();
  }
});
const hero = $(".hero");
hero.onpointermove = (e) => {
  if (reduced.matches) return;
  const box = hero.getBoundingClientRect();
  hero.style.setProperty("--x", e.clientX - box.left + "px");
  hero.style.setProperty("--y", e.clientY - box.top + "px");
};
const sky = $("#sky"),
  stars = [
    [25, 121],
    [86, 42],
    [165, 80],
    [205, 24],
    [287, 71],
    [368, 35],
    [348, 139],
    [233, 130],
  ];
for (const [x, y] of stars) {
  const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  dot.setAttribute("cx", x);
  dot.setAttribute("cy", y);
  dot.setAttribute("r", 3);
  $("#sky g").append(dot);
}
function connect(x, y) {
  const near = stars.filter(([a, b]) => Math.hypot(a - x, b - y) < 168);
  $("#sky path").setAttribute(
    "d",
    near.map((pair) => "M" + pair + "L" + x + "," + y).join(" "),
  );
}
sky.onpointermove = (e) => {
  const svg = $("#sky svg");
  const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
    svg.getScreenCTM().inverse(),
  );
  connect(clamp(point.x, 0, 400), clamp(point.y, 0, 180));
};
sky.onclick = () => {
  const full = "M" + stars.join("L") + "Z M165 80L233 130 287 71";
  if ($("#sky path").getAttribute("d") === full) connect(197, 90);
  else $("#sky path").setAttribute("d", full);
};
sky.onpointerleave = (e) => {
  if (e.pointerType === "mouse") connect(197, 90);
};
connect(197, 90);
const gas = $("#gas");
let lastSpeed = gas.valueAsNumber;
gas.oninput = () => {
  const v = gas.valueAsNumber;
  $("#speed").value = v;
  $("#speedArc").setAttribute("stroke-dasharray", (v * 260) / 120 + " 360");
  $(".flow i").style.animationDuration = (v ? 1.7 - v / 95 : 0) + "s";
  $(".flow i").style.animationDirection = v < lastSpeed ? "reverse" : "normal";
  $(".flow").dataset.mode = !v
    ? "STOP"
    : v < lastSpeed
      ? tr("RECUPERARE", "REGEN")
      : "EV";
  lastSpeed = v;
};
function toggle(selector, off, on) {
  const button = $(selector);
  button.onclick = () => {
    const active = button.ariaPressed !== "true";
    button.ariaPressed = String(active);
    button.parentElement.classList.toggle("on", active);

    button.lastElementChild.textContent = active ? on : off;
  };
}
toggle("#key", tr("Descuie", "Unlock"), tr("Încuie", "Lock"));
toggle(
  "#lights",
  tr("Aprinde luminile", "Turn lights on"),
  tr("Stinge luminile", "Turn lights off"),
);
cmds.toyota = () => {
  term.close();
  $("#key").scrollIntoView({ block: "center" });
  $("#key").click();
};
cmds.stars = () => {
  term.close();
  sky.scrollIntoView({ block: "center" });
  sky.click();
};

const question = $("#question");
const answer = $("#answer");
const initialExample = [question.textContent.trim(), answer.textContent.trim()];
answer.textContent = initialExample[1];
const examples = document.querySelectorAll(".examples button");
for (const button of examples) {
  button.addEventListener("click", () => {
    const data = button.dataset;
    question.textContent =
      tr(data.roQuestion, data.enQuestion) ?? initialExample[0];
    answer.textContent = tr(data.roAnswer, data.enAnswer) ?? initialExample[1];
    for (const item of examples)
      item.setAttribute("aria-pressed", String(button === item));
  });
}
cmds.promptera = () => go("promptera");
