import Alea from "alea";
import pieces from "../dist/catalog.js";
const $ = (q) => document.querySelector(q),
  form = $("form");
const names = Object.keys(pieces);
const query = new URLSearchParams(location.search);
let name = names.includes(query.get("study")) ? query.get("study") : "splits";
function configure() {
  $("#parameter")?.remove();
  const p = pieces[name].parameter;
  if (!p) return;
  const label = document.createElement("label"),
    input = document.createElement("input");
  label.id = "parameter";
  Object.assign(input, {
    type: "range",
    name: "detail",
    min: p.min,
    max: p.max,
    defaultValue: p.initial,
  });
  label.append(p.label, input);
  form.children[0].after(label);
}
configure();
for (const input of form.elements)
  if (query.has(input.name)) {
    input.value = query.get(input.name);
    if (!input.value || !input.validity.valid) input.value = input.defaultValue;
  }
function render(canvas, size, id, options = {}) {
  const {
    seed = 24,
    angle = 0,
    zoom = 100,
    hue = 0,
    paper = "#faf8ec",
  } = options;
  const layer = document.createElement("canvas");
  layer.width = layer.height = canvas.width = canvas.height = size;
  const context = layer.getContext("2d");
  context.translate(size / 2, size / 2);
  context.rotate((angle * Math.PI) / 180);
  context.scale((size * zoom) / 50000, (size * zoom) / 50000);
  context.translate(-250, -250);
  pieces[id].default({
    context,
    rng: Alea(String(seed)),
    detail: options.detail === undefined ? undefined : Number(options.detail),
  });
  const output = canvas.getContext("2d");
  output.fillStyle = paper;
  output.fillRect(0, 0, size, size);
  output.filter = "hue-rotate(" + hue + "deg)";
  output.drawImage(layer, 0, 0);
}
const settings = () => Object.fromEntries(new FormData(form));
function update() {
  $("#number").textContent =
    "Nº " +
    String(names.indexOf(name) + 1).padStart(2, "0") +
    " / " +
    names.length;
  $("h1").textContent = name.replaceAll("-", " ");
  $("p").textContent = pieces[name].rule;
  render($("#print"), 1000, name, settings());
  history.replaceState(
    null,
    "",
    "?" + new URLSearchParams({ study: name, ...settings() }),
  );
  for (const b of document.querySelectorAll("nav button"))
    b.setAttribute("aria-current", b.value === name);
  $("#share").textContent = "Copy link";
}
for (const id of names) {
  const b = document.createElement("button"),
    c = document.createElement("canvas");
  b.value = id;
  b.append(c, id);
  $("nav").append(b);
  render(c, 260, id);
  b.onclick = () => {
    name = id;
    configure();
    update();
    window.scrollTo(0, 0);
  };
}
form.oninput = () => {
  if (form.checkValidity()) update();
};
form.onsubmit = (e) => e.preventDefault();
$("#shuffle").onclick = () => {
  form.elements.seed.value = Math.floor(Math.random() * 1000000);
  update();
};
$("#reset").onclick = () => {
  form.reset();
  update();
};
$("#share").onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    $("#share").textContent = "Link copied";
  } catch {
    prompt("Copy edition URL", location.href);
  }
};
$("#save").onclick = () => {
  const c = document.createElement("canvas"),
    a = document.createElement("a");
  render(c, 3000, name, settings());
  c.toBlob((blob) => {
    a.href = URL.createObjectURL(blob);
    a.download = name + "-" + settings().seed + ".png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
};
$("#read").onclick = async () => {
  $("a").href = "code/" + name + ".js";
  $("pre").textContent = await (await fetch($("a").href)).text();
  $("dialog").showModal();
};
$("#close").onclick = () => $("dialog").close();
update();
