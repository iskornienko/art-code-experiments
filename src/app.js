import Alea from "alea";
import pieces from "../dist/catalog.js";
const $ = (q) => document.querySelector(q),
  form = $("form");
const names = Object.keys(pieces);
const query = new URLSearchParams(location.search);
let name = names.includes(query.get("study")) ? query.get("study") : "splits";
function configure() {
  $("#effect").textContent = pieces[name].physics || "";
  $("#motion").hidden = !pieces[name].physics;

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
    if (input.type === "checkbox") {
      input.checked = query.get(input.name) === "1";
      continue;
    }
    input.value = query.get(input.name);
    if (!input.value || !input.validity.valid) input.value = input.defaultValue;
  }
// During playback, replay the original random sequence. Sampling noise can
// involve hundreds of random draws per mark, particularly in the pollen study.
function sequence(seed) {
  const source = Alea(String(seed)),
    values = [];
  let position = 0;
  function sample(fn) {
    if (position === values.length) values.push(fn(source));
    return values[position++];
  }
  function rng() {
    return sample((next) => next());
  }
  rng.noise = sample;
  return () => {
    position = 0;
    return rng;
  };
}
const layers = new WeakMap();
function render(
  canvas,
  size,
  id,
  options = {},
  time = 0,
  rng = Alea(String(options.seed ?? 24)),
) {
  const { angle = 0, zoom = 100, hue = 0, paper = "#ffffff" } = options;
  const layer = layers.get(canvas) || document.createElement("canvas");
  layers.set(canvas, layer);
  layer.width = layer.height = canvas.width = canvas.height = size;
  const context = layer.getContext("2d");
  context.translate(size / 2, size / 2);
  context.rotate((angle * Math.PI) / 180);
  context.scale((size * zoom) / 50000, (size * zoom) / 50000);
  context.translate(-250, -250);
  pieces[id].default({
    context,
    rng,
    time,
    detail: options.detail === undefined ? undefined : Number(options.detail),
  });
  const output = canvas.getContext("2d");
  output.fillStyle = paper;
  output.fillRect(0, 0, size, size);
  output.filter = "hue-rotate(" + hue + "deg)";
  output.drawImage(layer, 0, 0);
}
const settings = () => Object.fromEntries(new FormData(form));
let frame,
  elapsed = 0;
function play() {
  cancelAnimationFrame(frame);
  elapsed = 0;
  const options = settings(),
    surface = $("#print");
  if (!options.physics) {
    render(surface, 1000, name, options);
    return;
  }
  const rewind = sequence(options.seed);
  let previous = performance.now();
  function tick(now) {
    const delta = now - previous;
    if (delta >= 1000 / 30) {
      previous = now;
      elapsed += Math.min(delta, 100) / 1000;
      render(surface, 1000, name, options, elapsed, rewind());
    }
    frame = requestAnimationFrame(tick);
  }
  tick(previous + 34);
}
function update() {
  $("#number").textContent =
    "Nº " +
    String(names.indexOf(name) + 1).padStart(2, "0") +
    " / " +
    names.length;
  $("h1").textContent = name.replaceAll("-", " ");
  $("p").textContent = pieces[name].rule;
  play();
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
    form.reset();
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
  render(c, 3000, name, settings(), elapsed);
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
