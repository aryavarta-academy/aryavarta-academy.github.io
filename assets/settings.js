// Aryavarta Academy: extra settings (gear button, toggle switches, comfort options)
(() => {
  const KEY = "aaah-opts";
  const DEF = { clear: false, shake: true, flicker: true, fov: 68, bright: 1, fps: false };
  let opt;
  try { opt = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { opt = Object.assign({}, DEF); }
  if (opt.grain === false && opt.clear === false) opt.clear = true; delete opt.grain;
  Object.defineProperty(opt, "grain", { get() { return !opt.clear; }, enumerable: false });
  window.__opt = opt;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(opt)); } catch (e) {} apply(); };

  const GEAR = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.4 7.4 0 0 0 1.7 1l.3 2.6h4l.4-2.6a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" transform="translate(-1 0)"/></svg>';

  function apply() {
    const g = window.__game;
    const cv = document.querySelector("canvas");
    if (cv) cv.style.filter = opt.bright === 1 ? "" : `brightness(${opt.bright})`;
    if (g && g.camera && g.camera.fov !== opt.fov) { g.camera.fov = opt.fov; g.camera.updateProjectionMatrix(); }
    if (g && g.post && g.post.uniforms.grain) g.post.uniforms.grain.value = opt.grain ? 1 : 0;
    const st = document.getElementById("mj-static");
    if (st && !opt.grain) st.style.opacity = "0";
    fpsEl.style.display = opt.fps ? "block" : "none";
  }

  // FPS counter
  const fpsEl = document.createElement("div");
  fpsEl.id = "fps-meter";
  document.body.appendChild(fpsEl);
  let fr = 0, last = performance.now();
  (function tick(t) { fr++; if (t - last > 500) { fpsEl.textContent = Math.round(fr * 1000 / (t - last)) + " FPS"; fr = 0; last = t; } requestAnimationFrame(tick); })(last);

  // Gear buttons on the title screen and the pause menu
  function addGear(screenId) {
    const scr = document.getElementById(screenId);
    if (!scr || scr.querySelector(".gear-btn")) return;
    const b = document.createElement("button");
    b.className = "small-btn gear-btn";
    b.type = "button";
    b.title = "Settings";
    b.setAttribute("aria-label", "Settings");
    b.innerHTML = GEAR;
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      const s = scr.querySelector('[data-action="settings"]');
      s && s.click();
    });
    scr.appendChild(b);
    if (screenId === "title") {
      const place = () => { const pb = scr.querySelector(".patch-btn"); if (!pb) return; const r = pb.getBoundingClientRect(), s = scr.getBoundingClientRect(); if (!r.width) return; b.style.right = (s.right - r.left + 8) + "px"; b.style.top = (r.top - s.top) + "px"; b.style.height = r.height + "px"; };
      place(); addEventListener("resize", place); new MutationObserver(place).observe(scr, { attributes: true, attributeFilter: ["class"] });
    }
  }

  // Turn every settings checkbox into a toggle switch and add the new options
  function row(html) { const d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }
  function buildSettings() {
    const box = document.querySelector("#settings .menu-box");
    if (!box || box.querySelector("#set-clear")) return;
    const back = box.querySelector('[data-action="back"]');
    const add = (el) => box.insertBefore(el, back);

    add(row('<h3 class="set-h">Screen</h3>'));
    add(row('<label>Clear screen (no grain or lines) <input type="checkbox" id="set-clear"></label>'));
    add(row('<label>Brightness <input type="range" id="set-bright" min="0.6" max="1.8" step="0.05"><span id="set-bright-v"></span></label>'));
    add(row('<label>Field of view <input type="range" id="set-fov" min="55" max="100" step="1"><span id="set-fov-v"></span></label>'));
    add(row('<label>Show FPS <input type="checkbox" id="set-fps"></label>'));
    add(row('<h3 class="set-h">Comfort</h3>'));
    add(row('<label>Camera shake <input type="checkbox" id="set-shake"></label>'));
    add(row('<label>Flickering lights <input type="checkbox" id="set-flicker"></label>'));
    const reset = row('<button type="button" class="small-btn set-reset">Reset to defaults</button>');
    add(reset);

    // move the old checkboxes into the Screen / Comfort groups for a tidy layout
    const crt = box.querySelector("#set-crt"), inv = box.querySelector("#set-inv"), sc = box.querySelector("#set-scares");
    const grainRow = box.querySelector("#set-clear").closest("label");
    crt && box.insertBefore(crt.closest("label"), grainRow.nextSibling);
    const comfortH = box.querySelectorAll(".set-h")[1];
    if (inv) box.insertBefore(inv.closest("label"), comfortH.nextSibling);
    if (sc) box.insertBefore(sc.closest("label"), reset);

    const bind = (id, k, num) => {
      const el = box.querySelector("#" + id), v = box.querySelector("#" + id + "-v");
      const show = () => { if (v) v.textContent = k === "bright" ? Math.round(opt[k] * 100) + "%" : opt[k] + (k === "fov" ? "°" : ""); };
      if (el.type === "checkbox") el.checked = !!opt[k]; else el.value = opt[k];
      show();
      el.addEventListener("input", () => { opt[k] = el.type === "checkbox" ? el.checked : num ? +el.value : el.value; show(); save(); });
      el.addEventListener("change", () => { opt[k] = el.type === "checkbox" ? el.checked : num ? +el.value : el.value; show(); save(); });
    };
    bind("set-clear", "clear"); bind("set-fps", "fps"); bind("set-shake", "shake"); bind("set-flicker", "flicker");
    bind("set-bright", "bright", true); bind("set-fov", "fov", true);

    reset.addEventListener("click", () => {
      Object.assign(opt, DEF); save();
      for (const k of ["clear", "fps", "shake", "flicker"]) box.querySelector("#set-" + k).checked = opt[k];
      for (const k of ["bright", "fov"]) { const el = box.querySelector("#set-" + k); el.value = opt[k]; el.dispatchEvent(new Event("input")); }
      const g = window.__game;
      const fire = (id, val) => { const el = box.querySelector(id); if (!el) return; el.checked = val; el.dispatchEvent(new Event("change", { bubbles: true })); };
      fire("#set-crt", true); fire("#set-inv", false); fire("#set-scares", true);
      if (g) { const s = box.querySelector("#set-sens"); if (s) { s.value = 1; s.dispatchEvent(new Event("input", { bubbles: true })); } const vl = box.querySelector("#set-vol"); if (vl) { vl.value = .8; vl.dispatchEvent(new Event("input", { bubbles: true })); } }
    });

    // add the higher resolutions people are already using
    const res = box.querySelector("#set-res");
    if (res && !res.querySelector('option[value="720"]')) {
      res.insertAdjacentHTML("beforeend", '<option value="720">720p (sharp)</option><option value="1080">1080p (sharpest)</option>');
      const g = window.__game; if (g && g.settings) res.value = String(g.settings.res);
    }
  }

  function init() {
    addGear("title"); addGear("pause"); buildSettings(); apply();
    // keep FOV/brightness applied once the game exists
    let n = 0; const iv = setInterval(() => { apply(); const r = document.querySelector("#set-res"), g = window.__game; g && g.settings && r && (r.value = String(g.settings.res)); if (++n > 40) clearInterval(iv); }, 250);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
