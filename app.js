"use strict";
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  root = document.documentElement;
let timer;
function toast(msg) {
  $("#toast").textContent = msg;
  $("#toast").classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => $("#toast").classList.remove("show"), 2800);
}
$(".git").setAttribute("aria-label", "View source on GitHub");
$("summary").setAttribute("aria-label", "More tools");
const storageKey = document.body.className + "-theme";
try {
  root.dataset.theme = localStorage.getItem(storageKey) || root.dataset.theme;
} catch {}
$("#theme").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem(storageKey, root.dataset.theme);
  } catch {}
};
document.addEventListener("click", (e) => {
  if (!e.target.closest("details")) $("details").open = false;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") $("details").open = false;
});
function download(blob, name) {
  if (!blob) return toast("Export failed. Try a smaller file.");
  let a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("Copied to clipboard");
  } catch {
    toast("Clipboard blocked. Select and copy manually.");
  }
}
function files(load) {
  let picker = $("#file");
  picker.onchange = () => {
    if (picker.files[0]) load(picker.files[0]);
    picker.value = "";
  };
  document.ondragover = (e) => {
    if (e.dataTransfer.types.includes("Files")) {
      e.preventDefault();
      root.classList.add("drag");
    }
  };
  document.ondragleave = (e) => {
    if (!e.relatedTarget) root.classList.remove("drag");
  };
  document.ondrop = (e) => {
    root.classList.remove("drag");
    if (e.dataTransfer.files.length) {
      e.preventDefault();
      load(e.dataTransfer.files[0]);
    }
  };
}

const raw = $("#raw"),
  tree = $("#tree"),
  query = $("#query"),
  statusEl = $("#valid");
const sample = JSON.stringify(
  {
    mission: "Aurora",
    active: true,
    spacecraft: { name: "Horizon", crew: 4, orbit: { altitude: 408.5, unit: "km" } },
    targets: ["Europa", "Ganymede", "Callisto"],
    telemetry: { speed: 7.66, signal: true, lastError: null },
    experiments: [
      { id: 1, title: "Ice mapping" },
      { id: 2, title: "Spectroscopy" },
    ],
  },
  null,
  2,
);
let nodes = [],
  selected = null,
  tokens = [],
  limit = 400;
