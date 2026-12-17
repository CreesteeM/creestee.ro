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
    panel.querySelector("input")?.focus();
    clip?.play().catch(() => {});
  };
  panel.querySelector("button").onclick = () => panel.close();
  panel.onclick = (e) => {
    if (e.target === panel) panel.close();
  };
  panel.onclose = () => clip?.pause();
}
const term = document.getElementById("term"),
  tout = document.getElementById("tout"),
  tin = document.getElementById("tin");
const socials = [
  ["instagram", "https://instagram.com/creestee_"],
  ["tiktok", "https://tiktok.com/@cristiannmih"],
  ["snapchat", "https://www.snapchat.com/add/cristianmih"],
  ["facebook", "https://www.facebook.com/cristian.mihailescu2"],
  ["revolut", "https://revolut.me/creestee"],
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
      "comenzi: whoami, about, skills, proiecte, socials, contact, ls, cat, cd, date, echo, clear",
    ),
  whoami: () => out("cristian mihailescu"),
  about: () => out("Dezvoltator software și fondator Promptera Hub."),
  skills: () =>
    out("software · home assistant · ai · car coding · automatizări · web"),
  socials: () => socials.forEach(([n, u]) => out(link(n + " ↗", u))),
  contact: () => {
    out(link(email + " ✉", "mailto:" + email));
    out(link("sau pe instagram ↗", socials[0][1]));
  },
  ls: () =>
    out("despre/  proiecte/  linkuri/  pasiuni.txt  despre.txt  contact.txt"),
  proiecte: () => {
    out("Constellation · Hyto · C-HR Key · Smart Home · MASIV · PlayKid");
    go("proiecte");
  },
  cat: (f) =>
    f === "pasiuni.txt"
      ? cmds.skills()
      : f === "despre.txt"
        ? cmds.about()
        : f === "contact.txt"
          ? cmds.contact()
          : out(`cat: ${f || "?"}: fișier inexistent`, "err"),
  cd: (d) =>
    /^despre/.test(d)
      ? (go("despre"), out("→ despre/"))
      : /^linkuri/.test(d)
        ? (go("linkuri"), out("→ linkuri/"))
        : /^proiecte/.test(d)
          ? (go("proiecte"), out("→ proiecte/"))
          : out(`cd: ${d || "~"}: nu există`, "err"),
  date: () =>
    out(new Date().toLocaleString("ro-RO", { timeZone: "Europe/Bucharest" })),
  echo: (t) => out(t),
  clear: () => {
    tout.querySelectorAll(".ul").forEach((n) => n.remove());
    term.classList.add("cleared");
  },
  sudo: () => out("nice try 😏 permisiune refuzată", "err"),
  rm: () => out("frumos încercat. sistemul e protejat 🔒", "err"),
  exit: () => out("nu scapi așa ușor 🙂"),
};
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
      : out(`comandă necunoscută: ${c} — scrie help`, "err");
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
