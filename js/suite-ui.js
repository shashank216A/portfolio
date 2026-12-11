/* ==========================================================================
   Portfolio UI Suite
   - Service Worker registration (#43)
   - Circular Scroll Progress Back-to-Top & % Pill (#36, #109)
   - Floating Quick-Contact Dock (#90) & Recruiter Quick Pack (#91)
   - Theme Studio & Accessibility Panel (#37-#40, #101, #102, #107, #114)
   - Navbar Changelog Bell (#83), EN/HI Toggle (#96), Explorer Progress (#108)
   - Uses Modal (#62) & Mini Dev-Tools Suite (#72-#76)
   - Parallax Orbs (#105) & Logged-In Profile Drawer (#110)
   ========================================================================== */

(function () {
  const PREFS_KEY = "portfolio_ui_prefs_v1";
  const EXPLORED_KEY = "portfolio_explored_sections";
  const RECIPIENT_EMAIL = "shashankbisht764764@gmail.com";

  const defaultPrefs = {
    bgMode: "stars",
    cursor: "on",
    fontScale: "md",
    contrast: "normal",
    reduceMotion: "false",
    density: "comfortable",
    sound: false,
    autoTheme: false,
    blur: 16,
    radius: 16,
    lang: "en",
  };

  function getPrefs() {
    try {
      return { ...defaultPrefs, ...(JSON.parse(localStorage.getItem(PREFS_KEY)) || {}) };
    } catch {
      return { ...defaultPrefs };
    }
  }

  function savePrefs(prefs) {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  }

  function applyPrefs(prefs) {
    const root = document.documentElement;
    root.setAttribute("data-bg-mode", prefs.bgMode);
    root.setAttribute("data-cursor", prefs.cursor);
    root.setAttribute("data-font-scale", prefs.fontScale);
    root.setAttribute("data-contrast", prefs.contrast);
    root.setAttribute("data-reduce-motion", prefs.reduceMotion);
    root.setAttribute("data-density", prefs.density);
    root.style.setProperty("--glass-blur", `blur(${prefs.blur}px) saturate(160%)`);
    root.style.setProperty("--radius-xl", `${prefs.radius}px`);

    if (navigator.connection && navigator.connection.saveData) {
      root.setAttribute("data-bg-mode", "minimal");
      root.setAttribute("data-reduce-motion", "true");
    }

    if (prefs.autoTheme) {
      const hr = new Date().getHours();
      const targetTheme = hr >= 7 && hr < 19 ? "light" : "dark";
      const isLight = root.classList.contains("theme-light");
      if ((targetTheme === "light" && !isLight) || (targetTheme === "dark" && isLight)) {
        document.getElementById("theme-toggle")?.click();
      }
    }
  }

  let audioCtx = null;
  function playClickSound() {
    const prefs = getPrefs();
    if (!prefs.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = 620;
      gain.gain.value = 0.03;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.045);
    } catch {}
  }

  // ---------- Circular Back-to-Top Progress Ring & % Pill (#36, #109) ----------
  function initScrollWidgets() {
    const backTop = document.getElementById("back-to-top");
    let circle = null;
    if (backTop && !backTop.querySelector(".back-to-top-ring")) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "back-to-top-ring");
      svg.setAttribute("viewBox", "0 0 48 48");
      svg.innerHTML = `<circle cx="24" cy="24" r="20"></circle>`;
      backTop.appendChild(svg);
      circle = svg.querySelector("circle");
    }

    const pill = document.createElement("div");
    pill.className = "scroll-pct-pill";
    pill.textContent = "0% read";
    document.body.appendChild(pill);

    function update() {
      const st = document.documentElement.scrollTop || document.body.scrollTop;
      const sh = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = sh > 0 ? Math.min(100, Math.round((st / sh) * 100)) : 0;
      pill.textContent = `${pct}% read`;
      if (circle) {
        circle.style.strokeDashoffset = String(126 - (126 * pct) / 100);
      }

      // Parallax orbs (#105)
      if (document.documentElement.getAttribute("data-reduce-motion") !== "true") {
        document.querySelectorAll(".floating-orb").forEach((orb, idx) => {
          orb.style.transform = `translateY(${(st * (idx % 2 === 0 ? 0.06 : -0.04)).toFixed(1)}px)`;
        });
      }
    }

    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  // ---------- Portfolio Explorer Progress (#108) ----------
  function initExplorerTracker() {
    const sections = document.querySelectorAll("main section[id]");
    if (sections.length === 0) return;
    const explored = new Set(JSON.parse(localStorage.getItem(EXPLORED_KEY) || "[]"));

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            explored.add(e.target.id);
            localStorage.setItem(EXPLORED_KEY, JSON.stringify([...explored]));
          }
        });
      },
      { threshold: 0.25 }
    );
    sections.forEach((s) => obs.observe(s));
  }

  // ---------- Language Switcher (EN / HI) (#96) ----------
  function toggleLanguage(lang) {
    const map = {
      hi: {
        "#about-heading": 'मेरे <span class="section-title-accent">बारे में</span>',
        "#skills-heading": 'तकनीकी <span class="section-title-accent">कौशल</span>',
        "#projects-heading": 'प्रमुख <span class="section-title-accent">प्रोजेक्ट्स</span>',
        "#education-heading": "शिक्षा",
        "#contact-heading": 'संपर्क <span class="section-title-accent">करें</span>',
      },
      en: {
        "#about-heading": 'About <span class="section-title-accent">Me</span>',
        "#skills-heading": 'Technical <span class="section-title-accent">Skills</span>',
        "#projects-heading": 'Featured <span class="section-title-accent">Projects</span>',
        "#education-heading": "Education",
        "#contact-heading": 'Get In <span class="section-title-accent">Touch</span>',
      },
    };
    const dict = map[lang] || map.en;
    Object.entries(dict).forEach(([sel, html]) => {
      const el = document.querySelector(sel);
      if (el) el.innerHTML = html;
    });
  }

  // ---------- Navbar Bell, Language & Studio Triggers ----------
  function injectHeaderControls() {
    const navActions = document.querySelector(".nav-actions");
    if (!navActions) return;

    // Notifications Bell (#83)
    const bellBtn = document.createElement("button");
    bellBtn.type = "button";
    bellBtn.className = "nav-icon-btn";
    bellBtn.title = "What's New";
    bellBtn.setAttribute("aria-label", "Portfolio updates changelog");
    bellBtn.innerHTML = `<i data-lucide="bell"></i>`;
    bellBtn.addEventListener("click", openChangelogModal);

    // EN / HI toggle (#96)
    const prefs = getPrefs();
    const langBtn = document.createElement("button");
    langBtn.type = "button";
    langBtn.className = "nav-icon-btn";
    langBtn.title = "Switch Language (EN / HI)";
    langBtn.textContent = prefs.lang.toUpperCase();
    langBtn.addEventListener("click", () => {
      const p = getPrefs();
      p.lang = p.lang === "en" ? "hi" : "en";
      savePrefs(p);
      langBtn.textContent = p.lang.toUpperCase();
      toggleLanguage(p.lang);
      window.PortfolioToast?.show(`Language: ${p.lang === "hi" ? "Hindi" : "English"}`, "info");
    });

    // Studio & Accessibility trigger
    const studioBtn = document.createElement("button");
    studioBtn.type = "button";
    studioBtn.className = "nav-icon-btn";
    studioBtn.title = "Theme Studio & Accessibility";
    studioBtn.setAttribute("aria-label", "Open Theme Studio and Accessibility settings");
    studioBtn.innerHTML = `<i data-lucide="sliders-horizontal"></i>`;
    studioBtn.addEventListener("click", openStudioModal);

    navActions.insertBefore(bellBtn, navActions.firstChild);
    navActions.insertBefore(langBtn, bellBtn.nextSibling);
    navActions.insertBefore(studioBtn, langBtn.nextSibling);

    if (window.lucide) lucide.createIcons({ nodes: [bellBtn, studioBtn] });

    if (prefs.lang === "hi") toggleLanguage("hi");
  }

  // ---------- Logged-in Profile Drawer Hook (#110) ----------
  function initAuthProfileTrigger() {
    const nameSpan = document.querySelector(".auth-user-name");
    if (!nameSpan || !window.PortfolioAuth?.isLoggedIn()) return;
    nameSpan.style.cursor = "pointer";
    nameSpan.title = "Click to view account profile";
    nameSpan.addEventListener("click", () => {
      const user = window.PortfolioAuth.getCurrentUser();
      const saved = JSON.parse(localStorage.getItem("portfolio_bookmarks") || "[]");
      openSuiteModal(
        "Account Profile",
        `<p><strong>Name:</strong> ${user?.name || ""}</p>
         <p style="margin:0.4rem 0;"><strong>Email:</strong> ${user?.email || ""}</p>
         <p style="margin:0.4rem 0;"><strong>Saved Projects:</strong> ${saved.length}</p>
         <div style="margin-top:1rem;"><button type="button" class="btn btn-outline" id="drawer-logout-btn">Logout</button></div>`,
        (box) => {
          box.querySelector("#drawer-logout-btn")?.addEventListener("click", () => {
            window.PortfolioAuth.logout();
            window.location.reload();
          });
        }
      );
    });
  }

  // ---------- Floating Quick-Contact Dock (#90) ----------
  function initQuickDock() {
    const dock = document.createElement("div");
    dock.className = "quick-dock";
    dock.setAttribute("aria-label", "Quick actions dock");
    dock.innerHTML = `
      <a href="mailto:${RECIPIENT_EMAIL}" class="mini-icon-btn" title="Email Shashank"><i data-lucide="mail"></i></a>
      <button type="button" class="mini-icon-btn" id="dock-pack-btn" title="Recruiter Quick Pack"><i data-lucide="briefcase"></i></button>
      <button type="button" class="mini-icon-btn" id="dock-tools-btn" title="Developer Mini-Tools"><i data-lucide="wrench"></i></button>
      <button type="button" class="mini-icon-btn" id="dock-uses-btn" title="My Setup (/uses)"><i data-lucide="laptop"></i></button>
    `;
    document.body.appendChild(dock);

    dock.querySelector("#dock-pack-btn").addEventListener("click", openRecruiterPackModal);
    dock.querySelector("#dock-tools-btn").addEventListener("click", openDevToolsModal);
    dock.querySelector("#dock-uses-btn").addEventListener("click", openUsesModal);

    if (window.lucide) lucide.createIcons({ nodes: [dock] });
  }

  function openSuiteModal(title, html, onReady, large = false) {
    let bd = document.getElementById("suite-shared-modal");
    if (!bd) {
      bd = document.createElement("div");
      bd.className = "portfolio-modal-backdrop";
      bd.id = "suite-shared-modal";
      bd.innerHTML = `<div class="portfolio-modal" id="suite-shared-box"></div>`;
      document.body.appendChild(bd);
      bd.addEventListener("click", (e) => {
        if (e.target === bd || e.target.closest("[data-close-suite]")) bd.classList.remove("open");
      });
    }
    const box = bd.querySelector("#suite-shared-box");
    box.className = `portfolio-modal${large ? " modal-lg" : ""}`;
    box.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">${title}</h2>
        <button type="button" class="modal-close-btn" data-close-suite aria-label="Close"><i data-lucide="x"></i></button>
      </div>
      <div>${html}</div>
    `;
    bd.classList.add("open");
    if (window.lucide) lucide.createIcons({ nodes: [box] });
    if (onReady) onReady(box);
  }

  function openChangelogModal() {
    const explored = JSON.parse(localStorage.getItem(EXPLORED_KEY) || "[]");
    openSuiteModal(
      "What's New & Explorer Stats",
      `<p style="color:var(--color-accent);font-weight:600;margin-bottom:0.75rem;">Sections Explored: ${explored.length} / 7</p>
       <ul style="padding-left:1.2rem;list-style:disc;color:var(--color-text-secondary);line-height:1.8;">
         <li>Added Interactive Resume Viewer + Save as PDF</li>
         <li>Added Live GitHub Feed, Heatmap &amp; Language Breakdown</li>
         <li>Added Command Palette (Ctrl+K), Mini Dev-Tools &amp; Quiz</li>
         <li>Added Recruiter Quick Pack, vCard (.vcf) &amp; QR Share</li>
         <li>Added Theme Studio, Accessibility Controls &amp; Offline PWA</li>
       </ul>`
    );
  }

  function openRecruiterPackModal() {
    openSuiteModal(
      "Recruiter Quick Pack",
      `<p style="color:var(--color-text-secondary);margin-bottom:1rem;">Everything you need in one place:</p>
       <div style="display:flex;flex-wrap:wrap;gap:0.65rem;">
         <button type="button" class="btn btn-primary" id="pack-resume-btn">Open Resume / PDF</button>
         <a href="https://github.com/shashank216A" target="_blank" rel="noopener noreferrer" class="btn btn-outline">GitHub (@shashank216A)</a>
         <button type="button" class="btn btn-outline" id="pack-copy-email">Copy Email</button>
         <a href="projects.html" class="btn btn-outline">Browse Projects</a>
       </div>`,
      (box) => {
        box.querySelector("#pack-resume-btn")?.addEventListener("click", () => {
          document.getElementById("suite-shared-modal")?.classList.remove("open");
          window.PortfolioResume?.open();
        });
        box.querySelector("#pack-copy-email")?.addEventListener("click", async () => {
          await navigator.clipboard.writeText(RECIPIENT_EMAIL).catch(() => {});
          window.PortfolioToast?.show("Email copied!", "success");
        });
      }
    );
  }

  function openUsesModal() {
    openSuiteModal(
      "Developer Setup (/uses)",
      `<ul style="padding-left:1.2rem;list-style:disc;color:var(--color-text-secondary);line-height:1.85;">
         <li><strong>Editor:</strong> VS Code with modern web &amp; Git tooling</li>
         <li><strong>OS &amp; Terminal:</strong> Windows + PowerShell / Git Bash</li>
         <li><strong>Core Stack:</strong> HTML5, CSS3, JavaScript (ES6+), Node.js, Express, MySQL, MongoDB</li>
         <li><strong>Version Control:</strong> Git &amp; GitHub Pages deployment</li>
       </ul>`
    );
  }

  function openStudioModal() {
    const p = getPrefs();
    openSuiteModal(
      "Theme Studio & Accessibility",
      `<div style="display:flex;flex-direction:column;gap:0.9rem;font-size:0.9rem;">
        <div>
          <label style="font-weight:600;display:block;margin-bottom:0.35rem;">Background Effect</label>
          <select id="st-bg" class="sort-select" style="width:100%;">
            <option value="stars"${p.bgMode === "stars" ? " selected" : ""}>Twinkle Stars / Blobs</option>
            <option value="blobs"${p.bgMode === "blobs" ? " selected" : ""}>Ambient Blobs Only</option>
            <option value="minimal"${p.bgMode === "minimal" ? " selected" : ""}>Minimal Clean</option>
          </select>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
          <div>
            <label style="font-weight:600;display:block;margin-bottom:0.35rem;">Text Size</label>
            <select id="st-font" class="sort-select" style="width:100%;">
              <option value="sm"${p.fontScale === "sm" ? " selected" : ""}>Small (A-)</option>
              <option value="md"${p.fontScale === "md" ? " selected" : ""}>Default</option>
              <option value="lg"${p.fontScale === "lg" ? " selected" : ""}>Large (A+)</option>
            </select>
          </div>
          <div>
            <label style="font-weight:600;display:block;margin-bottom:0.35rem;">Layout Density</label>
            <select id="st-density" class="sort-select" style="width:100%;">
              <option value="comfortable"${p.density === "comfortable" ? " selected" : ""}>Comfortable</option>
              <option value="compact"${p.density === "compact" ? " selected" : ""}>Compact</option>
            </select>
          </div>
        </div>
        <div>
          <label style="font-weight:600;">Glass Blur: <span id="st-blur-val">${p.blur}px</span></label>
          <input type="range" id="st-blur" min="0" max="28" value="${p.blur}" class="ba-range" />
        </div>
        <div>
          <label style="font-weight:600;">Card Radius: <span id="st-rad-val">${p.radius}px</span></label>
          <input type="range" id="st-rad" min="4" max="28" value="${p.radius}" class="ba-range" />
        </div>
        <label style="display:flex;align-items:center;gap:0.5rem;"><input type="checkbox" id="st-contrast"${p.contrast === "high" ? " checked" : ""}/> High Contrast Mode</label>
        <label style="display:flex;align-items:center;gap:0.5rem;"><input type="checkbox" id="st-motion"${p.reduceMotion === "true" ? " checked" : ""}/> Reduce Motion</label>
        <label style="display:flex;align-items:center;gap:0.5rem;"><input type="checkbox" id="st-cursor"${p.cursor === "on" ? " checked" : ""}/> Custom Spotlight Cursor</label>
        <label style="display:flex;align-items:center;gap:0.5rem;"><input type="checkbox" id="st-sound"${p.sound ? " checked" : ""}/> Subtle UI Click Sounds</label>
        <label style="display:flex;align-items:center;gap:0.5rem;"><input type="checkbox" id="st-auto-theme"${p.autoTheme ? " checked" : ""}/> Time-of-Day Auto Theme</label>
      </div>`,
      (box) => {
        function sync() {
          const updated = {
            ...getPrefs(),
            bgMode: box.querySelector("#st-bg").value,
            fontScale: box.querySelector("#st-font").value,
            density: box.querySelector("#st-density").value,
            blur: parseInt(box.querySelector("#st-blur").value, 10),
            radius: parseInt(box.querySelector("#st-rad").value, 10),
            contrast: box.querySelector("#st-contrast").checked ? "high" : "normal",
            reduceMotion: box.querySelector("#st-motion").checked ? "true" : "false",
            cursor: box.querySelector("#st-cursor").checked ? "on" : "off",
            sound: box.querySelector("#st-sound").checked,
            autoTheme: box.querySelector("#st-auto-theme").checked,
          };
          box.querySelector("#st-blur-val").textContent = `${updated.blur}px`;
          box.querySelector("#st-rad-val").textContent = `${updated.radius}px`;
          savePrefs(updated);
          applyPrefs(updated);
        }
        box.querySelectorAll("select, input").forEach((el) => el.addEventListener("input", sync));
      }
    );
  }

  // ---------- Developer Mini-Tools Suite (JSON Formatter, Contrast, Pomodoro, Markdown, Quiz) (#72-#76) ----------
  function openDevToolsModal() {
    openSuiteModal(
      "Developer Mini-Tools & Quiz",
      `<div class="detail-tabs">
         <button type="button" class="skills-filter-btn active" data-dt="json">JSON Formatter</button>
         <button type="button" class="skills-filter-btn" data-dt="contrast">Contrast Checker</button>
         <button type="button" class="skills-filter-btn" data-dt="pomodoro">Pomodoro</button>
         <button type="button" class="skills-filter-btn" data-dt="markdown">Markdown Pad</button>
         <button type="button" class="skills-filter-btn" data-dt="quiz">Stack Quiz</button>
       </div>
       <div id="dt-body"></div>`,
      (box) => {
        const dtBody = box.querySelector("#dt-body");
        function renderTab(tab) {
          if (tab === "json") {
            dtBody.innerHTML = `
              <textarea id="json-in" class="form-textarea" style="min-height:110px;" placeholder='{"name":"Shashank","role":"Developer"}'></textarea>
              <button type="button" class="btn btn-primary" id="fmt-json-btn" style="margin-top:0.5rem;">Format JSON</button>
              <pre id="json-out" class="playground-pre" style="margin-top:0.75rem;border-radius:8px;min-height:60px;"></pre>`;
            dtBody.querySelector("#fmt-json-btn").onclick = () => {
              try {
                const parsed = JSON.parse(dtBody.querySelector("#json-in").value);
                dtBody.querySelector("#json-out").textContent = JSON.stringify(parsed, null, 2);
              } catch (e) {
                dtBody.querySelector("#json-out").textContent = "Invalid JSON: " + e.message;
              }
            };
          } else if (tab === "contrast") {
            dtBody.innerHTML = `
              <div style="display:flex;gap:1rem;align-items:center;margin-bottom:0.75rem;">
                <label>Text <input type="color" id="cc-fg" value="#ffffff"/></label>
                <label>Background <input type="color" id="cc-bg" value="#6366f1"/></label>
              </div>
              <div id="cc-result" style="font-weight:700;padding:1rem;border-radius:8px;">Preview Text — Contrast Ratio</div>`;
            const calc = () => {
              const fg = dtBody.querySelector("#cc-fg").value;
              const bg = dtBody.querySelector("#cc-bg").value;
              const lum = (hex) => {
                const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
                const a = rgb.map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
                return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
              };
              const l1 = lum(fg), l2 = lum(bg);
              const ratio = ((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2);
              const res = dtBody.querySelector("#cc-result");
              res.style.color = fg;
              res.style.background = bg;
              res.textContent = `Sample Text — Contrast ${ratio}:1 (${ratio >= 4.5 ? "WCAG AA Pass" : "Low Contrast"})`;
            };
            dtBody.querySelectorAll("input").forEach((i) => i.addEventListener("input", calc));
            calc();
          } else if (tab === "pomodoro") {
            let secs = 25 * 60;
            let timerId = null;
            dtBody.innerHTML = `
              <div style="text-align:center;padding:1rem;">
                <div id="pomo-disp" style="font-size:2.5rem;font-weight:800;font-family:var(--font-display);">25:00</div>
                <div style="display:flex;justify-content:center;gap:0.5rem;margin-top:0.75rem;">
                  <button type="button" class="btn btn-primary" id="pomo-start">Start</button>
                  <button type="button" class="btn btn-outline" id="pomo-reset">Reset</button>
                </div>
              </div>`;
            const disp = dtBody.querySelector("#pomo-disp");
            const show = () => {
              disp.textContent = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
            };
            dtBody.querySelector("#pomo-start").onclick = () => {
              if (timerId) return;
              timerId = setInterval(() => {
                if (secs > 0) {
                  secs--;
                  show();
                } else {
                  clearInterval(timerId);
                  timerId = null;
                  window.PortfolioToast?.show("Pomodoro session complete!", "success");
                }
              }, 1000);
            };
            dtBody.querySelector("#pomo-reset").onclick = () => {
              clearInterval(timerId);
              timerId = null;
              secs = 25 * 60;
              show();
            };
          } else if (tab === "markdown") {
            const savedMd = localStorage.getItem("portfolio_md_pad") || "# Quick Note\nWrite **markdown** here!";
            dtBody.innerHTML = `
              <textarea id="md-in" class="form-textarea" style="min-height:90px;">${savedMd}</textarea>
              <div id="md-out" style="margin-top:0.75rem;padding:0.75rem;border:1px solid var(--color-border);border-radius:8px;"></div>`;
            const upd = () => {
              const raw = dtBody.querySelector("#md-in").value;
              localStorage.setItem("portfolio_md_pad", raw);
              const safe = raw.replace(/&/g, "&amp;").replace(/</g, "&lt;");
              dtBody.querySelector("#md-out").innerHTML = safe
                .replace(/^# (.+)$/gm, "<h3>$1</h3>")
                .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
                .replace(/\n/g, "<br/>");
            };
            dtBody.querySelector("#md-in").addEventListener("input", upd);
            upd();
          } else if (tab === "quiz") {
            dtBody.innerHTML = `
              <p style="font-weight:600;margin-bottom:0.5rem;">1. Where did Shashank complete his BCA?</p>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.9rem;">
                <button type="button" class="preset-chip" data-q="1" data-ok="true">Graphic Era Hill University</button>
                <button type="button" class="preset-chip" data-q="1">Delhi University</button>
              </div>
              <p style="font-weight:600;margin-bottom:0.5rem;">2. Which ML libraries did Shashank use for AI projects?</p>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.9rem;">
                <button type="button" class="preset-chip" data-q="2">Ruby on Rails</button>
                <button type="button" class="preset-chip" data-q="2" data-ok="true">TensorFlow &amp; scikit-learn</button>
              </div>
              <p style="font-weight:600;margin-bottom:0.5rem;">3. What is Shashank's GitHub handle?</p>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                <button type="button" class="preset-chip" data-q="3" data-ok="true">shashank216A</button>
                <button type="button" class="preset-chip" data-q="3">dev123</button>
              </div>
              <div id="quiz-score" style="margin-top:0.9rem;font-weight:700;color:var(--color-accent);"></div>`;
            let score = 0;
            const answered = new Set();
            dtBody.querySelectorAll("[data-q]").forEach((b) => {
              b.onclick = () => {
                const q = b.getAttribute("data-q");
                if (answered.has(q)) return;
                answered.add(q);
                if (b.getAttribute("data-ok") === "true") {
                  score++;
                  b.classList.add("active");
                }
                dtBody.querySelector("#quiz-score").textContent = `Score: ${score} / 3`;
              };
            });
          }
        }
        renderTab("json");
        box.querySelectorAll("[data-dt]").forEach((btn) => {
          btn.addEventListener("click", () => {
            box.querySelectorAll("[data-dt]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            renderTab(btn.getAttribute("data-dt"));
          });
        });
      },
      true
    );
  }

  // ---------- Register Service Worker (#43) ----------
  function registerSW() {
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  function init() {
    applyPrefs(getPrefs());
    initScrollWidgets();
    initExplorerTracker();
    injectHeaderControls();
    initQuickDock();
    setTimeout(initAuthProfileTrigger, 100);
    document.addEventListener("click", (e) => {
      if (e.target.closest("button, a")) playClickSound();
    });
    registerSW();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
