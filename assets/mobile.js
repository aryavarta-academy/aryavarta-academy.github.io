// Aryavarta Academy: After Hours — touch controls for phones and tablets.
(() => {
  const q = new URLSearchParams(location.search);
  const touch = q.get("touch") === "1" || (q.get("touch") !== "0" &&
    window.matchMedia && matchMedia("(pointer: coarse)").matches && navigator.maxTouchPoints > 0);
  if (!touch) return;

  const start = () => {
    const g = window.__game;
    if (!g || !document.getElementById("hud")) return setTimeout(start, 50);
    g.noLock = true;
    document.documentElement.classList.add("touch");

    const css = document.createElement("style");
    css.textContent = `
      html.touch, html.touch body { overscroll-behavior: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
      html.touch #game, html.touch #game canvas { touch-action: none; }
      #mc { position: fixed; inset: 0; z-index: 30; pointer-events: none; font-family: "Segoe UI", Helvetica, Arial, sans-serif; }
      #mc .zone { position: absolute; top: 0; bottom: 0; pointer-events: auto; touch-action: none; }
      #mc-move { left: 0; width: 42%; }
      #mc-look { right: 0; width: 58%; }
      #mc-base { position: absolute; width: 120px; height: 120px; margin: -60px 0 0 -60px; border-radius: 50%;
        border: 2px solid rgba(225,218,200,.35); background: rgba(0,0,0,.25); display: none; pointer-events: none; }
      #mc-knob { position: absolute; left: 50%; top: 50%; width: 52px; height: 52px; margin: -26px 0 0 -26px; border-radius: 50%;
        background: rgba(225,218,200,.45); border: 2px solid rgba(255,255,255,.5); }
      #mc-hint { position: absolute; left: 6%; bottom: 18%; color: rgba(225,218,200,.4); font-size: 12px; letter-spacing: 3px; pointer-events: none; }
      #mc .btn { position: absolute; pointer-events: auto; touch-action: none; border-radius: 50%; display: flex; align-items: center; justify-content: center;
        color: #ece4cc; font-size: 12px; font-weight: 600; letter-spacing: 2px; background: rgba(0,0,0,.45); border: 2px solid rgba(225,218,200,.4);
        text-shadow: 0 1px 2px #000; }
      #mc .btn.on { background: rgba(163,42,34,.65); border-color: #ff5a4a; }
      #mc .btn.press { transform: scale(.92); background: rgba(225,218,200,.3); }
      #mc-use { right: 24px; bottom: 96px; width: 78px; height: 78px; font-size: 15px; }
      #mc-run { right: 116px; bottom: 34px; width: 70px; height: 70px; }
      #mc-light { right: 24px; bottom: 190px; width: 58px; height: 58px; }
      #mc-chat { right: 124px; top: 16px; width: 54px; height: 44px; border-radius: 10px; font-size: 10px; letter-spacing: 1px; }
      #mc-crouch { right: 112px; bottom: 124px; width: 58px; height: 58px; font-size: 10px; }
      #mc-fire { right: 104px; bottom: 210px; width: 70px; height: 70px; display: none; background: rgba(120,20,10,.6); border-color: #ff8a5a; font-size: 10px; }
      #mc-drop { right: 186px; bottom: 214px; width: 50px; height: 50px; display: none; font-size: 10px; }
      #mc-pause { right: 16px; top: 16px; width: 44px; height: 44px; border-radius: 10px; font-size: 14px; letter-spacing: 0; }
      #mc-obj { right: 70px; top: 16px; width: 44px; height: 44px; border-radius: 10px; font-size: 18px; letter-spacing: 0; }
      #mc-rotate { position: fixed; left: 50%; top: 40%; transform: translate(-50%,-50%); z-index: 31; display: none; pointer-events: none;
        color: #ece4cc; background: rgba(0,0,0,.8); border: 1px solid #a32a22; padding: 12px 18px; text-align: center; font-size: 14px; letter-spacing: 2px; }
      @media (orientation: portrait) { #mc-rotate { display: block; } }
      html.touch #resume-hint { display: none !important; }
      html.touch #stamina { width: min(440px, 64vw); margin-left: calc(min(440px, 64vw) / -2); }
    `;
    document.head.appendChild(css);

    const hud = document.getElementById("hud");
    const mc = document.createElement("div");
    mc.id = "mc";
    mc.innerHTML = `
      <div class="zone" id="mc-move"><div id="mc-hint">MOVE</div><div id="mc-base"><div id="mc-knob"></div></div></div>
      <div class="zone" id="mc-look"></div>
      <div class="btn" id="mc-use">USE</div>
      <div class="btn" id="mc-run">RUN</div>
      <div class="btn" id="mc-light">LIGHT</div>
      <div class="btn" id="mc-crouch">CROUCH</div>
      <div class="btn" id="mc-chat">CHAT</div>
      <div class="btn" id="mc-fire">FIRE</div>
      <div class="btn" id="mc-drop">DROP</div>
      <div class="btn" id="mc-pause">❚❚</div>
      <div class="btn" id="mc-obj">☰</div>
      <div id="mc-rotate">Turn your phone sideways<br>for the best view</div>`;
    hud.appendChild(mc);
    const $ = (id) => document.getElementById(id);

    const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { code, key: code, bubbles: true }));
    const held = new Set();
    const hold = (code, on) => { if (on === held.has(code)) return; on ? held.add(code) : held.delete(code); key(code, on); };
    const tap = (code) => { key(code, true); setTimeout(() => key(code, false), 60); };
    const playing = () => g.state === "playing";

    // Movement: floating joystick on the left side.
    const base = $("mc-base"), knob = $("mc-knob"), move = $("mc-move");
    let mId = null, mx = 0, my = 0, run = false;
    const setMove = (x, y) => {
      const t = 0.38;
      hold("KeyW", y < -t); hold("KeyS", y > t); hold("KeyA", x < -t); hold("KeyD", x > t);
      hold("ShiftLeft", run && (Math.abs(x) > t || Math.abs(y) > t));
    };
    move.addEventListener("pointerdown", (e) => {
      if (mId !== null) return;
      mId = e.pointerId; mx = e.clientX; my = e.clientY; try { move.setPointerCapture(e.pointerId); } catch {}
      const r = move.getBoundingClientRect();
      base.style.left = (mx - r.left) + "px"; base.style.top = (my - r.top) + "px"; base.style.display = "block";
      knob.style.transform = ""; $("mc-hint").style.display = "none"; e.preventDefault();
    });
    move.addEventListener("pointermove", (e) => {
      if (e.pointerId !== mId) return;
      let dx = e.clientX - mx, dy = e.clientY - my; const d = Math.hypot(dx, dy), R = 52;
      if (d > R) { dx = dx / d * R; dy = dy / d * R; }
      knob.style.transform = `translate(${dx}px,${dy}px)`;
      if (playing()) setMove(dx / R, dy / R); else setMove(0, 0);
    });
    const endMove = (e) => {
      if (e.pointerId !== mId) return;
      mId = null; base.style.display = "none"; setMove(0, 0); run = false;
    };
    move.addEventListener("pointerup", endMove); move.addEventListener("pointercancel", endMove);

    // Looking: drag anywhere on the right side.
    const look = $("mc-look");
    let lId = null, lx = 0, ly = 0;
    look.addEventListener("pointerdown", (e) => { if (lId !== null) return; lId = e.pointerId; lx = e.clientX; ly = e.clientY; try { look.setPointerCapture(e.pointerId); } catch {} e.preventDefault(); });
    look.addEventListener("pointermove", (e) => {
      if (e.pointerId !== lId) return;
      const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
      if (playing() && g.player && !g.player.hidden) g.player.onMouse(dx * 2.4, dy * 2.4);
      else if (playing() && g.player) g.player.onMouse(dx * 1.6, dy * 1.6);
    });
    const endLook = (e) => { if (e.pointerId === lId) lId = null; };
    look.addEventListener("pointerup", endLook); look.addEventListener("pointercancel", endLook);

    // Buttons.
    const button = (id, fn) => {
      const b = $(id);
      b.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); b.classList.add("press"); fn(); });
      const up = () => b.classList.remove("press");
      b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up); b.addEventListener("pointerleave", up);
    };
    button("mc-use", () => { if (g.state === "note") tap("KeyE"); else if (playing()) tap("KeyE"); });
    button("mc-light", () => playing() && tap("KeyF"));
    button("mc-fire", () => playing() && g.monster && g.monster.useSel && g.monster.useSel());
    button("mc-drop", () => playing() && g.monster && g.monster.dropSel && g.monster.dropSel());
    button("mc-crouch", () => playing() && tap("KeyC"));
    button("mc-chat", () => { if (playing() && window.__chatOpen) { setMove(0, 0); window.__chatOpen(); } });
    button("mc-obj", () => playing() && tap("Tab"));
    button("mc-pause", () => { if (playing() || g.state === "note") { setMove(0, 0); tap("Escape"); } });
    button("mc-run", () => { run = !run; hold("ShiftLeft", run && ["KeyW","KeyS","KeyA","KeyD"].some(k => held.has(k))); });

    // Keep button lights in sync with the game.
    const prompt = $("prompt");
    const playOnly = ["mc-move", "mc-look", "mc-run", "mc-light", "mc-crouch", "mc-chat", "mc-obj"];
    let lastMode = "";
    const sync = () => {
      const p = g.player, mode = playing() ? "play" : g.state === "note" ? "note" : "off";
      if (mode !== lastMode) {
        lastMode = mode;
        mc.style.display = mode === "off" ? "none" : "block";
        for (const id of playOnly) $(id).style.display = mode === "play" ? "" : "none";
        if (mode !== "play") { mId = null; lId = null; base.style.display = "none"; }
      }
      if (p) {
        $("mc-light").classList.toggle("on", !!p.flashOn);
        $("mc-crouch").classList.toggle("on", !!p.crouched);
        $("mc-run").classList.toggle("on", run);
        $("mc-use").classList.toggle("on", !!(g.focus || p.hidden || g.state === "note"));
      }
      const it = g.monster && g.monster.selItem ? g.monster.selItem() : null, showIt = mode === "play" && it && !(p && p.hidden);
      $("mc-fire").style.display = showIt ? "flex" : "none";
      $("mc-drop").style.display = showIt ? "flex" : "none";
      if (it) { const lab = it.type === "shotgun" || it.type === "sling" ? "FIRE" : it.type === "battery" ? "BATTERY" : "KEY"; if ($("mc-fire").textContent !== lab) $("mc-fire").textContent = lab; }
      if (prompt && prompt.textContent.startsWith("[E] ")) prompt.textContent = "USE · " + prompt.textContent.slice(4);
      if (!playing() && held.size) { for (const c of [...held]) hold(c, false); run = false; }
      requestAnimationFrame(sync);
    };
    requestAnimationFrame(sync);

    // Go fullscreen and landscape when a game starts.
    document.addEventListener("click", (e) => {
      const b = e.target.closest && e.target.closest("button[data-action]");
      if (!b || !["single", "create-lobby", "join-lobby", "restart", "retry", "resume"].includes(b.dataset.action)) return;
      const el = document.documentElement;
      try { if (!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape").catch(() => {})).catch(() => {}); } catch {}
    }, true);

    // Explain the touch controls in the Controls panel.
    const keys = document.querySelector("#controls table.keys");
    if (keys) {
      keys.innerHTML = `
        <tr><td>Left thumb</td><td>Move (drag anywhere on the left)</td></tr>
        <tr><td>Right thumb</td><td>Look (drag anywhere on the right)</td></tr>
        <tr><td>RUN</td><td>Sprint on / off while moving forward</td></tr>
        <tr><td>USE</td><td>Interact, hide, read and close notes</td></tr>
        <tr><td>LIGHT</td><td>Torch: drains its battery, find spares around the campus</td></tr>
        <tr><td>CROUCH</td><td>Crouch (toggle) — slow, quiet, hard to see</td></tr>
        <tr><td>Slots</td><td>Tap a slot in the bar at the bottom to hold that item</td></tr>
        <tr><td>FIRE / BATTERY</td><td>Use the item you're holding (fire the shotgun, swap a torch battery)</td></tr>
        <tr><td>DROP</td><td>Drop the item you're holding</td></tr>
        <tr><td>☰</td><td>Show objectives</td></tr>
        <tr><td>❚❚</td><td>Pause</td></tr>`;
    }
  };
  start();
})();