function span(type, text) {
  let s = document.createElement("span");
  s.className = type;
  s.textContent = text;
  return s;
}
function sync() {
  for (let p of all("pre")) {
    p.scrollTop = raw.scrollTop;
    if (p.id === "syntax") p.scrollLeft = raw.scrollLeft;
  }
}
raw.onscroll = sync;
// Keep raw tokens for large integers, exponent notation, duplicate keys and escapes.
function parse(s) {
  JSON.parse(s);
  let stack = [],
    key = null,
    at = 0,
    frag = document.createDocumentFragment();
  const colon = /\s*:/y;
  for (let match of s.matchAll(/"(?:[^"\\]|\\.)*"|[{}[\],:]|[^\s{}[\],:"]+/g)) {
    let t = match[0],
      start = match.index,
      parent = stack.at(-1);
    colon.lastIndex = start + t.length;
    let isKey = t[0] === '"' && colon.test(s);
    let type = isKey
      ? "key"
      : t.startsWith('"')
        ? "string"
        : /^[-\d]/.test(t)
          ? "number"
          : /[a-z]/.test(t[0])
            ? "other"
            : "";
    if (tokens.length > 150000) throw Error("Too many tokens to display");
    tokens.push(t);
    if (tokens.length <= 12000) {
      frag.append(s.slice(at, start), span(type, t));
      at = start + t.length;
    }
    if (isKey) {
      key = JSON.parse(t);
      continue;
    }
    if (t === "," || t === ":") continue;
    if (t === "}" || t === "]") {
      let n = stack.pop();
      n.end = start + 1;
      n.last = nodes.length;
      continue;
    }
    if (stack.length > 128) throw Error("Tree depth exceeds 128 levels");
    let label = parent ? (parent.token === "[" ? parent.size : key) : "$";
    let node = {
      label,
      parent,
      depth: stack.length,
      token: t,
      start,
      end: start + t.length,
      type,
      size: 0,
      open: stack.length < 2,
      index: nodes.length,
    };
    nodes.push(node);
    if (parent) parent.size++;
    if (t === "{" || t === "[") stack.push(node);
  }
  frag.append(s.slice(at) + "\n");
  $("#syntax").replaceChildren(frag);
}
function path(n) {
  let parts = [];
  while (n?.parent) {
    let k = n.label;
    parts.push(
      typeof k === "number"
        ? "[" + k + "]"
        : /^[a-zA-Z_$][\w$]*$/.test(k)
          ? "." + k
          : "[" + JSON.stringify(k) + "]",
    );
    n = n.parent;
  }
  return "$" + parts.reverse().join("");
}
function render() {
  let term = query.value.trim().toLowerCase(),
    frag = document.createDocumentFragment(),
    shown = 0,
    found = 0;
  for (let i = 0; i < nodes.length; i++) {
    let n = nodes[i];
    if (
      term &&
      !String(n.label).toLowerCase().includes(term) &&
      !(n.type === "string" ? JSON.parse(n.token) : n.token).toLowerCase().includes(term)
    )
      continue;
    found++;
    if (shown++ < limit) {
      if (term && shown === 1 && !selected) selected = n;
      let b = document.createElement("button");
      b.style.setProperty("--indent", term ? "0px" : Math.min(24, n.depth) * 20 + "px");
      b.setAttribute("aria-pressed", selected === n);
      if (n.size && !term) b.setAttribute("aria-expanded", n.open);
      let icon = document.createElement("i");
      icon.textContent = term ? "›" : n.size ? (n.open ? "▾" : "▸") : "·";
      b.append(icon, span("key", term ? path(n) : n.label === "" ? '""' : n.label));
      if (n.last) {
        let small = document.createElement("small");
        small.textContent = n.token === "[" ? "[ " + n.size + " ]" : "{ " + n.size + " }";
        b.append(small);
      } else b.append(":", span(n.type, n.token));
      b.onclick = () => {
        let y = tree.scrollTop;
        selected = n;
        if (!term) n.open = !n.open;
        render();
        tree.scrollTop = y;
        tree.querySelector("[aria-pressed=true]")?.focus({ preventScroll: true });
      };
      frag.append(b);
    }
    if (!term && !n.open && n.last) i = n.last - 1;
  }
  if (found > limit) {
    let b = document.createElement("button");
    b.textContent = "Show more (" + (found - limit) + " remaining)";
    b.onclick = () => {
      limit += 400;
      render();
    };
    frag.append(b);
  }
  if (!found) {
    let p = document.createElement("p");
    p.textContent = nodes.length ? "No matches" : statusEl.textContent;
    frag.append(p);
  }
  tree.replaceChildren(frag);
  $("#count").textContent = term ? found + " found" : "";
  $("#cp").disabled = $("#cv").disabled = !selected;
  $("#path").textContent = selected ? path(selected) : "—";
}
function change() {
  nodes = [];
  tokens = [];
  limit = 400;
  let s = raw.value;
  $("#syntax").textContent = s + "\n";
  $("#lines").textContent =
    Array.from({ length: Math.min(60000, s.split("\n").length) }, (_, i) => i + 1).join("\n") +
    "\n";
  try {
    if (s.length > 2000000) throw Error("Input exceeds 2 million characters");
    if (s.trim()) parse(s);
    statusEl.textContent = s.trim()
      ? "✓ Valid JSON · " + nodes.length + " nodes"
      : "Paste JSON to begin";
    statusEl.className = "";
  } catch (e) {
    nodes = [];
    statusEl.textContent = e.message;
    statusEl.className = "error";
  }
  selected = query.value.trim() ? null : nodes[0];
  for (let b of all("#format,#mini,#cp,#cv,#expand,#collapse")) b.disabled = !selected;
  $("#copy").disabled = $("#save").disabled = !s;
  render();
  sync();
}
function set(s) {
  raw.value = s;
  raw.scrollTop = raw.scrollLeft = 0;
  query.value = "";
  tree.scrollTop = 0;
  change();
}
raw.oninput = change;
raw.onfocus = () => {
  if (raw.value === sample) requestAnimationFrame(() => raw.select());
};
raw.onpaste = (e) => {
  if (raw.value === sample) raw.select();
};
$("#format").onclick = () => {
  let level = 0,
    result = "",
    prev = "";
  for (let t of tokens) {
    let close = t === "]" || t === "}",
      open = prev === "[" || prev === "{";
    if (close) level--;
    if ((close && !open) || (open && !close) || prev === ",") result += "\n" + "  ".repeat(level);
    result += t === ":" ? ": " : t;
    if (t === "[" || t === "{") level++;
    prev = t;
    if (result.length > 2000000) return toast("Formatted text would exceed the size limit");
  }
  set(result);
};
$("#mini").onclick = () => set(tokens.join(""));
$("#expand").onclick = () => {
  query.value = "";
  selected = selected || nodes[0];
  nodes.forEach((n) => (n.open = true));
  render();
};
$("#collapse").onclick = () => {
  query.value = "";
  nodes.forEach((n) => (n.open = false));
  selected = nodes[0];
  render();
};
query.oninput = () => {
  selected = query.value.trim() ? null : nodes[0];
  limit = 400;
  tree.scrollTop = 0;
  render();
};
$("#cp").onclick = () => copy(path(selected));
$("#cv").onclick = () => copy(raw.value.slice(selected.start, selected.end));
$("#copy").onclick = () => copy(raw.value);
$("#save").onclick = () =>
  download(new Blob([raw.value], { type: "application/json" }), "data.json");
$("#example").onclick = () => {
  if (!raw.value || raw.value === sample || confirm("Replace current data with the example?"))
    set(sample);
};
$("#clear").onclick = () => {
  set("");
  raw.focus();
};
$("#open").onclick = () => $("#file").click();
files(async (f) => {
  if (f.size > 2000000) return toast("Open a file up to 2 MB");
  try {
    set(await f.text());
  } catch {
    toast("Could not read this file");
  }
});
set(sample);
if (location.hash === "#search") {
  query.value = "altitude";
  query.oninput();
}
if (location.hash === "#large-ids")
  set('{"invoice": 9007199254740993123, "total": 1.2300e+6, "paid": false}');
if (location.hash === "#blank") set("");
