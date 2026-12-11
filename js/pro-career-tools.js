/* ==========================================================================
   Pro Career Tools, Blog Upgrades, Terminal CLI & Contact Tools (266–390)
   ========================================================================== */

(function () {
  const EMAIL_ADDRESS = "shashankbisht764764@gmail.com";
  const PORTFOLIO_URL = "https://shashank216A.github.io/portfolio/";

  // ---------- 1. Referral Greeting (?ref= / ?recruiter=1) (#277, #278) ----------
  function initReferralBanner() {
    const params = new URLSearchParams(location.search);
    const ref = params.get("ref");
    const rec = params.get("recruiter");
    if (!ref && !rec) return;

    const msg = rec
      ? "Welcome Recruiter! Quick Pack & Resume Viewer are ready in the bottom-left dock."
      : `Welcome from ${ref}! Explore projects, skills, and live GitHub stats below.`;
    setTimeout(() => window.PortfolioToast?.show(msg, "info"), 500);
  }

  // ---------- 2. Terminal Extra Commands: ls, cat, pwd, date, cowsay, ping, quote, crt, roll, unlock (#316–#340, #603, #604, #612) ----------
  function enhanceHeroTerminal() {
    const input = document.getElementById("hero-terminal-input");
    const output = document.getElementById("hero-terminal-output");
    const termBox = document.getElementById("hero-terminal-card");
    if (!input || !output) return;

    const quotes = [
      "First, solve the problem. Then, write the code. — John Johnson",
      "Code is like humor. When you have to explain it, it's bad. — Cory House",
      "Simplicity is the soul of efficiency. — Austin Freeman",
    ];

    function printOut(cmd, text) {
      const l = document.createElement("div");
      l.innerHTML = `<span class="term-cmd">$ </span>`;
      const s = document.createElement("span");
      s.className = "term-cmd";
      s.textContent = cmd;
      l.appendChild(s);
      const r = document.createElement("div");
      r.style.whiteSpace = "pre-wrap";
      r.textContent = text;
      output.appendChild(l);
      output.appendChild(r);
      output.scrollTop = output.scrollHeight;
    }

    input.addEventListener("keydown", async (e) => {
      if (e.ctrlKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        output.innerHTML = "";
        return;
      }
      if (e.ctrlKey && e.key.toLowerCase() === "c") {
        e.preventDefault();
        printOut(input.value + "^C", "");
        input.value = "";
        return;
      }
      if (e.key !== "Enter") return;

      const raw = input.value.trim();
      const lower = raw.toLowerCase();
      const [cmd, ...rest] = lower.split(/\s+/);
      const arg = rest.join(" ");

      const handled = ["ls", "pwd", "date", "cat", "echo", "cowsay", "github", "ping", "quote", "crt", "roll", "unlock", "snake", "memory", "cls"];
      if (!handled.includes(cmd)) return;

      e.preventDefault();
      e.stopImmediatePropagation();
      input.value = "";

      window.PortfolioAchievements?.unlock("hacker");

      if (cmd === "cls") {
        output.innerHTML = "";
      } else if (cmd === "ls") {
        printOut(raw, "about.txt   projects/   skills/   resume.md   contact.vcf");
      } else if (cmd === "pwd") {
        printOut(raw, "/home/shashank/portfolio");
      } else if (cmd === "date") {
        printOut(raw, new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST");
      } else if (cmd === "cat") {
        if (arg.includes("resume")) {
          printOut(raw, "Shashank Bisht | MCA Student | Full Stack Developer\nEmail: " + EMAIL_ADDRESS);
        } else {
          printOut(raw, "Building clean, maintainable web applications with JavaScript, Node.js & SQL.");
        }
      } else if (cmd === "echo") {
        printOut(raw, rest.join(" "));
      } else if (cmd === "cowsay") {
        const msg = rest.join(" ") || "Hire Shashank!";
        printOut(raw, `< ${msg} >\n  \\ ^__^\n    (oo)\\_______`);
      } else if (cmd === "github") {
        const repos = window.PortfolioGitHub?.profile?.publicRepos ?? "N/A";
        printOut(raw, `GitHub @shashank216A | Public Repos: ${repos}`);
      } else if (cmd === "quote") {
        printOut(raw, quotes[Math.floor(Math.random() * quotes.length)]);
      } else if (cmd === "ping") {
        const t0 = performance.now();
        try {
          await fetch("https://api.github.com/zen");
          printOut(raw, `Reply from api.github.com: time=${Math.round(performance.now() - t0)}ms`);
        } catch {
          printOut(raw, "Ping failed (offline or blocked).");
        }
      } else if (cmd === "crt") {
        const on = document.documentElement.getAttribute("data-crt") === "true";
        document.documentElement.setAttribute("data-crt", on ? "false" : "true");
        printOut(raw, `CRT scanlines ${on ? "disabled" : "enabled"}.`);
      } else if (cmd === "roll") {
        document.querySelector(".profile-card")?.classList.add("do-barrel-roll");
        setTimeout(() => document.querySelector(".profile-card")?.classList.remove("do-barrel-roll"), 1100);
        printOut(raw, "Doing a barrel roll!");
      } else if (cmd === "unlock") {
        printOut(raw, "Secret Trophy Case unlocked!");
        window.PortfolioGamification?.openTrophyCase();
      } else if (cmd === "snake") {
        printOut(raw, "Launching Snake...");
        window.PortfolioGamification?.openSnake();
      } else if (cmd === "memory") {
        printOut(raw, "Launching Memory Match...");
        window.PortfolioGamification?.openMemory();
      }

      if (termBox) termBox.scrollIntoView({ block: "nearest" });
    }, true);
  }

  // ---------- 3. Extra Contact Tools: Email Typo Guard, Voice Dictation, Ctrl+Enter, .ics Invite, WhatsApp/LinkedIn Share (#370–#389) ----------
  function enhanceContactPro() {
    const form = document.getElementById("contact-form");
    if (!form) return;

    const emailIn = document.getElementById("email");
    const msgIn = document.getElementById("message");

    // Email typo guard (#372)
    emailIn?.addEventListener("blur", () => {
      const val = emailIn.value.trim();
      const fixes = { "@gmial.com": "@gmail.com", "@gmal.com": "@gmail.com", "@yaho.com": "@yahoo.com", "@hotmal.com": "@hotmail.com" };
      Object.entries(fixes).forEach(([bad, good]) => {
        if (val.toLowerCase().endsWith(bad)) {
          const errEl = document.getElementById("email-error");
          if (errEl) errEl.textContent = `Did you mean ${val.slice(0, -bad.length)}${good}?`;
        }
      });
    });

    // Ctrl+Enter submit (#381)
    msgIn?.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        form.requestSubmit();
      }
    });

    // Add quick contact utilities row below form actions
    if (!document.getElementById("contact-pro-tools")) {
      const row = document.createElement("div");
      row.id = "contact-pro-tools";
      row.style.cssText = "display:flex;flex-wrap:wrap;gap:0.45rem;margin-top:var(--space-4);";
      row.innerHTML = `
        <button type="button" class="preset-chip" id="voice-dictate-btn">Voice Dictate</button>
        <button type="button" class="preset-chip" id="clear-draft-btn">Clear Draft</button>
        <button type="button" class="preset-chip" id="download-ics-btn">Call Invite (.ics)</button>
        <a href="https://wa.me/?text=${encodeURIComponent("Check out Shashank Bisht's Portfolio: " + PORTFOLIO_URL)}" target="_blank" rel="noopener noreferrer" class="preset-chip">WhatsApp Share</a>
        <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(PORTFOLIO_URL)}" target="_blank" rel="noopener noreferrer" class="preset-chip">LinkedIn Share</a>
      `;
      form.appendChild(row);

      row.querySelector("#clear-draft-btn").addEventListener("click", () => {
        localStorage.removeItem("portfolio_contact_draft_v1");
        form.reset();
        window.PortfolioToast?.show("Draft cleared.", "info");
      });

      row.querySelector("#download-ics-btn").addEventListener("click", () => {
        // Schedule next weekday at 11:00 AM IST (05:30 UTC)
        const start = new Date(Date.now() + 86400000);
        while (start.getUTCDay() === 0 || start.getUTCDay() === 6) {
          start.setUTCDate(start.getUTCDate() + 1);
        }
        start.setUTCHours(5, 30, 0, 0);
        const fmt = (d) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
        const end = new Date(start.getTime() + 30 * 60000);
        const ics = [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "BEGIN:VEVENT",
          `DTSTART:${fmt(start)}`,
          `DTEND:${fmt(end)}`,
          "SUMMARY:Intro Call with Shashank Bisht",
          "ORGANIZER;CN=Shashank Bisht:mailto:code.Shashankbisht764764@gmail.com",
          `DESCRIPTION:Portfolio: ${PORTFOLIO_URL} | Email: ${EMAIL_ADDRESS}`,
          "END:VEVENT",
          "END:VCALENDAR",
        ].join("\r\n");
        const blob = new Blob([ics], { type: "text/calendar" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "shashank-intro-call.ics";
        a.click();
        URL.revokeObjectURL(a.href);
        window.PortfolioToast?.show("Calendar invite (.ics) downloaded!", "success");
      });

      row.querySelector("#voice-dictate-btn").addEventListener("click", () => {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
          window.PortfolioToast?.show("Voice dictation not supported in this browser.", "info");
          return;
        }
        const rec = new SR();
        rec.lang = "en-IN";
        rec.onresult = (ev) => {
          if (msgIn) {
            msgIn.value = (msgIn.value + " " + ev.results[0][0].transcript).trim();
            msgIn.dispatchEvent(new Event("input"));
          }
        };
        rec.start();
        window.PortfolioToast?.show("Listening... speak your message.", "info");
      });
    }
  }

  // ---------- 4. Recruiter JD Keyword Matcher & Timezone Overlap Modal (#274, #286, #341–#365) ----------
  function injectRecruiterMatcherAndTools() {
    const ctaActions = document.querySelector(".cta-banner-actions");
    if (!ctaActions || document.getElementById("jd-matcher-open-btn")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "jd-matcher-open-btn";
    btn.className = "btn btn-outline";
    btn.textContent = "JD Skill Matcher";
    btn.addEventListener("click", openRecruiterMatcherModal);
    ctaActions.appendChild(btn);

    const utilBtn = document.createElement("button");
    utilBtn.type = "button";
    utilBtn.className = "btn btn-outline";
    utilBtn.textContent = "Extra Dev Tools";
    utilBtn.addEventListener("click", openExtraUtilitiesModal);
    ctaActions.appendChild(utilBtn);
  }

  function openRecruiterMatcherModal() {
    const mySkills = ["HTML5", "CSS", "JavaScript", "C", "C++", "Python", "Java", "MySQL", "TensorFlow", "Keras", "scikit-learn", "OpenCV", "Git", "GitHub", "REST API", "DSA", "OOP", "DBMS"];
    const visitorTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Local";

    let bd = document.getElementById("jd-matcher-bd");
    if (!bd) {
      bd = document.createElement("div");
      bd.className = "portfolio-modal-backdrop";
      bd.id = "jd-matcher-bd";
      bd.innerHTML = `
        <div class="portfolio-modal">
          <div class="modal-header">
            <h2 class="modal-title">JD Skill Matcher &amp; Timezone</h2>
            <button type="button" class="modal-close-btn" data-close-jd aria-label="Close"><i data-lucide="x"></i></button>
          </div>
          <p style="font-size:0.85rem;color:var(--color-text-secondary);margin-bottom:0.6rem;">
            Your Timezone: <strong>${visitorTz}</strong> &harr; Shashank: <strong>Asia/Kolkata (IST, UTC+5:30)</strong>
          </p>
          <textarea id="jd-paste-input" class="form-textarea" style="min-height:90px;" placeholder="Paste a job description here to match Shashank's skills..."></textarea>
          <div id="jd-match-result" style="margin-top:0.85rem;display:flex;flex-wrap:wrap;gap:0.4rem;"></div>
        </div>
      `;
      document.body.appendChild(bd);
      bd.addEventListener("click", (e) => {
        if (e.target === bd || e.target.closest("[data-close-jd]")) bd.classList.remove("open");
      });
      bd.querySelector("#jd-paste-input").addEventListener("input", (e) => {
        const text = e.target.value.toLowerCase();
        const out = bd.querySelector("#jd-match-result");
        if (!text.trim()) { out.innerHTML = ""; return; }
        const matched = mySkills.filter((s) => text.includes(s.toLowerCase().replace("5", "").replace("3", "")));
        out.innerHTML = matched.length
          ? matched.map((m) => `<span class="tech-chip" style="border-color:var(--color-success);color:var(--color-success);">&#10003; ${m}</span>`).join("")
          : `<span style="font-size:0.84rem;color:var(--color-text-muted);">No direct stack keywords found yet — try pasting technical requirements.</span>`;
      });
      if (window.lucide) lucide.createIcons({ nodes: [bd] });
    }
    bd.classList.add("open");
  }

  function openExtraUtilitiesModal() {
    let bd = document.getElementById("extra-utils-bd");
    if (!bd) {
      bd = document.createElement("div");
      bd.className = "portfolio-modal-backdrop";
      bd.id = "extra-utils-bd";
      bd.innerHTML = `
        <div class="portfolio-modal modal-lg">
          <div class="modal-header">
            <h2 class="modal-title">Extra Developer Utilities</h2>
            <button type="button" class="modal-close-btn" data-close-eu aria-label="Close"><i data-lucide="x"></i></button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem;">
            <div class="insight-card">
              <h4 style="margin-bottom:0.5rem;">Base64 &amp; SHA-256</h4>
              <input id="eu-text" class="form-input" placeholder="Enter text..." />
              <div style="display:flex;gap:0.4rem;margin-top:0.5rem;">
                <button type="button" class="preset-chip" id="eu-b64">Base64</button>
                <button type="button" class="preset-chip" id="eu-sha">SHA-256</button>
                <button type="button" class="preset-chip" id="eu-uuid">UUID v4</button>
              </div>
              <pre id="eu-out" style="margin-top:0.5rem;font-size:0.74rem;word-break:break-all;color:var(--color-text-secondary);"></pre>
            </div>
            <div class="insight-card">
              <h4 style="margin-bottom:0.5rem;">PX &harr; REM &amp; Epoch</h4>
              <input id="eu-num" type="number" class="form-input" value="16" />
              <div id="eu-conv-out" style="margin-top:0.5rem;font-size:0.82rem;color:var(--color-text-secondary);">16px = 1.00rem</div>
              <div style="margin-top:0.75rem;font-size:0.8rem;color:var(--color-text-muted);" id="eu-epoch"></div>
            </div>
            <div class="insight-card">
              <h4 style="margin-bottom:0.5rem;">Regex &amp; Case Converter</h4>
              <input id="eu-regex-pat" class="form-input" placeholder="Regex pattern (e.g. \\d+)" />
              <input id="eu-regex-txt" class="form-input" style="margin-top:0.4rem;" placeholder="Test string (e.g. Port 8765)" />
              <div id="eu-regex-out" style="margin-top:0.45rem;font-size:0.8rem;color:var(--color-accent);"></div>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(bd);
      bd.addEventListener("click", (e) => {
        if (e.target === bd || e.target.closest("[data-close-eu]")) bd.classList.remove("open");
      });

      const txt = bd.querySelector("#eu-text");
      const out = bd.querySelector("#eu-out");
      bd.querySelector("#eu-b64").onclick = () => {
        try {
          const bytes = new TextEncoder().encode(txt.value);
          let bin = "";
          bytes.forEach((b) => { bin += String.fromCharCode(b); });
          out.textContent = btoa(bin);
        } catch {
          out.textContent = "Error";
        }
      };
      bd.querySelector("#eu-sha").onclick = async () => {
        const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt.value));
        out.textContent = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
      };
      bd.querySelector("#eu-uuid").onclick = () => {
        out.textContent = crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx";
      };

      bd.querySelector("#eu-num").addEventListener("input", (e) => {
        const v = parseFloat(e.target.value || "0");
        bd.querySelector("#eu-conv-out").textContent = `${v}px = ${(v / 16).toFixed(3)}rem`;
      });
      bd.querySelector("#eu-epoch").textContent = `Current Unix Epoch: ${Math.floor(Date.now() / 1000)}`;

      const updateRx = () => {
        const pat = bd.querySelector("#eu-regex-pat").value;
        const val = bd.querySelector("#eu-regex-txt").value;
        if (!pat) { bd.querySelector("#eu-regex-out").textContent = ""; return; }
        try {
          const m = val.match(new RegExp(pat, "g"));
          bd.querySelector("#eu-regex-out").textContent = m ? `Matches: ${m.join(", ")}` : "No match";
        } catch {
          bd.querySelector("#eu-regex-out").textContent = "Invalid regex";
        }
      };
      bd.querySelector("#eu-regex-pat").addEventListener("input", updateRx);
      bd.querySelector("#eu-regex-txt").addEventListener("input", updateRx);
      if (window.lucide) lucide.createIcons({ nodes: [bd] });
    }
    bd.classList.add("open");
  }

  function init() {
    initReferralBanner();
    enhanceHeroTerminal();
    enhanceContactPro();
    injectRecruiterMatcherAndTools();
    try {
      const p = new URLSearchParams(window.location.search);
      if (p.get("modal") === "resume" || window.location.hash === "#resume") {
        setTimeout(() => window.PortfolioResume?.open?.(), 250);
      }
    } catch {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
