/* ==========================================================================
   Pro Hero & Navigation UX Module (Features 116–165)
   ========================================================================== */

(function () {
  const RECENT_KEY = "portfolio_recent_pages_v1";
  const BANNER_DISMISS_KEY = "portfolio_milestone_dismissed";
  const EMAIL_ADDRESS = "shashankbisht764764@gmail.com";

  // ---------- 1. Milestone Top Banner (#135) ----------
  function initMilestoneBanner() {
    if (sessionStorage.getItem(BANNER_DISMISS_KEY) === "1") return;
    const navbar = document.getElementById("navbar");
    if (!navbar) return;

    const banner = document.createElement("div");
    banner.className = "milestone-banner";
    banner.innerHTML = `
      <span>Portfolio v2 is live on GitHub Pages — try Ctrl+K or the Hero Terminal!</span>
      <button type="button" aria-label="Dismiss announcement">Dismiss</button>
    `;
    banner.querySelector("button").addEventListener("click", () => {
      sessionStorage.setItem(BANNER_DISMISS_KEY, "1");
      banner.remove();
    });
    navbar.parentNode.insertBefore(banner, navbar);
  }

  // ---------- 2. Hero Enhancements (#116–#140) ----------
  function initHeroPro() {
    const heroContent = document.querySelector(".hero-content");
    const heroVisual = document.querySelector(".hero-visual");
    if (!heroContent) return;

    // Brand Watermark (#137)
    const heroSec = document.getElementById("home");
    if (heroSec && !heroSec.querySelector(".brand-watermark")) {
      const wm = document.createElement("div");
      wm.className = "brand-watermark";
      wm.textContent = "SB";
      heroSec.appendChild(wm);
    }

    // Role Switcher Filter (#117)
    const taglines = {
      fullstack:
        "BCA graduate from Graphic Era Hill University (CGPA: 7.50) building responsive web apps, C++ systems, and Python AI/ML solutions.",
      frontend:
        "I build clean, responsive, accessible web interfaces using HTML5, CSS3, JavaScript, and modern REST APIs.",
      backend:
        "I build C++ data-structure systems, MySQL database workflows, and Python machine learning pipelines (TensorFlow, scikit-learn, OpenCV).",
    };

    const descEl = heroContent.querySelector(".hero-description");
    if (descEl && !heroContent.querySelector(".role-switcher")) {
      const sw = document.createElement("div");
      sw.className = "role-switcher";
      sw.innerHTML = `
        <button type="button" class="role-pill active" data-role="fullstack">Full Stack View</button>
        <button type="button" class="role-pill" data-role="frontend">Frontend View</button>
        <button type="button" class="role-pill" data-role="backend">Backend View</button>
      `;
      descEl.parentNode.insertBefore(sw, descEl);
      sw.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-role]");
        if (!btn) return;
        sw.querySelectorAll("[data-role]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        descEl.textContent = taglines[btn.getAttribute("data-role")] || taglines.fullstack;
      });
    }

    // Spotlight Name Sheen (#125) & Pronunciation Audio (#118)
    const nameEl = heroContent.querySelector(".hero-title-name");
    if (nameEl) {
      nameEl.addEventListener("mousemove", (e) => {
        const r = nameEl.getBoundingClientRect();
        nameEl.style.setProperty("--name-x", `${((e.clientX - r.left) / r.width) * 100}%`);
        nameEl.style.setProperty("--name-y", `${((e.clientY - r.top) / r.height) * 100}%`);
      });

      const speakBtn = document.createElement("button");
      speakBtn.type = "button";
      speakBtn.className = "preset-chip";
      speakBtn.style.marginLeft = "0.5rem";
      speakBtn.style.verticalAlign = "middle";
      speakBtn.title = "Hear name pronunciation";
      speakBtn.innerHTML = `<i data-lucide="volume-2" style="width:0.85rem;height:0.85rem;vertical-align:middle;"></i> Pronounce`;
      speakBtn.addEventListener("click", () => {
        if ("speechSynthesis" in window) {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance("Shashank Bisht");
          u.rate = 0.95;
          window.speechSynthesis.speak(u);
        } else {
          window.PortfolioToast?.show("Shashank Bisht", "info");
        }
      });
      nameEl.parentNode.appendChild(speakBtn);
    }

    // Animated SVG Signature (#116)
    const typingEl = heroContent.querySelector("#hero-typing");
    if (typingEl && !heroContent.querySelector(".svg-signature")) {
      const sig = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      sig.setAttribute("class", "svg-signature");
      sig.setAttribute("viewBox", "0 0 220 38");
      sig.setAttribute("width", "180");
      sig.setAttribute("aria-hidden", "true");
      sig.innerHTML = `<path d="M6 26 C 20 4, 34 32, 46 18 C 56 8, 66 30, 84 18 C 96 10, 106 28, 124 14 C 138 6, 150 28, 172 16 C 186 10, 200 22, 214 14" />`;
      typingEl.parentNode.insertBefore(sig, typingEl.nextSibling);
    }

    // Preferred Stack Pill Row, Years/Months Counter, Work Auth & Quick Bio Copy (#121, #126, #127, #128, #129)
    const actionsEl = heroContent.querySelector(".hero-actions");
    if (actionsEl && !heroContent.querySelector("#hero-pro-strip")) {
      const start = new Date(2023, 7, 1);
      const now = new Date();
      const months = Math.max(1, (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth()));
      const yrs = Math.floor(months / 12);
      const remM = months % 12;

      const strip = document.createElement("div");
      strip.id = "hero-pro-strip";
      strip.style.cssText = "margin-bottom:var(--space-5);display:flex;flex-direction:column;gap:0.6rem;";
      strip.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;">
          <span class="tech-chip">Python &amp; AI/ML</span>
          <span class="tech-chip">C / C++</span>
          <span class="tech-chip">HTML5 / CSS / JS</span>
          <span class="tech-chip">MySQL &amp; Java</span>
          <span class="meta-pill"><i data-lucide="calendar"></i> Coding ${yrs}y ${remM}m</span>
          <span class="meta-pill" title="Haldwani, Uttarakhand • Open to relocation"><i data-lucide="map-pin"></i> Haldwani, Uttarakhand</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;">
          <button type="button" class="preset-chip" id="copy-bio-btn">Copy Short Bio</button>
          <button type="button" class="preset-chip" id="toggle-focus-mode-btn">Focus Mode</button>
        </div>
      `;
      actionsEl.parentNode.insertBefore(strip, actionsEl);

      strip.querySelector("#copy-bio-btn").addEventListener("click", async () => {
        const bio =
          "Shashank Bisht is a BCA graduate from Graphic Era Hill University (CGPA: 7.50) skilled in HTML5, CSS, JavaScript, C, C++, Python, Java, MySQL, and AI/ML (TensorFlow/Keras, scikit-learn, OpenCV). Portfolio: https://shashank216A.github.io/portfolio/";
        await navigator.clipboard.writeText(bio).catch(() => {});
        window.PortfolioToast?.show("Short bio copied for recruiters!", "success");
      });

      strip.querySelector("#toggle-focus-mode-btn").addEventListener("click", (e) => {
        const active = document.documentElement.getAttribute("data-focus-mode") === "true";
        document.documentElement.setAttribute("data-focus-mode", active ? "false" : "true");
        e.currentTarget.classList.toggle("active", !active);
        window.PortfolioToast?.show(!active ? "Focus Mode enabled" : "Focus Mode off", "info");
      });
    }

    // Rotating Quote Strip & Scroll-Down Mouse Prompt (#122, #123)
    const socialEl = heroContent.querySelector(".hero-social");
    if (socialEl && !heroContent.querySelector(".hero-quote-strip")) {
      const quotes = [
        '"Make it work, make it right, make it fast." — Kent Beck',
        '"Simplicity is prerequisite for reliability." — Edsger Dijkstra',
        '"Clean code always looks like it was written by someone who cares." — Robert C. Martin',
      ];
      let qi = 0;
      const qEl = document.createElement("div");
      qEl.className = "hero-quote-strip";
      qEl.textContent = quotes[0];
      socialEl.parentNode.insertBefore(qEl, socialEl.nextSibling);
      setInterval(() => {
        qi = (qi + 1) % quotes.length;
        qEl.textContent = quotes[qi];
      }, 6000);

      const mousePrompt = document.createElement("a");
      mousePrompt.href = "#about";
      mousePrompt.className = "scroll-mouse-prompt";
      mousePrompt.innerHTML = `<span class="mouse-outline"><span class="mouse-wheel"></span></span><span>Scroll to explore</span>`;
      qEl.parentNode.insertBefore(mousePrompt, qEl.nextSibling);
    }

    // Hero Visual Upgrades: Avatar Mode Toggle & Tech Orbit (#119, #134)
    if (heroVisual && !heroVisual.querySelector(".tech-orbit-ring")) {
      const profileCard = heroVisual.querySelector(".profile-card");
      if (profileCard) {
        const orbit = document.createElement("div");
        orbit.className = "tech-orbit-ring";
        orbit.innerHTML = `
          <span class="orbit-node" style="top:-10px;left:45%;">Python</span>
          <span class="orbit-node" style="bottom:-10px;left:45%;">C++</span>
          <span class="orbit-node" style="left:-14px;top:45%;">SQL</span>
          <span class="orbit-node" style="right:-14px;top:45%;">JS</span>
        `;
        profileCard.parentNode.insertBefore(orbit, profileCard);

        const placeholder = profileCard.querySelector(".profile-placeholder");
        if (placeholder) {
          let mode = 0;
          profileCard.style.cursor = "pointer";
          profileCard.title = "Click to switch Avatar view (Icon / Monogram / Terminal Face)";
          profileCard.addEventListener("click", () => {
            mode = (mode + 1) % 3;
            if (mode === 1) {
              placeholder.innerHTML = `<div style="font-size:4.5rem;font-weight:900;font-family:var(--font-display);background:var(--gradient-primary);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">SB</div>`;
            } else if (mode === 2) {
              placeholder.innerHTML = `<div style="font-family:ui-monospace,monospace;font-size:2rem;color:var(--color-accent);">&lt;Shashank /&gt;</div>`;
            } else {
              placeholder.innerHTML = `<i data-lucide="user" class="profile-icon"></i>`;
              if (window.lucide) lucide.createIcons({ nodes: [placeholder] });
            }
          });
        }
      }
    }

    if (window.lucide) lucide.createIcons({ nodes: [heroContent] });
  }

  // ---------- 3. Dynamic Favicon Status Dot & Tab Visibility Greeting (#130, #131) ----------
  function initTabStatus() {
    const baseTitle = document.title;
    document.addEventListener("visibilitychange", () => {
      document.title = document.hidden ? "Come back soon! | Shashank Bisht" : baseTitle;
    });

    const iconLink = document.querySelector('link[rel="icon"]');
    if (iconLink) {
      const svg = encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#6366f1"/><text x="32" y="42" text-anchor="middle" fill="#fff" font-family="Arial" font-size="28" font-weight="bold">SB</text><circle cx="52" cy="12" r="8" fill="#22c55e" stroke="#08080a" stroke-width="3"/></svg>`
      );
      iconLink.href = `data:image/svg+xml,${svg}`;
    }
  }

  // ---------- 4. Header Auto-Hide, Mega Menu, Breadcrumb, Offline Pill, Swipe Nav (#141–#165) ----------
  function initNavigationPro() {
    const navbar = document.getElementById("navbar");
    const navLinks = document.getElementById("nav-links");
    if (!navbar) return;

    // Auto-hide on scroll down + compact state (#141, #151)
    let lastY = window.scrollY;
    window.addEventListener(
      "scroll",
      () => {
        const curY = window.scrollY;
        navbar.classList.toggle("nav-compact", curY > 180);
        if (curY > 280 && curY > lastY + 8) {
          navbar.classList.add("nav-hidden");
        } else if (curY < lastY - 6 || curY < 120) {
          navbar.classList.remove("nav-hidden");
        }
        lastY = curY;
      },
      { passive: true }
    );

    // Offline pill (#164)
    const navActions = document.querySelector(".nav-actions");
    if (navActions) {
      const offlinePill = document.createElement("span");
      offlinePill.className = "offline-pill" + (navigator.onLine ? "" : " visible");
      offlinePill.textContent = "Offline";
      navActions.insertBefore(offlinePill, navActions.firstChild);
      window.addEventListener("offline", () => offlinePill.classList.add("visible"));
      window.addEventListener("online", () => offlinePill.classList.remove("visible"));
    }

    // Mega-menu dropdown on Projects nav item (#143)
    const projNav = navLinks?.querySelector('a[href*="projects.html"]');
    if (projNav && projNav.parentElement) {
      projNav.parentElement.classList.add("nav-mega-wrap");
      const dd = document.createElement("div");
      dd.className = "nav-mega-dropdown";
      dd.innerHTML = `
        <div style="font-size:0.72rem;font-weight:700;color:var(--color-text-muted);text-transform:uppercase;margin-bottom:0.35rem;">Quick Jump</div>
        <a href="project-detail.html?id=weather-forecast" class="mega-item">Weather Forecast Application</a>
        <a href="project-detail.html?id=online-ticket-booking" class="mega-item">Online Ticket Booking System (C++)</a>
        <a href="project-detail.html?id=marine-debris-ai" class="mega-item">AI Marine Debris Detection</a>
        <a href="project-detail.html?id=phishing-detection-ai" class="mega-item">AI Phishing Email Detection</a>
        <a href="projects.html" class="mega-item" style="color:var(--color-accent);font-weight:600;">View All Projects &rarr;</a>
      `;
      projNav.parentElement.appendChild(dd);
    }

    // Recently Viewed Pages tracker (#149)
    try {
      const list = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      const entry = { title: document.title.split("|")[0].trim(), url: location.pathname + location.search };
      const next = [entry, ...list.filter((i) => i.url !== entry.url)].slice(0, 5);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {}

    // Breadcrumb trail on sub-pages (#142)
    const pageName = location.pathname.split("/").pop() || "index.html";
    const main = document.getElementById("main-content");
    if (main && pageName !== "index.html" && pageName !== "") {
      const bc = document.createElement("nav");
      bc.className = "breadcrumb-bar";
      bc.setAttribute("aria-label", "Breadcrumb");
      bc.innerHTML = `<a href="index.html">Home</a> <span>/</span> <span>${pageName.replace(".html", "")}</span>`;
      main.insertBefore(bc, main.firstChild);
    }

    // Swipe-to-close mobile drawer (#154)
    if (navLinks) {
      let touchStartX = 0;
      navLinks.addEventListener("touchstart", (e) => {
        touchStartX = e.touches[0].clientX;
      }, { passive: true });
      navLinks.addEventListener("touchend", (e) => {
        if (e.changedTouches[0].clientX - touchStartX > 65 && navLinks.classList.contains("open")) {
          document.getElementById("mobile-menu-btn")?.click();
        }
      }, { passive: true });
    }

    // Number hotkeys 1–4 (#165)
    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "1") location.href = "index.html";
      else if (e.key === "2") location.href = "projects.html";
      else if (e.key === "3") location.href = "skills.html";
      else if (e.key === "4") location.href = "login.html";
    });

    // Mobile Sticky CTA Bar (#132)
    if (!document.querySelector(".mobile-sticky-cta")) {
      const bar = document.createElement("div");
      bar.className = "mobile-sticky-cta";
      bar.innerHTML = `
        <a href="index.html#home" class="btn btn-outline" style="padding:0.4rem 0.75rem;font-size:0.8rem;">Home</a>
        <a href="projects.html" class="btn btn-outline" style="padding:0.4rem 0.75rem;font-size:0.8rem;">Projects</a>
        <a href="mailto:${EMAIL_ADDRESS}" class="btn btn-primary" style="padding:0.4rem 0.85rem;font-size:0.8rem;">Email Me</a>
      `;
      document.body.appendChild(bar);
    }
  }

  function init() {
    initMilestoneBanner();
    initHeroPro();
    initTabStatus();
    initNavigationPro();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
