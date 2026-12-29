// Aryavarta Academy: After Hours — install as an app (PC via Edge/Chrome, Android, iPhone).
(() => {
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  const installed = () =>
    matchMedia("(display-mode: fullscreen)").matches ||
    matchMedia("(display-mode: standalone)").matches ||
    navigator.standalone === true;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  let deferred = null;
  const build = () => {
    const title = document.getElementById("title");
    if (!title) return setTimeout(build, 50);
    if (installed()) return;

    const css = document.createElement("style");
    css.textContent = `
      .install-btn { position: absolute; top: 18px; left: 18px; width: auto; padding: 8px 14px; font-size: 11px; letter-spacing: 3px;
        opacity: .85; z-index: 2; display: none; }
      .install-btn:hover { opacity: 1; }
      #install-help { position: fixed; inset: 0; z-index: 50; display: none; align-items: center; justify-content: center;
        background: rgba(0,0,0,.85); }
      #install-help .box { max-width: min(420px, 86vw); background: #120605; border: 1px solid #a32a22; padding: 22px 24px;
        color: #c9bfa3; font-size: 14px; line-height: 1.6; text-align: left; }
      #install-help h3 { color: #ff4a3a; letter-spacing: 4px; font-size: 13px; margin: 0 0 10px; font-weight: normal; }
      #install-help ol { margin: 0 0 14px; padding-left: 20px; }
      #install-help button { width: 100%; }
    `;
    document.head.appendChild(css);

    const btn = document.createElement("button");
    btn.className = "small-btn install-btn";
    btn.textContent = "Install App";
    title.appendChild(btn);

    const help = document.createElement("div");
    help.id = "install-help";
    help.innerHTML = `<div class="box"><h3>INSTALL THE APP</h3><div id="install-steps"></div><button id="install-close">Got it</button></div>`;
    document.body.appendChild(help);
    help.querySelector("#install-close").addEventListener("click", (e) => { e.stopPropagation(); help.style.display = "none"; });

    const showHelp = () => {
      const steps = isIOS
        ? `<ol><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (square with an arrow).</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol>`
        : /Android/i.test(navigator.userAgent)
        ? `<ol><li>Open this page in <b>Chrome</b>.</li><li>Tap the <b>⋮</b> menu at the top right.</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li></ol>`
        : `<ol><li>Open this page in <b>Edge</b> or <b>Chrome</b>.</li><li>Click the <b>App available</b> / install icon at the right end of the address bar.</li><li>Click <b>Install</b>. The game opens in its own window and appears in your Start menu.</li></ol>`;
      help.querySelector("#install-steps").innerHTML = steps;
      help.style.display = "flex";
    };

    btn.addEventListener("click", async (e) => {
      e.stopPropagation();
      if (deferred) {
        deferred.prompt();
        try { await deferred.userChoice; } catch {}
        deferred = null;
        if (installed()) btn.style.display = "none";
        return;
      }
      showHelp();
    });

    // Show the button where installing is possible (or explainable).
    btn.style.display = "block";
    window.__installBtn = btn;
  };

  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; if (window.__installBtn) window.__installBtn.style.display = "block"; });
  window.addEventListener("appinstalled", () => { deferred = null; if (window.__installBtn) window.__installBtn.style.display = "none"; });
  build();
})();
