/* ==========================================================================
   Portfolio Enhancements
   - Toast notifications
   - Accent color theme switcher (localStorage)
   - Quick Command Palette (Ctrl + K)
   - Interactive Resume Viewer + Print / Save as PDF
   - Share Portfolio button
   - Side section dot navigation
   - Keyboard shortcuts (H, P, C, T, ?)
   ========================================================================== */

(function () {
  const ACCENT_KEY = "portfolio-accent";
  const ACCENTS = [
    { id: "indigo", label: "Indigo", color: "#6366f1" },
    { id: "emerald", label: "Emerald", color: "#10b981" },
    { id: "cyan", label: "Cyan", color: "#06b6d4" },
    { id: "rose", label: "Rose", color: "#f43f5e" },
    { id: "amber", label: "Amber", color: "#f59e0b" },
  ];

  const PORTFOLIO_URL = "https://shashank216A.github.io/portfolio/";
  const EMAIL_ADDRESS = "code.Shashankbisht764764@gmail.com";

  // ---------- 1. Toast Notifications ----------
  let toastContainer = null;
  function ensureToastContainer() {
    if (toastContainer) return toastContainer;
    toastContainer = document.createElement("div");
    toastContainer.className = "toast-container";
    toastContainer.setAttribute("aria-live", "polite");
    document.body.appendChild(toastContainer);
    return toastContainer;
  }

  function showToast(message, type = "info") {
    const container = ensureToastContainer();
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    const iconName =
      type === "success" ? "check-circle-2" : type === "error" ? "alert-circle" : "sparkles";
    toast.innerHTML = `<i data-lucide="${iconName}"></i><span></span>`;
    toast.querySelector("span").textContent = message;
    container.appendChild(toast);

    if (window.lucide) lucide.createIcons({ nodes: [toast] });

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "opacity 0.2s ease, transform 0.2s ease";
      setTimeout(() => toast.remove(), 220);
    }, 3000);
  }

  window.PortfolioToast = { show: showToast };

  // ---------- 2. Accent Color Switcher ----------
  function applyAccent(accentId, announce = false) {
    const valid = ACCENTS.some((a) => a.id === accentId) ? accentId : "indigo";
    if (valid === "indigo") {
      document.documentElement.removeAttribute("data-accent");
    } else {
      document.documentElement.setAttribute("data-accent", valid);
    }
    localStorage.setItem(ACCENT_KEY, valid);

    document.querySelectorAll(".accent-option").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-accent-choice") === valid);
    });

    if (announce) {
      const found = ACCENTS.find((a) => a.id === valid);
      showToast(`Accent color: ${found ? found.label : valid}`, "success");
    }
  }

  // Apply saved accent immediately
  applyAccent(localStorage.getItem(ACCENT_KEY) || "indigo", false);

  function injectNavbarUtilities() {
    const navActions = document.querySelector(".nav-actions");
    if (!navActions) return;

    // Command Palette trigger button
    const cmdBtn = document.createElement("button");
    cmdBtn.type = "button";
    cmdBtn.className = "nav-icon-btn";
    cmdBtn.id = "open-cmd-palette-btn";
    cmdBtn.setAttribute("aria-label", "Open quick command palette (Ctrl+K)");
    cmdBtn.title = "Quick Search (Ctrl+K)";
    cmdBtn.innerHTML = `<i data-lucide="search"></i><span class="kbd-hint">Ctrl K</span>`;
    cmdBtn.addEventListener("click", openCommandPalette);

    // Accent color picker wrapper
    const accentWrap = document.createElement("div");
    accentWrap.className = "accent-picker-wrap";

    const accentBtn = document.createElement("button");
    accentBtn.type = "button";
    accentBtn.className = "nav-icon-btn";
    accentBtn.id = "accent-picker-btn";
    accentBtn.setAttribute("aria-label", "Change accent color");
    accentBtn.title = "Accent Color";
    accentBtn.innerHTML = `<span class="accent-swatch-dot"></span>`;

    const popover = document.createElement("div");
    popover.className = "accent-popover";
    popover.id = "accent-popover";
    popover.innerHTML = `
      <div class="accent-popover-title">Accent Theme</div>
      <div class="accent-options">
        ${ACCENTS.map(
          (a) =>
            `<button type="button" class="accent-option" data-accent-choice="${a.id}" style="background:${a.color}" aria-label="${a.label} accent" title="${a.label}"></button>`
        ).join("")}
      </div>
    `;

    accentBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      popover.classList.toggle("open");
    });

    popover.addEventListener("click", (e) => {
      const btn = e.target.closest(".accent-option");
      if (!btn) return;
      applyAccent(btn.getAttribute("data-accent-choice"), true);
      popover.classList.remove("open");
    });

    document.addEventListener("click", (e) => {
      if (!accentWrap.contains(e.target)) {
        popover.classList.remove("open");
      }
    });

    accentWrap.appendChild(accentBtn);
    accentWrap.appendChild(popover);

    navActions.insertBefore(cmdBtn, navActions.firstChild);
    navActions.insertBefore(accentWrap, cmdBtn.nextSibling);

    // Sync active dot state
    applyAccent(localStorage.getItem(ACCENT_KEY) || "indigo", false);

    if (window.lucide) lucide.createIcons({ nodes: [cmdBtn] });
  }

  // ---------- 3. Interactive Resume Viewer Modal ----------
  let resumeBackdrop = null;
  function ensureResumeModal() {
    if (resumeBackdrop) return resumeBackdrop;
    resumeBackdrop = document.createElement("div");
    resumeBackdrop.className = "portfolio-modal-backdrop";
    resumeBackdrop.id = "resume-modal-backdrop";
    resumeBackdrop.setAttribute("role", "dialog");
    resumeBackdrop.setAttribute("aria-modal", "true");
    resumeBackdrop.setAttribute("aria-labelledby", "resume-modal-title");

    resumeBackdrop.innerHTML = `
      <div class="portfolio-modal modal-lg">
        <div class="modal-header">
          <h2 class="modal-title" id="resume-modal-title">Resume Preview</h2>
          <button type="button" class="modal-close-btn" data-close-modal="resume" aria-label="Close resume preview">
            <i data-lucide="x"></i>
          </button>
        </div>
        <div class="resume-sheet">
          <div class="resume-sheet-header">
            <h2>Shashank Bisht</h2>
            <p class="resume-sheet-role">BCA Graduate &bull; Graphic Era Hill University (CGPA: 7.50)</p>
            <p class="resume-sheet-contact">
              ${EMAIL_ADDRESS} &bull; +91 9528080409 &bull; Haldwani, Uttarakhand &bull; github.com/shashank216A
            </p>
          </div>

          <div class="resume-section">
            <h3>Education</h3>
            <ul>
              <li><strong>Bachelor of Computer Applications (BCA)</strong> — Graphic Era Hill University (Aug 2023 – May 2026) &bull; CGPA: 7.50</li>
            </ul>
          </div>

          <div class="resume-section">
            <h3>Technical Skills</h3>
            <ul>
              <li><strong>Languages:</strong> HTML5, CSS, JavaScript, C, C++, Python, Java</li>
              <li><strong>Database &amp; AI/ML:</strong> MySQL, TensorFlow/Keras, scikit-learn, OpenCV, Generative AI</li>
              <li><strong>Core Competencies:</strong> Data Structures &amp; Algorithms, OOP, Operating Systems, DBMS, Computer Network, REST APIs</li>
              <li><strong>Tools:</strong> Git, GitHub, VS Code, Excel, PowerPoint</li>
            </ul>
          </div>

          <div class="resume-section">
            <h3>Projects</h3>
            <ul>
              <li><strong>Weather Forecast Application:</strong> Responsive web app built with HTML, CSS, JavaScript &amp; Weather API.</li>
              <li><strong>Online Ticket Booking System:</strong> C++ system using linked lists &amp; file handling for reservations and passenger records.</li>
              <li><strong>AI-Based Marine Debris Detection:</strong> CNN image classification model using Python &amp; TensorFlow/Keras.</li>
              <li><strong>AI-Powered Phishing Email Detection Alert System:</strong> ML phishing classifier using Python &amp; scikit-learn with automated alerts.</li>
            </ul>
          </div>

          <div class="resume-section">
            <h3>Leadership &amp; Achievements</h3>
            <ul>
              <li>Student Developer &amp; DSA Peer Mentor at Graphic Era Hill University (2023–2026)</li>
              <li>College Coding Contest (University Coding Club), Group Discussions, Mock Interviews &amp; Technical Workshops</li>
            </ul>
          </div>
        </div>
        <div class="resume-modal-actions">
          <a href="assets/resume/resume.md" download class="btn btn-outline">
            <i data-lucide="download"></i>
            <span>Download (.md)</span>
          </a>
          <button type="button" class="btn btn-primary" id="print-resume-btn">
            <i data-lucide="printer"></i>
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(resumeBackdrop);

    resumeBackdrop.addEventListener("click", (e) => {
      if (e.target === resumeBackdrop || e.target.closest('[data-close-modal="resume"]')) {
        resumeBackdrop.classList.remove("open");
      }
    });

    const printBtn = resumeBackdrop.querySelector("#print-resume-btn");
    printBtn.addEventListener("click", () => {
      document.body.classList.add("printing-resume");
      window.print();
    });

    window.addEventListener("afterprint", () => {
      document.body.classList.remove("printing-resume");
    });

    if (window.lucide) lucide.createIcons({ nodes: [resumeBackdrop] });
    return resumeBackdrop;
  }

  function openResumeModal() {
    const modal = ensureResumeModal();
    modal.classList.add("open");
  }

  window.PortfolioResume = { open: openResumeModal };

  // ---------- 4. Share Portfolio ----------
  async function sharePortfolio() {
    const shareData = {
      title: "Shashank Bisht | Full Stack Developer Portfolio",
      text: "Check out Shashank Bisht's developer portfolio",
      url: PORTFOLIO_URL,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        showToast("Thanks for sharing!", "success");
        return;
      }
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }

    try {
      await navigator.clipboard.writeText(PORTFOLIO_URL);
      showToast("Portfolio link copied to clipboard!", "success");
    } catch {
      showToast(PORTFOLIO_URL, "info");
    }
  }

  // ---------- 5. Command Palette (Ctrl + K) ----------
  let cmdBackdrop = null;
  let cmdSelectedIndex = 0;
  let currentCmdItems = [];

  function getCommandItems() {
    const isHome =
      window.location.pathname.endsWith("/") ||
      window.location.pathname.endsWith("/index.html") ||
      window.location.pathname.split("/").pop() === "";

    const navTarget = (hash) => (isHome ? hash : `index.html${hash}`);

    const items = [
      { label: "Go to Home", category: "Section", icon: "home", action: () => navigateTo(navTarget("#home")) },
      { label: "Go to About Me", category: "Section", icon: "user", action: () => navigateTo(navTarget("#about")) },
      { label: "Go to Technical Skills", category: "Section", icon: "code", action: () => navigateTo(navTarget("#skills")) },
      { label: "Go to Projects", category: "Section", icon: "folder-kanban", action: () => navigateTo(navTarget("#projects")) },
      { label: "Go to Education", category: "Section", icon: "graduation-cap", action: () => navigateTo(navTarget("#education")) },
      { label: "Go to Contact", category: "Section", icon: "mail", action: () => navigateTo(navTarget("#contact")) },
      { label: "Open Dedicated Skills Page", category: "Page", icon: "layers", action: () => (window.location.href = "skills.html") },
      { label: "Open Dedicated Projects Page", category: "Page", icon: "folder", action: () => (window.location.href = "projects.html") },
      { label: "Open Resume Preview / Save PDF", category: "Action", icon: "file-text", action: openResumeModal },
      {
        label: "Toggle Dark / Light Theme",
        category: "Action",
        icon: "sun-moon",
        action: () => {
          const btn = document.getElementById("theme-toggle");
          if (btn) btn.click();
        },
      },
      {
        label: "Copy Email (" + EMAIL_ADDRESS + ")",
        category: "Action",
        icon: "copy",
        action: async () => {
          try {
            await navigator.clipboard.writeText(EMAIL_ADDRESS);
            showToast("Email copied to clipboard!", "success");
          } catch {
            window.location.href = `mailto:${EMAIL_ADDRESS}`;
          }
        },
      },
      { label: "Share Portfolio Link", category: "Action", icon: "share-2", action: sharePortfolio },
      {
        label: "Open GitHub Profile (shashank216A)",
        category: "External",
        icon: "github",
        action: () => window.open("https://github.com/shashank216A", "_blank", "noopener,noreferrer"),
      },
      { label: "View Keyboard Shortcuts (?)", category: "Help", icon: "keyboard", action: openShortcutsModal },
    ];

    // Add projects dynamically if loaded
    const local = (window.PortfolioProjects && window.PortfolioProjects.local) || [];
    const gh = (window.PortfolioGitHub && window.PortfolioGitHub.repos) || [];
    const seen = new Set();
    [...gh, ...local].forEach((p) => {
      if (!p || !p.id || seen.has(p.id)) return;
      seen.add(p.id);
      items.push({
        label: "Project: " + p.title,
        category: "Project",
        icon: "arrow-up-right",
        action: () => (window.location.href = `project-detail.html?id=${encodeURIComponent(p.id)}`),
      });
    });

    ACCENTS.forEach((a) => {
      items.push({
        label: "Accent Color: " + a.label,
        category: "Theme",
        icon: "palette",
        action: () => applyAccent(a.id, true),
      });
    });

    return items;
  }

  function navigateTo(target) {
    if (target.startsWith("#")) {
      const el = document.querySelector(target);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.location.href = target;
  }

  function ensureCommandPalette() {
    if (cmdBackdrop) return cmdBackdrop;
    cmdBackdrop = document.createElement("div");
    cmdBackdrop.className = "portfolio-modal-backdrop";
    cmdBackdrop.id = "cmd-palette-backdrop";
    cmdBackdrop.setAttribute("role", "dialog");
    cmdBackdrop.setAttribute("aria-modal", "true");
    cmdBackdrop.setAttribute("aria-label", "Quick command palette");

    cmdBackdrop.innerHTML = `
      <div class="portfolio-modal">
        <div class="modal-header">
          <h2 class="modal-title">Quick Command Palette</h2>
          <button type="button" class="modal-close-btn" data-close-modal="cmd" aria-label="Close command palette">
            <i data-lucide="x"></i>
          </button>
        </div>
        <div class="cmd-search-box">
          <i data-lucide="search"></i>
          <input type="text" class="cmd-search-input" id="cmd-search-input" placeholder="Search sections, projects, theme, or actions..." autocomplete="off" />
          <span class="kbd-hint">ESC</span>
        </div>
        <div class="cmd-list" id="cmd-list"></div>
      </div>
    `;

    document.body.appendChild(cmdBackdrop);

    const input = cmdBackdrop.querySelector("#cmd-search-input");
    input.addEventListener("input", () => renderCommandItems(input.value));
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        cmdSelectedIndex = (cmdSelectedIndex + 1) % Math.max(1, currentCmdItems.length);
        highlightCmdItem();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        cmdSelectedIndex =
          (cmdSelectedIndex - 1 + Math.max(1, currentCmdItems.length)) %
          Math.max(1, currentCmdItems.length);
        highlightCmdItem();
      } else if (e.key === "Enter") {
        e.preventDefault();
        const chosen = currentCmdItems[cmdSelectedIndex];
        if (chosen) {
          closeCommandPalette();
          chosen.action();
        }
      }
    });

    cmdBackdrop.addEventListener("click", (e) => {
      if (e.target === cmdBackdrop || e.target.closest('[data-close-modal="cmd"]')) {
        closeCommandPalette();
      }
    });

    if (window.lucide) lucide.createIcons({ nodes: [cmdBackdrop] });
    return cmdBackdrop;
  }

  function renderCommandItems(query = "") {
    const listEl = cmdBackdrop.querySelector("#cmd-list");
    const q = query.toLowerCase().trim();
    const all = getCommandItems();
    currentCmdItems = q
      ? all.filter(
          (item) =>
            item.label.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
        )
      : all;

    cmdSelectedIndex = 0;

    if (currentCmdItems.length === 0) {
      listEl.innerHTML = `<p style="padding:1rem;text-align:center;color:var(--color-text-muted);font-size:0.9rem;">No matching commands.</p>`;
      return;
    }

    listEl.innerHTML = currentCmdItems
      .map(
        (item, idx) => `
        <button type="button" class="cmd-item ${idx === 0 ? "selected" : ""}" data-cmd-idx="${idx}">
          <span class="cmd-item-left">
            <i data-lucide="${item.icon}"></i>
            <span></span>
          </span>
          <span class="cmd-item-category">${item.category}</span>
        </button>
      `
      )
      .join("");

    listEl.querySelectorAll(".cmd-item").forEach((btn, idx) => {
      btn.querySelector(".cmd-item-left span").textContent = currentCmdItems[idx].label;
      btn.addEventListener("click", () => {
        closeCommandPalette();
        currentCmdItems[idx].action();
      });
    });

    if (window.lucide) lucide.createIcons({ nodes: [listEl] });
  }

  function highlightCmdItem() {
    const btns = cmdBackdrop.querySelectorAll(".cmd-item");
    btns.forEach((btn, idx) => {
      btn.classList.toggle("selected", idx === cmdSelectedIndex);
      if (idx === cmdSelectedIndex) {
        btn.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function openCommandPalette() {
    const modal = ensureCommandPalette();
    modal.classList.add("open");
    const input = modal.querySelector("#cmd-search-input");
    input.value = "";
    renderCommandItems("");
    setTimeout(() => input.focus(), 30);
  }

  function closeCommandPalette() {
    if (cmdBackdrop) cmdBackdrop.classList.remove("open");
  }

  // ---------- 6. Keyboard Shortcuts Modal & Handler ----------
  let shortcutsBackdrop = null;
  function openShortcutsModal() {
    if (!shortcutsBackdrop) {
      shortcutsBackdrop = document.createElement("div");
      shortcutsBackdrop.className = "portfolio-modal-backdrop";
      shortcutsBackdrop.id = "shortcuts-modal-backdrop";
      shortcutsBackdrop.setAttribute("role", "dialog");
      shortcutsBackdrop.setAttribute("aria-modal", "true");
      shortcutsBackdrop.innerHTML = `
        <div class="portfolio-modal">
          <div class="modal-header">
            <h2 class="modal-title">Keyboard Shortcuts</h2>
            <button type="button" class="modal-close-btn" data-close-modal="shortcuts" aria-label="Close shortcuts">
              <i data-lucide="x"></i>
            </button>
          </div>
          <div class="shortcuts-grid">
            <div class="shortcut-row"><span>Command Palette</span><span class="kbd-hint">Ctrl + K</span></div>
            <div class="shortcut-row"><span>Go to Home</span><span class="kbd-hint">H</span></div>
            <div class="shortcut-row"><span>Go to Projects</span><span class="kbd-hint">P</span></div>
            <div class="shortcut-row"><span>Go to Contact</span><span class="kbd-hint">C</span></div>
            <div class="shortcut-row"><span>Toggle Dark / Light</span><span class="kbd-hint">T</span></div>
            <div class="shortcut-row"><span>Show Shortcuts</span><span class="kbd-hint">?</span></div>
          </div>
        </div>
      `;
      document.body.appendChild(shortcutsBackdrop);
      shortcutsBackdrop.addEventListener("click", (e) => {
        if (e.target === shortcutsBackdrop || e.target.closest('[data-close-modal="shortcuts"]')) {
          shortcutsBackdrop.classList.remove("open");
        }
      });
      if (window.lucide) lucide.createIcons({ nodes: [shortcutsBackdrop] });
    }
    shortcutsBackdrop.classList.add("open");
  }

  function initKeyboardShortcuts() {
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (cmdBackdrop && cmdBackdrop.classList.contains("open")) {
          closeCommandPalette();
        } else {
          openCommandPalette();
        }
        return;
      }

      if (e.key === "Escape") {
        document
          .querySelectorAll(".portfolio-modal-backdrop.open")
          .forEach((m) => m.classList.remove("open"));
        const pop = document.getElementById("accent-popover");
        if (pop) pop.classList.remove("open");
        return;
      }

      const tag = (e.target && e.target.tagName) || "";
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        (e.target && e.target.isContentEditable) ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === "h") {
        navigateTo(document.getElementById("home") ? "#home" : "index.html#home");
      } else if (key === "p") {
        navigateTo(document.getElementById("projects") ? "#projects" : "projects.html");
      } else if (key === "c") {
        navigateTo(document.getElementById("contact") ? "#contact" : "index.html#contact");
      } else if (key === "t") {
        const themeBtn = document.getElementById("theme-toggle");
        if (themeBtn) themeBtn.click();
      } else if (e.key === "?") {
        openShortcutsModal();
      }
    });
  }

  // ---------- 7. Side Section Dot Navigation ----------
  function initSideDots() {
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    if (sections.length < 3) return;

    const labels = {
      home: "Home",
      about: "About",
      skills: "Skills",
      projects: "Projects",
      education: "Education",
      certifications: "Certifications",
      contact: "Contact",
    };

    const nav = document.createElement("nav");
    nav.className = "side-dots";
    nav.setAttribute("aria-label", "Section quick navigation");

    sections.forEach((sec) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "side-dot";
      dot.setAttribute("data-target-section", sec.id);
      dot.setAttribute("aria-label", `Jump to ${labels[sec.id] || sec.id}`);
      dot.innerHTML = `<span class="side-dot-label">${labels[sec.id] || sec.id}</span>`;
      dot.addEventListener("click", () => {
        sec.scrollIntoView({ behavior: "smooth" });
      });
      nav.appendChild(dot);
    });

    document.body.appendChild(nav);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            nav.querySelectorAll(".side-dot").forEach((d) => {
              d.classList.toggle(
                "active",
                d.getAttribute("data-target-section") === entry.target.id
              );
            });
          }
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  // ---------- 8. Bind global Resume / Share / Theme toast hooks ----------
  function initGlobalButtons() {
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-open-resume], #view-resume-btn")) {
        e.preventDefault();
        openResumeModal();
      } else if (e.target.closest("[data-share-portfolio], #share-portfolio-btn")) {
        e.preventDefault();
        sharePortfolio();
      } else if (e.target.closest("[data-open-shortcuts]")) {
        e.preventDefault();
        openShortcutsModal();
      }
    });

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const isLight = document.documentElement.classList.contains("theme-light");
        showToast(`Switched to ${isLight ? "Light" : "Dark"} mode`, "info");
      });
    }
  }

  function init() {
    injectNavbarUtilities();
    initKeyboardShortcuts();
    initSideDots();
    initGlobalButtons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
