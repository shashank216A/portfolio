/* ==========================================================================
   Projects & Certifications Suite
   Sorting, bookmarks, compare, GitHub feed/heatmap, language bars,
   status/release badges, reactions, keyword highlight, lightbox, device preview.
   ========================================================================== */

(function () {
  const BOOKMARKS_KEY = "portfolio_bookmarks";
  const REACTIONS_KEY = "portfolio_reactions";

  const localProjects = [
    {
      id: "weather-forecast",
      title: "Weather Forecast Application",
      category: "web",
      status: "Live",
      featured: true,
      description:
        "A responsive weather web application built using HTML, CSS, JavaScript, and a Weather API to fetch and display real-time weather conditions.",
      imagePlaceholder: "Real-time Weather Forecast UI",
      tech: ["HTML5", "CSS3", "JavaScript", "Weather API"],
      github: "#",
      live: "demos/weather.html",
      updatedAt: "2026-03-01T00:00:00Z",
    },
    {
      id: "online-ticket-booking",
      title: "Online Ticket Booking System",
      category: "systems",
      status: "Live",
      featured: true,
      description:
        "A C++-based ticket booking system engineered with linked lists and file handling for reservation, cancellation, and passenger management.",
      imagePlaceholder: "C++ Linked-List Ticket Reservation System",
      tech: ["C++", "Linked Lists", "File Handling", "DSA"],
      github: "#",
      live: "demos/ticket-booking.html",
      updatedAt: "2025-11-15T00:00:00Z",
    },
    {
      id: "marine-debris-ai",
      title: "AI-Based Marine Debris Detection",
      category: "ai",
      status: "Live",
      featured: true,
      description:
        "A CNN-based image classification model built with Python, TensorFlow/Keras, and OpenCV to detect and classify marine debris from images.",
      imagePlaceholder: "CNN Marine Debris Classification Preview",
      tech: ["Python", "TensorFlow", "Keras", "OpenCV", "CNN"],
      github: "#",
      live: "demos/marine-debris.html",
      updatedAt: "2026-02-10T00:00:00Z",
    },
    {
      id: "phishing-detection-ai",
      title: "AI-Powered Phishing Email Detection Alert System",
      category: "ai",
      status: "Live",
      featured: true,
      description:
        "A machine learning-based phishing email detection system built using Python and scikit-learn with automated email alert functionality.",
      imagePlaceholder: "ML Phishing Detection & Alert Pipeline",
      tech: ["Python", "scikit-learn", "Machine Learning", "Email Alerts"],
      github: "#",
      live: "demos/phishing-detector.html",
      updatedAt: "2026-04-01T00:00:00Z",
    },
    {
      id: "portfolio-v1",
      title: "DevPortfolio – Personal Portfolio",
      category: "web",
      status: "Live",
      featured: true,
      description:
        "A responsive personal developer portfolio built with HTML5, CSS3, and modular vanilla JavaScript featuring dark/light theme, live GitHub sync, and interactive tools.",
      imagePlaceholder: "Portfolio Website Preview",
      tech: ["HTML5", "CSS3", "JavaScript", "GitHub API"],
      github: "https://github.com/shashank216A/portfolio",
      live: "https://shashank216A.github.io/portfolio/",
      updatedAt: "2026-12-11T00:00:00Z",
    },
  ];

  let projects = [...localProjects];
  window.PortfolioProjects = { local: localProjects };

  const certifications = [
    {
      title: "College Coding Contest",
      organization: "University Coding Club • Graphic Era Hill University",
      date: "2023–2026",
      skills: ["C++", "DSA", "Problem Solving"],
      summary: "Participated in competitive coding contests organized by the University Coding Club.",
      link: "#",
    },
    {
      title: "Group Discussions & Mock Interview Sessions",
      organization: "Graphic Era Hill University",
      date: "2023–2026",
      skills: ["Communication", "Technical Interviews", "Teamwork"],
      summary: "Actively participated in structured group discussions and technical mock interview preparation.",
      link: "#",
    },
    {
      title: "Technical Workshops & Seminars",
      organization: "Graphic Era Hill University",
      date: "2023–2026",
      skills: ["Programming", "Software Development", "AI/ML"],
      summary: "Attended university technical webinars, coding workshops, and collaborative engineering activities.",
      link: "#",
    },
    {
      title: "Cultural & Extracurricular Events",
      organization: "Graphic Era Hill University",
      date: "2023–2026",
      skills: ["Leadership", "Team Collaboration"],
      summary: "Active participation in campus cultural and extracurricular student events.",
      link: "#",
    },
  ];

  let currentFilter = "all";
  let currentSearch = "";
  let currentSort = "newest";
  let featuredOnly = false;
  let compareIds = [];

  function getBookmarks() {
    try {
      return JSON.parse(localStorage.getItem(BOOKMARKS_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveBookmarks(ids) {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(ids));
    window.dispatchEvent(new CustomEvent("portfolio:bookmarks-updated"));
  }

  function getReactions() {
    try {
      return JSON.parse(localStorage.getItem(REACTIONS_KEY)) || {};
    } catch {
      return {};
    }
  }

  function toggleReaction(projectId, emoji) {
    const store = getReactions();
    const key = `${projectId}:${emoji}`;
    const current = store[key] || { count: 0, active: false };
    current.active = !current.active;
    current.count = Math.max(0, current.count + (current.active ? 1 : -1));
    store[key] = current;
    localStorage.setItem(REACTIONS_KEY, JSON.stringify(store));
    return current;
  }

  function mergeGitHubRepos() {
    if (!window.PortfolioGitHub || window.PortfolioGitHub.repos.length === 0) return;

    const ghProjects = window.PortfolioGitHub.repos.map((repo) => ({
      ...repo,
      featured: true,
    }));

    const ghUrls = new Set(ghProjects.map((p) => (p.github || "").toLowerCase()));
    const remainingLocal = localProjects.filter(
      (p) => !ghUrls.has((p.github || "").toLowerCase())
    );
    projects = [...ghProjects, ...remainingLocal];
  }

  function escapeHtml(text) {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = String(text);
    return div.innerHTML;
  }

  function highlightText(text, query) {
    const safe = escapeHtml(text);
    if (!query) return safe;
    const escapedQ = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safe.replace(new RegExp(`(${escapedQ})`, "gi"), '<mark class="search-hl">$1</mark>');
  }

  // ---------- GitHub Summary, Feed & Heatmap ----------
  function renderGitHubSummary() {
    const summaryEl = document.getElementById("github-summary-card");
    if (!summaryEl) return;

    const gh = window.PortfolioGitHub;
    const profile = gh && gh.profile;
    const langs =
      gh && gh.topLanguages && gh.topLanguages.length > 0
        ? gh.topLanguages.join(", ")
        : "JavaScript, HTML, CSS";

    const reposCount = profile ? profile.publicRepos : gh && gh.repos ? gh.repos.length : "—";
    const followersCount = profile ? profile.followers : "—";

    summaryEl.innerHTML = `
      <div class="github-summary-profile">
        <div class="github-summary-icon"><i data-lucide="github"></i></div>
        <div>
          <div class="github-summary-title">GitHub Activity &bull; @shashank216A</div>
          <div class="github-summary-sub">Top languages: ${escapeHtml(langs)}</div>
        </div>
      </div>
      <div class="github-summary-stats">
        <span class="gh-stat-pill"><i data-lucide="folder-git-2"></i> ${reposCount} Public Repos</span>
        <span class="gh-stat-pill"><i data-lucide="users"></i> ${followersCount} Followers</span>
        <a href="https://github.com/shashank216A" target="_blank" rel="noopener noreferrer" class="btn btn-outline" style="padding:0.45rem 1rem;font-size:0.82rem;">
          <span>View Profile</span>
          <i data-lucide="external-link"></i>
        </a>
      </div>
    `;
    if (window.lucide) lucide.createIcons({ nodes: [summaryEl] });
    renderGitHubInsights();
  }

  function renderGitHubInsights() {
    const insightsEl = document.getElementById("github-insights");
    if (!insightsEl) return;

    const events = (window.PortfolioGitHub && window.PortfolioGitHub.events) || [];
    const feedHtml =
      events.length > 0
        ? events
            .slice(0, 5)
            .map((ev) => {
              const repoName = ev.repo ? ev.repo.name : "shashank216A/portfolio";
              const when = ev.created_at ? new Date(ev.created_at).toLocaleDateString() : "";
              const action = ev.type ? ev.type.replace("Event", "") : "Activity";
              return `<div class="gh-feed-item"><strong>${escapeHtml(action)}</strong> on <code>${escapeHtml(repoName)}</code> <span style="color:var(--color-text-muted);font-size:0.76rem;">(${escapeHtml(when)})</span></div>`;
            })
            .join("")
        : `<div class="gh-feed-item">Public commit feed from <strong>shashank216A</strong> loads automatically when online.</div>`;

    // Build 28-day activity heatmap from public events
    const dayCounts = new Array(28).fill(0);
    const now = Date.now();
    events.forEach((ev) => {
      if (!ev.created_at) return;
      const diffDays = Math.floor((now - new Date(ev.created_at).getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays >= 0 && diffDays < 28) {
        dayCounts[27 - diffDays]++;
      }
    });

    const cellsHtml = dayCounts
      .map((count, idx) => {
        const lvl = count >= 4 ? "lvl-4" : count === 3 ? "lvl-3" : count === 2 ? "lvl-2" : count === 1 ? "lvl-1" : "";
        return `<div class="heatmap-cell ${lvl}" title="Day -${27 - idx}: ${count} events"></div>`;
      })
      .join("");

    insightsEl.innerHTML = `
      <div class="insight-card">
        <h3 class="insight-card-title"><i data-lucide="activity"></i> Live GitHub Activity Feed</h3>
        <div class="gh-feed-list">${feedHtml}</div>
      </div>
      <div class="insight-card">
        <h3 class="insight-card-title"><i data-lucide="calendar-days"></i> 28-Day Push Activity Heatmap</h3>
        <div class="heatmap-grid">${cellsHtml}</div>
        <p style="font-size:0.76rem;color:var(--color-text-muted);margin-top:var(--space-3);">Generated live from public GitHub events for @shashank216A.</p>
      </div>
    `;

    if (window.lucide) lucide.createIcons({ nodes: [insightsEl] });
  }

  // ---------- Controls Toolbar (Sort, Featured, Bookmarks, Compare) ----------
  function ensureToolbar() {
    const grid = document.getElementById("projects-grid");
    if (!grid || document.getElementById("projects-toolbar")) return;

    const toolbar = document.createElement("div");
    toolbar.className = "projects-toolbar reveal active";
    toolbar.id = "projects-toolbar";
    toolbar.innerHTML = `
      <div class="projects-toolbar-group">
        <button type="button" class="skills-filter-btn" id="toggle-featured-btn">Featured Only</button>
        <button type="button" class="skills-filter-btn" id="open-bookmarks-btn">Saved (<span id="bookmarks-count">0</span>)</button>
        <button type="button" class="skills-filter-btn" id="open-compare-btn" style="display:none;">Compare (<span id="compare-count">0</span>)</button>
      </div>
      <div class="projects-toolbar-group">
        <label for="project-sort-select" class="visually-hidden">Sort projects</label>
        <select id="project-sort-select" class="sort-select" aria-label="Sort projects">
          <option value="newest">Sort: Newest</option>
          <option value="stars">Sort: Most Stars</option>
          <option value="az">Sort: A–Z</option>
          <option value="category">Sort: Category</option>
        </select>
      </div>
    `;

    grid.parentNode.insertBefore(toolbar, grid);

    toolbar.querySelector("#toggle-featured-btn").addEventListener("click", (e) => {
      featuredOnly = !featuredOnly;
      e.currentTarget.classList.toggle("active", featuredOnly);
      renderProjects();
    });

    toolbar.querySelector("#project-sort-select").addEventListener("change", (e) => {
      currentSort = e.target.value;
      renderProjects();
    });

    toolbar.querySelector("#open-bookmarks-btn").addEventListener("click", openBookmarksModal);
    toolbar.querySelector("#open-compare-btn").addEventListener("click", openCompareModal);

    updateToolbarCounts();
  }

  function updateToolbarCounts() {
    const bEl = document.getElementById("bookmarks-count");
    if (bEl) bEl.textContent = String(getBookmarks().length);

    const cBtn = document.getElementById("open-compare-btn");
    const cEl = document.getElementById("compare-count");
    if (cBtn && cEl) {
      cEl.textContent = String(compareIds.length);
      cBtn.style.display = compareIds.length >= 2 ? "inline-flex" : "none";
    }
  }

  // ---------- Bookmarks, Compare, Device Preview & Lightbox Modals ----------
  function openBookmarksModal() {
    const savedIds = new Set(getBookmarks());
    const saved = projects.filter((p) => savedIds.has(p.id));
    showCustomModal(
      "Saved Projects Shortlist",
      saved.length === 0
        ? `<p style="color:var(--color-text-secondary);">No saved projects yet. Click the bookmark icon on any project card to save it here.</p>`
        : `<div style="display:flex;flex-direction:column;gap:0.75rem;">
             ${saved
               .map(
                 (p) => `
               <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:0.75rem;border:1px solid var(--color-border);border-radius:var(--radius-md);background:var(--color-bg);">
                 <div>
                   <strong>${escapeHtml(p.title)}</strong>
                   <div style="font-size:0.8rem;color:var(--color-text-muted);">${escapeHtml((p.tech || []).join(", "))}</div>
                 </div>
                 <a href="project-detail.html?id=${escapeHtml(p.id)}" class="btn btn-outline" style="padding:0.35rem 0.8rem;font-size:0.8rem;">Open</a>
               </div>
             `
               )
               .join("")}
           </div>
           <div style="margin-top:1rem;display:flex;justify-content:flex-end;">
             <button type="button" class="btn btn-primary" id="copy-shortlist-btn">Copy Shortlist</button>
           </div>`,
      (body) => {
        const copyBtn = body.querySelector("#copy-shortlist-btn");
        if (copyBtn) {
          copyBtn.addEventListener("click", async () => {
            const summary = saved.map((p) => `- ${p.title} (${(p.tech || []).join(", ")})`).join("\n");
            await navigator.clipboard.writeText(summary).catch(() => {});
            if (window.PortfolioToast) window.PortfolioToast.show("Shortlist copied!", "success");
          });
        }
      }
    );
  }

  function openCompareModal() {
    const selected = projects.filter((p) => compareIds.includes(p.id));
    if (selected.length < 2) return;
    showCustomModal(
      "Side-by-Side Project Comparison",
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:1rem;">
        ${selected
          .map(
            (p) => `
          <div style="padding:1rem;border:1px solid var(--color-border);border-radius:var(--radius-lg);background:var(--color-bg);">
            <span class="project-tag">${escapeHtml(p.category)}</span>
            <h4 style="margin:0.4rem 0;">${escapeHtml(p.title)}</h4>
            <p style="font-size:0.8rem;color:var(--color-text-secondary);margin-bottom:0.6rem;">${escapeHtml(p.description)}</p>
            <div style="font-size:0.78rem;color:var(--color-text-muted);"><strong>Stack:</strong> ${escapeHtml((p.tech || []).join(", "))}</div>
            ${p.stars !== undefined ? `<div style="font-size:0.78rem;margin-top:0.3rem;">Stars: ${p.stars} | Forks: ${p.forks || 0}</div>` : ""}
          </div>
        `
          )
          .join("")}
      </div>`
    );
  }

  function openDevicePreview(project) {
    if (!project || !project.live || project.live === "#") {
      if (window.PortfolioToast) window.PortfolioToast.show("Live demo URL not configured for this sample.", "info");
      return;
    }

    const isSelfRecursive = /shashank216a\.github\.io\/portfolio\/?$/i.test(project.live.trim());
    if (isSelfRecursive) {
      showCustomModal(
        `Live Preview — ${project.title}`,
        `<div style="padding:1.25rem;text-align:center;">
           <p style="color:var(--color-text-secondary);margin-bottom:1rem;">You are currently viewing this live portfolio! Open the deployed URL in a dedicated tab to test cleanly.</p>
           <a href="${escapeHtml(project.live)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
             <span>Open Live Site</span>
             <i data-lucide="external-link"></i>
           </a>
         </div>`
      );
      return;
    }

    showCustomModal(
      `Live Preview — ${project.title}`,
      `<div class="device-frame-bar" style="flex-wrap:wrap;justify-content:space-between;align-items:center;">
         <div style="display:flex;gap:0.4rem;">
           <button type="button" class="skills-filter-btn active" data-dev-w="100%">Desktop</button>
           <button type="button" class="skills-filter-btn" data-dev-w="768px">Tablet</button>
           <button type="button" class="skills-filter-btn" data-dev-w="375px">Mobile</button>
         </div>
         <a href="${escapeHtml(project.live)}" target="_blank" rel="noopener noreferrer" class="preset-chip">Open Fullscreen Demo &nearr;</a>
       </div>
       <div class="device-iframe-wrap" id="device-iframe-wrap" style="width:100%;">
         <iframe src="${escapeHtml(project.live)}" title="${escapeHtml(project.title)} preview" loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms"></iframe>
       </div>`,
      (body) => {
        const wrap = body.querySelector("#device-iframe-wrap");
        body.querySelectorAll("[data-dev-w]").forEach((btn) => {
          btn.addEventListener("click", () => {
            body.querySelectorAll("[data-dev-w]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            wrap.style.width = btn.getAttribute("data-dev-w");
          });
        });
      },
      true
    );
  }

  function showCustomModal(title, innerHtml, onReady, large = false) {
    let backdrop = document.getElementById("projects-shared-modal");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.className = "portfolio-modal-backdrop";
      backdrop.id = "projects-shared-modal";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.innerHTML = `<div class="portfolio-modal" id="projects-shared-modal-box"></div>`;
      document.body.appendChild(backdrop);
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop || e.target.closest("[data-close-shared]")) {
          backdrop.classList.remove("open");
        }
      });
    }

    const box = backdrop.querySelector("#projects-shared-modal-box");
    box.className = `portfolio-modal${large ? " modal-lg" : ""}`;
    box.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">${escapeHtml(title)}</h2>
        <button type="button" class="modal-close-btn" data-close-shared aria-label="Close modal">
          <i data-lucide="x"></i>
        </button>
      </div>
      <div>${innerHtml}</div>
    `;
    backdrop.classList.add("open");
    if (window.lucide) lucide.createIcons({ nodes: [box] });
    if (onReady) onReady(box);
  }

  function openQuickView(project) {
    if (!project) return;
    const techChips = (project.tech || []).map((t) => `<span class="tech-chip">${escapeHtml(t)}</span>`).join("");
    showCustomModal(
      project.title,
      `<p style="color:var(--color-text-secondary);line-height:1.75;margin-bottom:var(--space-4);">${escapeHtml(project.description)}</p>
       <div class="project-tech" style="margin-bottom:var(--space-5);">${techChips}</div>
       <div class="before-after-box" style="height:180px;margin-bottom:var(--space-4);">
         <div class="ba-layer ba-before"><strong>Wireframe Preview</strong><span>${escapeHtml(project.imagePlaceholder)}</span></div>
         <div class="ba-layer ba-after" id="qv-ba-after"><strong>Interactive UI</strong><span>${escapeHtml(project.title)}</span></div>
       </div>
       <input type="range" min="0" max="100" value="55" class="ba-range" id="qv-ba-range" aria-label="Compare preview" />
       <div class="project-detail-actions" style="margin-top:var(--space-5);">
         ${project.github && project.github !== "#" ? `<a href="${escapeHtml(project.github)}" class="btn btn-outline" target="_blank" rel="noopener noreferrer"><i data-lucide="github"></i><span>GitHub</span></a>` : ""}
         ${project.live && project.live !== "#" ? `<button type="button" class="btn btn-outline" id="qv-device-btn"><i data-lucide="monitor-smartphone"></i><span>Device Preview</span></button>` : ""}
         <a href="project-detail.html?id=${escapeHtml(project.id)}" class="btn btn-primary"><span>Full Case Study</span><i data-lucide="arrow-right"></i></a>
       </div>`,
      (box) => {
        const range = box.querySelector("#qv-ba-range");
        const after = box.querySelector("#qv-ba-after");
        if (range && after) {
          range.addEventListener("input", () => {
            after.style.clipPath = `inset(0 ${100 - parseInt(range.value, 10)}% 0 0)`;
          });
        }
        const devBtn = box.querySelector("#qv-device-btn");
        if (devBtn) devBtn.addEventListener("click", () => openDevicePreview(project));
      }
    );
  }

  // ---------- Render Projects ----------
  const projectsGrid = document.getElementById("projects-grid");
  const emptyState = document.getElementById("projects-empty");
  const filterBtns = document.querySelectorAll(".filter-btn");

  function updateFilterBadges() {
    filterBtns.forEach((btn) => {
      const cat = btn.getAttribute("data-filter");
      if (!btn.dataset.baseLabel) btn.dataset.baseLabel = btn.textContent.trim();
      const count = cat === "all" ? projects.length : projects.filter((p) => p.category === cat).length;
      btn.textContent = `${btn.dataset.baseLabel} (${count})`;
    });
  }

  function renderProjects(filterArg) {
    if (filterArg !== undefined) currentFilter = filterArg;
    if (!projectsGrid) return;

    ensureToolbar();
    updateFilterBadges();

    let list = projects.filter((p) => {
      if (featuredOnly && !p.featured) return false;
      if (currentFilter !== "all" && p.category !== currentFilter) return false;
      return matchesSearch(p);
    });

    list = [...list].sort((a, b) => {
      if (currentSort === "stars") return (b.stars || 0) - (a.stars || 0);
      if (currentSort === "az") return a.title.localeCompare(b.title);
      if (currentSort === "category") return a.category.localeCompare(b.category);
      return new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime();
    });

    projectsGrid.innerHTML = "";

    if (list.length === 0) {
      projectsGrid.style.display = "none";
      if (emptyState) {
        emptyState.style.display = "block";
        if (!emptyState.querySelector("#reset-filters-btn")) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.id = "reset-filters-btn";
          btn.className = "btn btn-outline";
          btn.style.marginTop = "var(--space-4)";
          btn.textContent = "Reset All Filters & Search";
          btn.addEventListener("click", resetAllFilters);
          emptyState.querySelector(".empty-state")?.appendChild(btn);
        }
      }
      return;
    }

    projectsGrid.style.display = "grid";
    if (emptyState) emptyState.style.display = "none";

    const bookmarks = new Set(getBookmarks());
    const reactions = getReactions();

    list.forEach((project, index) => {
      const card = document.createElement("article");
      card.className = `project-card reveal active${project.featured ? " flagship-card" : ""}`;
      card.style.animationDelay = `${index * 0.05}s`;
      card.setAttribute("role", "article");
      card.setAttribute("aria-label", project.title);

      const techChips = (project.tech || [])
        .map(
          (t) =>
            `<button type="button" class="tech-chip" data-tech-filter="${escapeHtml(t)}" title="Filter by ${escapeHtml(t)}">${escapeHtml(t)}</button>`
        )
        .join("");

      const langBar =
        project.langBreakdown && project.langBreakdown.length > 0
          ? `<div class="lang-bar" title="Language breakdown">
               ${project.langBreakdown
                 .map((l) => `<div class="lang-bar-seg" style="width:${l.pct}%;background:${l.color};" title="${escapeHtml(l.name)} ${l.pct}%"></div>`)
                 .join("")}
             </div>`
          : "";

      const statusClass =
        project.status === "Live"
          ? "status-live"
          : project.status === "In Progress"
          ? "status-in-progress"
          : "status-open-source";

      const isSaved = bookmarks.has(project.id);
      const isCompared = compareIds.includes(project.id);

      const emojiHtml = ["🔥", "👏", "💡"]
        .map((emoji) => {
          const st = reactions[`${project.id}:${emoji}`] || { count: 0, active: false };
          return `<button type="button" class="react-btn${st.active ? " reacted" : ""}" data-react-id="${escapeHtml(project.id)}" data-emoji="${emoji}">${emoji} <span>${st.count}</span></button>`;
        })
        .join("");

      card.innerHTML = `
        <div style="position:relative;">
          <a href="project-detail.html?id=${escapeHtml(project.id)}" class="project-card-link" aria-label="View ${escapeHtml(project.title)} details">
            <div class="project-image" data-placeholder="${escapeHtml(project.imagePlaceholder)}" aria-hidden="true"></div>
            <div class="project-hover-overlay">
              <i data-lucide="external-link" class="overlay-icon"></i>
              <span class="overlay-text">View Case Study</span>
            </div>
          </a>
          <button type="button" class="project-quickview-trigger" data-quickview-id="${escapeHtml(project.id)}">
            <i data-lucide="eye"></i>
            <span>Quick View</span>
          </button>
        </div>
        <div class="project-content">
          <div class="project-meta-row">
            <div style="display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;">
              <span class="project-tag" style="margin-bottom:0;">${escapeHtml(project.category)}</span>
              ${project.status ? `<span class="project-status-badge ${statusClass}">${escapeHtml(project.status)}</span>` : ""}
              ${project.releaseTag ? `<span class="release-badge">${escapeHtml(project.releaseTag)}</span>` : ""}
            </div>
            ${project.stars !== undefined
              ? `<div class="project-gh-stats">
                   <span class="project-gh-stat"><i data-lucide="star"></i> ${project.stars}</span>
                   <span class="project-gh-stat"><i data-lucide="git-branch"></i> ${project.forks || 0}</span>
                 </div>`
              : ""}
          </div>
          <h3 class="project-title">${highlightText(project.title, currentSearch)}</h3>
          <p class="project-description">${highlightText(project.description, currentSearch)}</p>
          ${langBar}
          <div class="project-tech">${techChips}</div>

          <div class="card-micro-actions">
            <div class="emoji-reactions">${emojiHtml}</div>
            <div class="card-icon-actions">
              <button type="button" class="mini-icon-btn${isSaved ? " active" : ""}" data-bookmark-id="${escapeHtml(project.id)}" title="Save project" aria-label="Bookmark project">
                <i data-lucide="bookmark"></i>
              </button>
              <button type="button" class="mini-icon-btn${isCompared ? " active" : ""}" data-compare-id="${escapeHtml(project.id)}" title="Compare (select 2–3)" aria-label="Compare project">
                <i data-lucide="git-compare"></i>
              </button>
              ${project.github && project.github !== "#"
                ? `<button type="button" class="mini-icon-btn" data-clone-cmd="git clone ${escapeHtml(project.cloneUrl || project.github + '.git')}" title="Copy git clone" aria-label="Copy git clone command">
                     <i data-lucide="terminal"></i>
                   </button>`
                : ""}
            </div>
          </div>

          <div class="project-actions">
            ${project.github && project.github !== "#"
              ? `<a href="${escapeHtml(project.github)}" class="btn btn-outline" target="_blank" rel="noopener noreferrer">
                   <i data-lucide="github"></i><span>GitHub</span>
                 </a>`
              : `<a href="project-detail.html?id=${escapeHtml(project.id)}" class="btn btn-outline">
                   <i data-lucide="info"></i><span>Details</span>
                 </a>`
            }
            ${project.live && project.live !== "#"
              ? `<button type="button" class="btn btn-primary" data-preview-id="${escapeHtml(project.id)}">
                   <span>Preview</span><i data-lucide="monitor"></i>
                 </button>`
              : `<a href="project-detail.html?id=${escapeHtml(project.id)}" class="btn btn-primary">
                   <span>Case Study</span><i data-lucide="arrow-right"></i>
                 </a>`
            }
          </div>
        </div>
      `;

      // 3D tilt + spotlight glow (#98, #99)
      card.addEventListener("mousemove", (e) => {
        if (document.documentElement.getAttribute("data-reduce-motion") === "true") return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--spot-x", `${x}px`);
        card.style.setProperty("--spot-y", `${y}px`);
        const rx = ((y - rect.height / 2) / rect.height) * -5;
        const ry = ((x - rect.width / 2) / rect.width) * 5;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });

      card.querySelectorAll("[data-tech-filter]").forEach((chip) => {
        chip.addEventListener("click", () => {
          const tech = chip.getAttribute("data-tech-filter");
          const searchInput = document.getElementById("project-search");
          currentSearch = tech.toLowerCase();
          if (searchInput) searchInput.value = tech;
          renderProjects();
          if (window.PortfolioToast) window.PortfolioToast.show(`Filtered by ${tech}`, "info");
        });
      });

      card.querySelector("[data-quickview-id]")?.addEventListener("click", (e) => {
        e.preventDefault();
        openQuickView(project);
      });

      card.querySelector("[data-preview-id]")?.addEventListener("click", () => {
        openDevicePreview(project);
      });

      card.querySelector("[data-clone-cmd]")?.addEventListener("click", async (e) => {
        const cmd = e.currentTarget.getAttribute("data-clone-cmd");
        await navigator.clipboard.writeText(cmd).catch(() => {});
        if (window.PortfolioToast) window.PortfolioToast.show("Copied: " + cmd, "success");
      });

      card.querySelector("[data-bookmark-id]")?.addEventListener("click", (e) => {
        const listIds = getBookmarks();
        const idx = listIds.indexOf(project.id);
        if (idx >= 0) {
          listIds.splice(idx, 1);
          e.currentTarget.classList.remove("active");
          if (window.PortfolioToast) window.PortfolioToast.show("Removed from saved", "info");
        } else {
          listIds.push(project.id);
          e.currentTarget.classList.add("active");
          if (window.PortfolioToast) window.PortfolioToast.show("Project saved!", "success");
        }
        saveBookmarks(listIds);
        updateToolbarCounts();
      });

      card.querySelector("[data-compare-id]")?.addEventListener("click", (e) => {
        const idx = compareIds.indexOf(project.id);
        if (idx >= 0) {
          compareIds.splice(idx, 1);
          e.currentTarget.classList.remove("active");
        } else {
          if (compareIds.length >= 3) compareIds.shift();
          compareIds.push(project.id);
          renderProjects();
        }
        updateToolbarCounts();
      });

      card.querySelectorAll("[data-react-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const st = toggleReaction(project.id, btn.getAttribute("data-emoji"));
          btn.classList.toggle("reacted", st.active);
          btn.querySelector("span").textContent = String(st.count);
        });
      });

      projectsGrid.appendChild(card);
    });

    if (window.lucide) lucide.createIcons({ nodes: [projectsGrid] });
  }

  function resetAllFilters() {
    currentFilter = "all";
    currentSearch = "";
    featuredOnly = false;
    const searchInput = document.getElementById("project-search");
    if (searchInput) searchInput.value = "";
    filterBtns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-filter") === "all"));
    document.getElementById("toggle-featured-btn")?.classList.remove("active");
    renderProjects();
  }

  function initFilters() {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", function () {
        filterBtns.forEach((b) => b.classList.remove("active"));
        this.classList.add("active");
        currentFilter = this.getAttribute("data-filter");
        renderProjects();
      });
    });

    const searchInput = document.getElementById("project-search");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        currentSearch = this.value.toLowerCase().trim();
        renderProjects();
      });
    }
  }

  function matchesSearch(project) {
    if (!currentSearch) return true;
    const haystack =
      (project.title || "") +
      " " +
      (project.description || "") +
      " " +
      (project.tech || []).join(" ");
    return haystack.toLowerCase().includes(currentSearch);
  }

  function renderCertifications() {
    const grid = document.getElementById("certifications-grid");
    if (!grid) return;

    grid.innerHTML = "";
    certifications.forEach((cert, index) => {
      const card = document.createElement("article");
      card.className = "cert-card reveal active";
      card.style.animationDelay = `${index * 0.08}s`;
      card.style.cursor = "pointer";

      card.innerHTML = `
        <i data-lucide="award" class="cert-icon" aria-hidden="true"></i>
        <h3 class="cert-title">${escapeHtml(cert.title)}</h3>
        <p class="cert-org">${escapeHtml(cert.organization)}</p>
        <p class="cert-date">${escapeHtml(cert.date)}</p>
        <button type="button" class="cert-link" style="background:none;border:none;padding:0;cursor:pointer;">
          View Details <i data-lucide="arrow-up-right"></i>
        </button>
      `;

      card.addEventListener("click", () => {
        showCustomModal(
          cert.title,
          `<p style="color:var(--color-accent);font-weight:600;margin-bottom:0.5rem;">${escapeHtml(cert.organization)} &bull; ${escapeHtml(cert.date)}</p>
           <p style="color:var(--color-text-secondary);line-height:1.7;margin-bottom:1rem;">${escapeHtml(cert.summary)}</p>
           <div class="project-tech">
             ${(cert.skills || []).map((s) => `<span class="tech-chip">${escapeHtml(s)}</span>`).join("")}
           </div>`
        );
      });

      grid.appendChild(card);
    });

    if (window.lucide) lucide.createIcons({ nodes: [grid] });
  }

  function init() {
    if (projectsGrid && window.PortfolioGitHub && window.PortfolioGitHub.loading) {
      projectsGrid.innerHTML = `<div class="skeleton-card"></div><div class="skeleton-card"></div><div class="skeleton-card"></div>`;
    }

    if (window.PortfolioGitHub && !window.PortfolioGitHub.loading) {
      mergeGitHubRepos();
    } else {
      window.addEventListener(
        "portfolio:github-loaded",
        () => {
          mergeGitHubRepos();
          renderGitHubSummary();
          renderProjects();
        },
        { once: true }
      );
    }

    renderGitHubSummary();
    renderProjects("all");
    initFilters();
    renderCertifications();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
