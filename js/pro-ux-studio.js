/* ==========================================================================
   Pro UX Studio, Diagnostics, Games & Gamification Module (391–615)
   ========================================================================== */

(function () {
  const ACH_KEY = "portfolio_achievements_v1";
  const POLL_KEY = "portfolio_project_poll_v1";
  const CHAI_KEY = "portfolio_chai_count";

  const BADGES = [
    { id: "explorer", label: "Portfolio Explorer", desc: "Visited and scrolled through the portfolio" },
    { id: "nightowl", label: "Night Owl", desc: "Checked out Dark Mode" },
    { id: "hacker", label: "Terminal Hacker", desc: "Ran CLI commands in the Hero terminal" },
    { id: "bookmarker", label: "Curator", desc: "Saved a favorite project" },
    { id: "konami", label: "Konami Master", desc: "Entered the secret Konami code" },
    { id: "gamer", label: "Arcade Player", desc: "Played a portfolio mini-game" },
  ];

  function getUnlocked() {
    try {
      return new Set(JSON.parse(localStorage.getItem(ACH_KEY) || "[]"));
    } catch {
      return new Set();
    }
  }

  function unlockBadge(id) {
    const set = getUnlocked();
    if (set.has(id)) return;
    set.add(id);
    localStorage.setItem(ACH_KEY, JSON.stringify([...set]));
    const badge = BADGES.find((b) => b.id === id);
    if (badge) window.PortfolioToast?.show(`Badge Unlocked: ${badge.label}!`, "success");
  }

  window.PortfolioAchievements = { unlock: unlockBadge };

  // ---------- 1. URL Query Theme Override & Console Greeting (#435, #567) ----------
  function initThemeOverridesAndConsole() {
    const params = new URLSearchParams(location.search);
    const theme = params.get("theme");
    const accent = params.get("accent");
    if (theme === "light" || theme === "dark") {
      const isLight = document.documentElement.classList.contains("theme-light");
      if ((theme === "light" && !isLight) || (theme === "dark" && isLight)) {
        document.getElementById("theme-toggle")?.click();
      }
    }
    if (accent) {
      document.querySelector(`.accent-option[data-accent-choice="${accent}"]`)?.click();
    }

    if (window.console && console.log) {
      console.log(
        "%c Shashank Bisht Portfolio %c Built with HTML5, CSS3 & Modular Vanilla JS ",
        "background:#6366f1;color:#fff;padding:4px 8px;border-radius:4px 0 0 4px;font-weight:bold;",
        "background:#18181b;color:#a5b4fc;padding:4px 8px;border-radius:0 4px 4px 0;"
      );
    }
  }

  // ---------- 2. Reading Guide, CRT Overlay, Layout Grid, Outliner & FPS Meter (#443, #571, #572, #578) ----------
  function initVisualHelpers() {
    const ruler = document.createElement("div");
    ruler.className = "reading-guide-ruler";
    document.body.appendChild(ruler);
    document.addEventListener("mousemove", (e) => {
      if (ruler.style.display === "block") ruler.style.top = `${e.clientY - 14}px`;
    });

    const crt = document.createElement("div");
    crt.className = "crt-overlay";
    document.body.appendChild(crt);

    const grid = document.createElement("div");
    grid.className = "dev-grid-overlay";
    grid.innerHTML = Array.from({ length: 12 }, () => `<div class="dev-grid-col"></div>`).join("");
    document.body.appendChild(grid);

    const fpsEl = document.createElement("div");
    fpsEl.className = "fps-badge";
    fpsEl.textContent = "60 FPS";
    document.body.appendChild(fpsEl);

    let frames = 0;
    let lastT = performance.now();
    function fpsLoop(t) {
      frames++;
      if (t - lastT >= 1000) {
        if (fpsEl.classList.contains("open")) fpsEl.textContent = `${frames} FPS`;
        frames = 0;
        lastT = t;
      }
      requestAnimationFrame(fpsLoop);
    }
    requestAnimationFrame(fpsLoop);

    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.shiftKey && e.key.toUpperCase() === "G") {
        grid.classList.toggle("open");
        window.PortfolioToast?.show("12-Column Grid Overlay toggled", "info");
      } else if (e.shiftKey && e.key.toUpperCase() === "O") {
        const cur = document.documentElement.getAttribute("data-outlines") === "true";
        document.documentElement.setAttribute("data-outlines", cur ? "false" : "true");
        window.PortfolioToast?.show("Element Outliner toggled", "info");
      }
    });

    window.PortfolioVisualHelpers = {
      toggleRuler: (on) => { ruler.style.display = on ? "block" : "none"; },
      toggleFps: (on) => { fpsEl.classList.toggle("open", on); },
    };
  }

  // ---------- 3. Konami Code, Snake, Memory Match, Poll, Chai, Pixel Editor & Certificate (#591–#615) ----------
  function initGamificationAndFun() {
    const seq = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let pos = 0;
    document.addEventListener("keydown", (e) => {
      if (e.key === seq[pos] || e.key.toLowerCase() === seq[pos]) {
        pos++;
        if (pos === seq.length) {
          pos = 0;
          unlockBadge("konami");
          window.PortfolioConfetti?.launch();
          openTrophyCase();
        }
      } else {
        pos = 0;
      }
    });

    // Inject Community Poll, Chai Counter & Trophy Case strip before Footer on index.html
    const footer = document.querySelector("footer.footer");
    const isHome = !!document.getElementById("contact");
    if (isHome && footer && !document.getElementById("community-fun-strip")) {
      const strip = document.createElement("section");
      strip.id = "community-fun-strip";
      strip.className = "section";
      strip.style.paddingTop = "0";

      const pollData = JSON.parse(localStorage.getItem(POLL_KEY) || '{"TaskFlow":3,"StoreFront":2,"DevPortfolio":4}');
      const chaiCount = parseInt(localStorage.getItem(CHAI_KEY) || "12", 10);
      const tips = [
        "Tip: Use semantic <main> and <section> tags for instant screen-reader structure.",
        "Tip: Prefer textContent over innerHTML for user-supplied strings to prevent XSS.",
        "Tip: Cache public API calls in sessionStorage to protect rate limits.",
      ];
      const dailyTip = tips[new Date().getDate() % tips.length];

      strip.innerHTML = `
        <div class="container">
          <div class="radar-matrix-grid">
            <div class="insight-card">
              <h3 class="insight-card-title"><i data-lucide="bar-chart-2"></i> Visitor Favorite Project Poll</h3>
              <div id="poll-bars" style="display:flex;flex-direction:column;gap:0.5rem;"></div>
              <p style="font-size:0.78rem;color:var(--color-text-muted);margin-top:0.75rem;">${dailyTip}</p>
            </div>
            <div class="insight-card">
              <h3 class="insight-card-title"><i data-lucide="trophy"></i> Interactive Fun &amp; Extras</h3>
              <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
                <button type="button" class="btn btn-outline" id="chai-btn" style="padding:0.45rem 0.9rem;font-size:0.82rem;">Buy Virtual Chai (<span id="chai-num">${chaiCount}</span>)</button>
                <button type="button" class="btn btn-outline" id="open-trophy-btn" style="padding:0.45rem 0.9rem;font-size:0.82rem;">Badges</button>
                <button type="button" class="btn btn-outline" id="open-snake-btn" style="padding:0.45rem 0.9rem;font-size:0.82rem;">Snake Game</button>
                <button type="button" class="btn btn-outline" id="open-memory-btn" style="padding:0.45rem 0.9rem;font-size:0.82rem;">Memory Match</button>
                <button type="button" class="btn btn-outline" id="open-pixel-btn" style="padding:0.45rem 0.9rem;font-size:0.82rem;">Pixel Avatar</button>
                <button type="button" class="btn btn-outline" id="open-diag-btn" style="padding:0.45rem 0.9rem;font-size:0.82rem;">Diagnostics</button>
              </div>
            </div>
          </div>
        </div>
      `;
      footer.parentNode.insertBefore(strip, footer);

      function renderPoll() {
        const box = strip.querySelector("#poll-bars");
        const total = Object.values(pollData).reduce((a, b) => a + b, 0) || 1;
        box.innerHTML = Object.entries(pollData)
          .map(([name, val]) => {
            const pct = Math.round((val / total) * 100);
            return `<button type="button" class="preset-chip" data-vote="${name}" style="display:flex;justify-content:space-between;width:100%;border-radius:8px;padding:0.45rem 0.75rem;"><span>${name}</span><span>${pct}% (${val})</span></button>`;
          })
          .join("");
        box.querySelectorAll("[data-vote]").forEach((btn) => {
          btn.onclick = () => {
            const k = btn.getAttribute("data-vote");
            pollData[k] = (pollData[k] || 0) + 1;
            localStorage.setItem(POLL_KEY, JSON.stringify(pollData));
            renderPoll();
            window.PortfolioToast?.show(`Voted for ${k}!`, "success");
          };
        });
      }
      renderPoll();

      strip.querySelector("#chai-btn").onclick = () => {
        const next = parseInt(localStorage.getItem(CHAI_KEY) || "12", 10) + 1;
        localStorage.setItem(CHAI_KEY, String(next));
        strip.querySelector("#chai-num").textContent = String(next);
        window.PortfolioToast?.show("Cheers! Thanks for the virtual chai!", "success");
      };

      strip.querySelector("#open-trophy-btn").onclick = openTrophyCase;
      strip.querySelector("#open-snake-btn").onclick = openSnake;
      strip.querySelector("#open-memory-btn").onclick = openMemory;
      strip.querySelector("#open-pixel-btn").onclick = openPixelEditor;
      strip.querySelector("#open-diag-btn").onclick = openDiagnostics;

      if (window.lucide) lucide.createIcons({ nodes: [strip] });
    }

    unlockBadge("explorer");
    if (!document.documentElement.classList.contains("theme-light")) unlockBadge("nightowl");
    window.addEventListener("portfolio:bookmarks-updated", () => unlockBadge("bookmarker"));
  }

  function showModal(id, title, bodyHtml, onInit) {
    let bd = document.getElementById(id);
    if (!bd) {
      bd = document.createElement("div");
      bd.className = "portfolio-modal-backdrop";
      bd.id = id;
      bd.innerHTML = `<div class="portfolio-modal"><div class="modal-header"><h2 class="modal-title">${title}</h2><button type="button" class="modal-close-btn" data-close-m aria-label="Close"><i data-lucide="x"></i></button></div><div class="modal-body-slot"></div></div>`;
      document.body.appendChild(bd);
      bd.addEventListener("click", (e) => {
        if (e.target === bd || e.target.closest("[data-close-m]")) bd.classList.remove("open");
      });
    }
    const slot = bd.querySelector(".modal-body-slot");
    slot.innerHTML = bodyHtml;
    bd.classList.add("open");
    if (window.lucide) lucide.createIcons({ nodes: [bd] });
    if (onInit) onInit(slot);
  }

  function openTrophyCase() {
    const unlocked = getUnlocked();
    showModal(
      "trophy-modal",
      `Achievement Badges (${unlocked.size} / ${BADGES.length})`,
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0.65rem;">
        ${BADGES.map((b) => {
          const ok = unlocked.has(b.id);
          return `<div style="padding:0.75rem;border-radius:10px;border:1px solid ${ok ? "var(--color-accent)" : "var(--color-border)"};opacity:${ok ? 1 : 0.5};background:var(--color-bg);">
            <div style="font-weight:700;">${ok ? "🏆 " : "🔒 "}${b.label}</div>
            <div style="font-size:0.78rem;color:var(--color-text-secondary);margin-top:0.25rem;">${b.desc}</div>
          </div>`;
        }).join("")}
      </div>
      <div style="display:flex;gap:0.5rem;margin-top:1rem;flex-wrap:wrap;justify-content:flex-end;">
        <button type="button" class="btn btn-outline" id="reset-ach-btn">Reset Progress</button>
        <button type="button" class="btn btn-primary" id="dl-cert-btn">Download Explorer Certificate</button>
      </div>`,
      (slot) => {
        slot.querySelector("#reset-ach-btn").onclick = () => {
          localStorage.removeItem(ACH_KEY);
          openTrophyCase();
        };
        slot.querySelector("#dl-cert-btn").onclick = () => {
          const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><rect width="800" height="450" fill="#0b0b12" stroke="#6366f1" stroke-width="6"/><text x="400" y="120" text-anchor="middle" fill="#a5b4fc" font-size="28" font-family="Arial">CERTIFICATE OF EXPLORATION</text><text x="400" y="210" text-anchor="middle" fill="#ffffff" font-size="38" font-weight="bold" font-family="Arial">Shashank Bisht Portfolio</text><text x="400" y="280" text-anchor="middle" fill="#a6a6ad" font-size="20" font-family="Arial">Unlocked ${unlocked.size} of ${BADGES.length} Explorer Badges</text></svg>`;
          const a = document.createElement("a");
          a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
          a.download = "portfolio-explorer-certificate.svg";
          a.click();
        };
      }
    );
  }

  function openSnake() {
    unlockBadge("gamer");
    showModal(
      "snake-modal",
      "Snake Mini-Game (Arrow Keys)",
      `<div style="text-align:center;">
         <canvas id="snake-cv" width="280" height="280" style="background:#08080a;border:1px solid var(--color-border);border-radius:8px;"></canvas>
         <div id="snake-score" style="margin-top:0.5rem;font-weight:700;color:var(--color-accent);">Score: 0</div>
       </div>`,
      (slot) => {
        const cv = slot.querySelector("#snake-cv");
        const ctx = cv.getContext("2d");
        let snake = [{ x: 7, y: 7 }];
        let dir = { x: 1, y: 0 };
        let food = { x: 10, y: 10 };
        let score = 0;

        const keyFn = (e) => {
          if (e.key === "ArrowUp" && dir.y === 0) dir = { x: 0, y: -1 };
          else if (e.key === "ArrowDown" && dir.y === 0) dir = { x: 0, y: 1 };
          else if (e.key === "ArrowLeft" && dir.x === 0) dir = { x: -1, y: 0 };
          else if (e.key === "ArrowRight" && dir.x === 0) dir = { x: 1, y: 0 };
        };
        document.addEventListener("keydown", keyFn);

        const iv = setInterval(() => {
          if (!document.getElementById("snake-modal")?.classList.contains("open")) {
            clearInterval(iv);
            document.removeEventListener("keydown", keyFn);
            return;
          }
          const head = { x: (snake[0].x + dir.x + 14) % 14, y: (snake[0].y + dir.y + 14) % 14 };
          snake.unshift(head);
          if (head.x === food.x && head.y === food.y) {
            score++;
            slot.querySelector("#snake-score").textContent = `Score: ${score}`;
            food = { x: Math.floor(Math.random() * 14), y: Math.floor(Math.random() * 14) };
          } else {
            snake.pop();
          }
          ctx.clearRect(0, 0, 280, 280);
          ctx.fillStyle = "#22c55e";
          ctx.fillRect(food.x * 20 + 2, food.y * 20 + 2, 16, 16);
          ctx.fillStyle = "#6366f1";
          snake.forEach((s) => ctx.fillRect(s.x * 20 + 1, s.y * 20 + 1, 18, 18));
        }, 140);
      }
    );
  }

  function openMemory() {
    unlockBadge("gamer");
    const pairs = ["JS", "Node", "SQL", "Git", "CSS", "HTML", "JS", "Node", "SQL", "Git", "CSS", "HTML"].sort(() => Math.random() - 0.5);
    let open = [];
    let matched = 0;

    showModal(
      "memory-modal",
      "Tech Stack Memory Match",
      `<div class="memory-grid">${pairs.map((_, i) => `<button type="button" class="memory-tile" data-mi="${i}">?</button>`).join("")}</div>`,
      (slot) => {
        slot.querySelectorAll("[data-mi]").forEach((btn) => {
          btn.onclick = () => {
            const i = parseInt(btn.getAttribute("data-mi"), 10);
            if (btn.classList.contains("matched") || open.some((o) => o.i === i) || open.length === 2) return;
            btn.textContent = pairs[i];
            open.push({ i, btn });
            if (open.length === 2) {
              const [a, b] = open;
              if (pairs[a.i] === pairs[b.i]) {
                a.btn.classList.add("matched");
                b.btn.classList.add("matched");
                matched += 2;
                open = [];
                if (matched === pairs.length) {
                  window.PortfolioConfetti?.launch();
                  window.PortfolioToast?.show("You matched the whole tech stack!", "success");
                }
              } else {
                setTimeout(() => {
                  a.btn.textContent = "?";
                  b.btn.textContent = "?";
                  open = [];
                }, 650);
              }
            }
          };
        });
      }
    );
  }

  function openPixelEditor() {
    showModal(
      "pixel-modal",
      "8x8 Pixel Avatar Editor",
      `<div style="text-align:center;">
         <input type="color" id="px-color" value="#6366f1" />
         <div class="pixel-grid">${Array.from({ length: 64 }, () => `<div class="pixel-cell"></div>`).join("")}</div>
         <button type="button" class="btn btn-outline" id="px-clear">Clear Canvas</button>
       </div>`,
      (slot) => {
        const col = slot.querySelector("#px-color");
        slot.querySelectorAll(".pixel-cell").forEach((c) => {
          c.onclick = () => { c.style.background = c.style.background ? "" : col.value; };
        });
        slot.querySelector("#px-clear").onclick = () => {
          slot.querySelectorAll(".pixel-cell").forEach((c) => (c.style.background = ""));
        };
      }
    );
  }

  function openDiagnostics() {
    const swStatus = "serviceWorker" in navigator ? (navigator.serviceWorker.controller ? "Active" : "Registered / Ready") : "Unsupported";
    const brokenIcons = document.querySelectorAll("i[data-lucide]").length;
    const keys = Object.keys(localStorage).filter((k) => k.startsWith("portfolio"));

    showModal(
      "diag-modal",
      "Site Diagnostics & Developer Tools",
      `<div style="display:flex;flex-direction:column;gap:0.65rem;font-size:0.88rem;">
         <div><strong>Service Worker:</strong> ${swStatus}</div>
         <div><strong>Unrendered Lucide Icons:</strong> ${brokenIcons}</div>
         <div><strong>Saved LocalStorage Keys:</strong> ${keys.length} (${keys.join(", ") || "none"})</div>
         <div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-top:0.5rem;">
           <button type="button" class="preset-chip" id="dg-fps">Toggle FPS Meter</button>
           <button type="button" class="preset-chip" id="dg-ruler">Toggle Reading Ruler</button>
           <button type="button" class="preset-chip" id="dg-oled">OLED Black Mode</button>
           <button type="button" class="preset-chip" id="dg-mono">Monochrome Preview</button>
           <button type="button" class="preset-chip" id="dg-links">Highlight Links</button>
           <button type="button" class="preset-chip" id="dg-copy">Copy Diagnostic Report</button>
         </div>
       </div>`,
      (slot) => {
        let fpsOn = false, rulerOn = false;
        slot.querySelector("#dg-fps").onclick = () => { fpsOn = !fpsOn; window.PortfolioVisualHelpers?.toggleFps(fpsOn); };
        slot.querySelector("#dg-ruler").onclick = () => { rulerOn = !rulerOn; window.PortfolioVisualHelpers?.toggleRuler(rulerOn); };
        slot.querySelector("#dg-oled").onclick = () => {
          const on = document.documentElement.getAttribute("data-oled") === "true";
          document.documentElement.setAttribute("data-oled", on ? "false" : "true");
        };
        slot.querySelector("#dg-mono").onclick = () => {
          const on = document.documentElement.getAttribute("data-monochrome") === "true";
          document.documentElement.setAttribute("data-monochrome", on ? "false" : "true");
        };
        slot.querySelector("#dg-links").onclick = () => {
          const on = document.documentElement.getAttribute("data-highlight-links") === "true";
          document.documentElement.setAttribute("data-highlight-links", on ? "false" : "true");
        };
        slot.querySelector("#dg-copy").onclick = async () => {
          const report = `URL: ${location.href}\nSW: ${swStatus}\nUnrendered Icons: ${brokenIcons}\nKeys: ${keys.length}`;
          await navigator.clipboard.writeText(report).catch(() => {});
          window.PortfolioToast?.show("Diagnostic report copied!", "success");
        };
      }
    );
  }

  window.PortfolioGamification = { openTrophyCase, openSnake, openMemory };

  function init() {
    initThemeOverridesAndConsole();
    initVisualHelpers();
    initGamificationAndFun();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
