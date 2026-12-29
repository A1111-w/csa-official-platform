"use strict";

// Exported scene controls are tied to the original physical dimensions. Keep
// the retained display lists and light/animation layers separate.
const stationMesh = (() => {
  const estimator = import("/gradient.js");
  const sources = {
    island: "/assets/material/island.json",
    csa: "/assets/material/csa.json",
    support: "/assets/material/support.json",
    market: "/assets/material/market.json"
  };
  async function prepare(name,canvas) {
    const [response, module] = await Promise.all([fetch(sources[name]), estimator]);
    const field = await module.readGradientMesh(response, pixels => {
      const coarse = document.createElement("canvas");
      coarse.width=pixels.width;
      coarse.height=pixels.height;
      coarse.getContext("2d").putImageData(pixels,0,0);
      canvas.getContext("2d").drawImage(coarse,0,0,canvas.width,canvas.height);
    });
    const colors = await module.renderGradientMesh(field);
    return new ImageData(colors,field.width,field.height);
  }

  async function render(canvas, name) {
    try {
      const pixels = await prepare(name,canvas).catch(()=>prepare(name,canvas));
      if (pixels.width !== canvas.width || pixels.height !== canvas.height) throw Error("Unexpected surface size");
      canvas.getContext("2d").putImageData(pixels,0,0);
      canvas.dataset.surface = name;
      return true;
    } catch {
      canvas.dataset.unavailable = name;
      return false;
    }
  }
  const island = render(document.querySelector("#island"),"island");
  const jobs = new Set();
  let scheduled = false;
  function next() {
    if (scheduled || !jobs.size) return;
    scheduled = true;
    island.then(async () => {
      while (jobs.size) {
        const canvas = jobs.values().next().value;
        jobs.delete(canvas);
        await render(canvas,canvas.dataset.project);
      }
      scheduled = false;
    });
  }
  const visibility = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      jobs.add(entry.target);
      visibility.unobserve(entry.target);
    }
    next();
  },{rootMargin:"140px"});
  for (const canvas of document.querySelectorAll("[data-project]")) {
    if (visibility) visibility.observe(canvas);
    else jobs.add(canvas);
  }
  next();
  return island;
})();
