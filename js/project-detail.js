/* ==========================================================================
   Project Detail Page Loader
   Case-study tabs, architecture diagram, live GitHub README, changelog,
   before/after slider, device frame preview, and related projects.
   ========================================================================== */

(function () {
  const contentEl = document.getElementById("project-detail-content");
  if (!contentEl) return;

  const urlParams = new URLSearchParams(window.location.search);
  const projectId = urlParams.get("id");

  const caseStudies = {
    "weather-forecast": {
      metrics: ["Live API Sync", "5-Day Forecast", "C° / F° Toggle", "Offline Cache"],
      overviewExtra: "Integrates browser Geolocation and city search geocoding with graceful offline localStorage caching so users always see accurate weather conditions without exposed keys.",
      arch: [
        { title: "UI & Unit State", sub: "HTML5 / CSS3 / JS" },
        { title: "Geocoding & API", sub: "Open-Meteo REST" },
        { title: "Local Resilience", sub: "City History Cache" },
      ],
      challenges: [
        "<strong>Network & Invalid City Handling:</strong> Added graceful inline validation and cached weather fallback if connectivity drops.",
        "<strong>Responsive Layout Parity:</strong> Formatted current conditions and 5-day cards cleanly across desktop and narrow mobile screens.",
      ],
      changelog: [
        "<strong>v1.0:</strong> Core city weather search and temperature display.",
        "<strong>v1.1:</strong> Added geolocation lookup, C°/F° switcher, recent searches, and interactive web demo.",
      ],
      lesson: "Separation of async API fetching from DOM state updates keeps UI transitions instantaneous even on slower connections.",
    },
    "online-ticket-booking": {
      metrics: ["C++ Linked List", "O(1) Booking Insert", "fstream File Persistence", "Duplicate PNR Guard"],
      overviewExtra: "Models each passenger reservation as a dynamically allocated C++ Linked List node linked sequentially and serialized to disk using std::fstream.",
      arch: [
        { title: "Menu CLI / Flow", sub: "Book • Cancel • List" },
        { title: "Singly Linked List", sub: "Dynamic Node Ptr" },
        { title: "File Storage", sub: "std::fstream Records" },
      ],
      challenges: [
        "<strong>Memory Cleanup on Cancellation:</strong> Properly relinks head/prev pointers and frees cancelled node memory without dangling pointers.",
        "<strong>Data Durability Across Runs:</strong> Reloads saved bookings from file on startup and prevents duplicate seat allocations.",
      ],
      changelog: [
        "<strong>v1.0:</strong> Linked list passenger booking and search implementation.",
        "<strong>v1.1:</strong> Added seat cancellation, file persistence, and browser visual simulator demo.",
      ],
      lesson: "Pairing pointer-based data structures with clean file serialization avoids rigid array limits while preserving every booking record.",
    },
    "marine-debris-ai": {
      metrics: ["CNN Architecture", "TensorFlow / Keras", "OpenCV Pipeline", "Team Project"],
      overviewExtra: "Preprocesses ocean imagery with OpenCV resizing and normalization before classifying floating plastic, fishing nets, cans, and clear water via convolutional layers.",
      arch: [
        { title: "OpenCV Input", sub: "Resize & Normalize" },
        { title: "CNN Feature Stack", sub: "Conv2D + MaxPool" },
        { title: "Classification Output", sub: "Dense Softmax" },
      ],
      challenges: [
        "<strong>Noisy Water Lighting & Reflections:</strong> Standardized image dimensions and contrast preprocessing with OpenCV before feeding Keras layers.",
        "<strong>Multi-Class Separation:</strong> Evaluated training vs validation accuracy curves across epochs to reduce overfitting.",
      ],
      changelog: [
        "<strong>v1.0:</strong> Dataset preparation, OpenCV preprocessing pipeline, and baseline CNN.",
        "<strong>v1.1:</strong> Added interactive sample explorer & OpenCV edge visualizer web showcase.",
      ],
      lesson: "Clean image normalization and balanced training samples matter as much as network depth for reliable classification.",
    },
    "phishing-detection-ai": {
      metrics: ["scikit-learn Model", "TF-IDF Features", "Automated Alerts", "High-Recall Security"],
      overviewExtra: "Inspects suspicious email text triggers, obfuscated URLs, and domain patterns using Python and scikit-learn to trigger automated alert notifications.",
      arch: [
        { title: "Email Text Parser", sub: "Subject + Body + URL" },
        { title: "ML Classification", sub: "TF-IDF + scikit-learn" },
        { title: "Alert Delivery", sub: "Automated Email Hook" },
      ],
      challenges: [
        "<strong>Balancing False Negatives in Security:</strong> Tuned high-recall classification so urgent/credential phishing attempts are flagged reliably.",
        "<strong>Credential Hygiene:</strong> Kept SMTP alert configuration abstracted outside tracked source files.",
      ],
      changelog: [
        "<strong>v1.0:</strong> Trained TF-IDF + scikit-learn phishing email classifier.",
        "<strong>v1.1:</strong> Added automated email alert workflow and live browser email analyzer demo.",
      ],
      lesson: "Combining lexical URL signals with probabilistic text features gives interpretable, fast phishing warnings.",
    },
    "portfolio-v1": {
      metrics: ["Static Multi-Page", "PWA + Offline QR", "GitHub API Sync", "Chatbot Built-In"],
      overviewExtra: "Handcrafted modular vanilla JS architecture showcasing Shashank Bisht's projects, BCA academics, interactive mini-demos, command palette, and built-in portfolio assistant.",
      arch: [
        { title: "Responsive UI", sub: "HTML5 / CSS3 / WCAG" },
        { title: "Modular JS Suite", sub: "Cmd+K • Chatbot • Tools" },
        { title: "Static Hosting", sub: "GitHub Pages + SW" },
      ],
      challenges: [
        "<strong>Zero-Backend Email & GitHub Caching:</strong> Added 12s AbortController timeout with Gmail/mailto fallback and sessionStorage GitHub API caching.",
        "<strong>Cross-Device Visual Polish:</strong> Audited contrast, autofill, mobile drawer ergonomics, and clean print-ready PDF resume output.",
      ],
      changelog: [
        "<strong>v1.0:</strong> Initial dark/light portfolio launch.",
        "<strong>v2.0:</strong> Real resume personalization, chatbot assistant, and 4 interactive live demos.",
      ],
      lesson: "Careful separation of concern in vanilla JS scales smoothly without bundler overhead when modules share clean events.",
    },
  };

  function getAllProjects() {
    const gh = (window.PortfolioGitHub && window.PortfolioGitHub.repos) || [];
    const local = (window.PortfolioProjects && window.PortfolioProjects.local) || [];
    const seen = new Set(gh.map((p) => (p.github || "").toLowerCase()));
    return [...gh, ...local.filter((p) => !seen.has((p.github || "").toLowerCase()))];
  }

  if (!projectId) {
    const list = getAllProjects();
    contentEl.innerHTML = `
      <div class="project-detail-card reveal active">
        <h1 class="project-detail-title">Select a Project Case Study</h1>
        <p style="color:var(--color-text-secondary);margin-bottom:var(--space-6);">Choose any project below to explore its architecture, challenges, and live interactive demo.</p>
        <div class="cards-grid-3">
          ${list
            .map(
              (p) => `
            <a href="project-detail.html?id=${encodeURIComponent(p.id)}" class="feature-card" style="display:block;">
              <span class="project-tag">${p.category}</span>
              <h3 style="margin:0.4rem 0;">${p.title}</h3>
              <p style="font-size:0.86rem;color:var(--color-text-secondary);">${p.description}</p>
            </a>
          `
            )
            .join("")}
        </div>
      </div>
    `;
    return;
  }

  function findProject() {
    const all = getAllProjects();
    return all.find((p) => p.id === projectId || p.id === "gh-" + projectId) || null;
  }

  function escapeHtml(text) {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = String(text);
    return div.innerHTML;
  }

  function estimateReadTime(text) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 120));
  }

  function renderSimpleMarkdown(md) {
    const lines = String(md || "").split(/\r?\n/).slice(0, 80);
    return lines
      .map((line) => {
        const clean = escapeHtml(line);
        if (clean.startsWith("### ")) return `<h4 style="margin:0.8rem 0 0.3rem;">${clean.slice(4)}</h4>`;
        if (clean.startsWith("## ")) return `<h3 style="margin:1rem 0 0.4rem;">${clean.slice(3)}</h3>`;
        if (clean.startsWith("# ")) return `<h2 style="margin:1rem 0 0.5rem;">${clean.slice(2)}</h2>`;
        if (clean.startsWith("- ") || clean.startsWith("* ")) return `<li>${clean.slice(2)}</li>`;
        if (!clean.trim()) return "<br/>";
        return `<p style="margin-bottom:0.45rem;">${clean}</p>`;
      })
      .join("");
  }

  function renderRelatedProjects(current) {
    const all = getAllProjects().filter((p) => p.id !== current.id);
    const currentTech = new Set((current.tech || []).map((t) => t.toLowerCase()));
    const scored = all
      .map((p) => ({
        project: p,
        score: (p.tech || []).filter((t) => currentTech.has(t.toLowerCase())).length,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((s) => s.project);

    if (scored.length === 0) return "";

    return `
      <div style="margin-top: var(--space-12);">
        <h3 style="margin-bottom: var(--space-5); font-size: 1.35rem;">Related Projects</h3>
        <div class="cards-grid-3">
          ${scored
            .map(
              (p) => `
            <a href="project-detail.html?id=${escapeHtml(p.id)}" class="feature-card" style="display:block;">
              <span class="project-tag">${escapeHtml(p.category)}</span>
              <h4 style="margin:0.4rem 0;color:var(--color-text);">${escapeHtml(p.title)}</h4>
              <p style="font-size:0.86rem;color:var(--color-text-secondary);">${escapeHtml(p.description)}</p>
            </a>
          `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  async function renderProject(project) {
    if (!project) {
      contentEl.innerHTML = `
        <div class="project-detail-error reveal active">
          <h2 style="color: var(--color-error);">Project not found</h2>
          <p style="color: var(--color-text-secondary); margin: 0.75rem 0 1.5rem;">The project you're looking for doesn't exist.</p>
          <a href="projects.html" class="btn btn-primary">Go to Projects</a>
        </div>
      `;
      return;
    }

    const techChips = (project.tech || [])
      .map((t) => `<span class="tech-chip">${escapeHtml(t)}</span>`)
      .join("");

    const updatedAt = project.updatedAt
      ? new Date(project.updatedAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : null;

    const readMin = estimateReadTime(project.description + " " + (project.tech || []).join(" "));
    const cs = caseStudies[project.id] || null;
    const archLayers = (cs && cs.arch) || [
      { title: "Client / UI", sub: (project.tech && project.tech[0]) || "HTML / JS" },
      { title: "Logic / Processing", sub: (project.tech && project.tech[1]) || "Core Module" },
      { title: "Data / Output", sub: (project.tech && project.tech[2]) || "Storage / API" },
    ];
    const isExternalLive = project.live && /^https?:\/\//i.test(project.live);

    contentEl.innerHTML = `
      <article class="project-detail-card reveal active">
        <div class="project-detail-header">
          <div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;margin-bottom:var(--space-4);">
            <div class="project-detail-badge" style="margin-bottom:0;">
              <i data-lucide="code-2"></i>
              <span>${escapeHtml(project.category)}</span>
            </div>
            ${project.status ? `<span class="project-status-badge status-live">${escapeHtml(project.status)}</span>` : ""}
            ${project.releaseTag ? `<span class="release-badge">${escapeHtml(project.releaseTag)}</span>` : ""}
            <span class="browse-time-badge" style="margin-top:0;"><i data-lucide="clock"></i> ${readMin} min read</span>
          </div>

          <h1 class="project-detail-title">${escapeHtml(project.title)}</h1>

          <div class="project-detail-meta">
            ${project.stars !== undefined ? `<span class="detail-meta-item"><i data-lucide="star"></i> ${project.stars} stars</span>` : ""}
            ${project.forks !== undefined ? `<span class="detail-meta-item"><i data-lucide="git-branch"></i> ${project.forks} forks</span>` : ""}
            ${updatedAt ? `<span class="detail-meta-item"><i data-lucide="calendar"></i> Updated ${updatedAt}</span>` : ""}
          </div>

          ${cs && cs.metrics ? `<div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:var(--space-4);">${cs.metrics.map((m) => `<span class="gh-stat-pill" style="font-size:0.78rem;">${escapeHtml(m)}</span>`).join("")}</div>` : ""}
          <div class="project-detail-tech">${techChips}</div>
        </div>

        <!-- Case Study Tabs (#21) -->
        <div class="detail-tabs" role="tablist">
          <button type="button" class="skills-filter-btn active" data-tab="overview">Overview</button>
          <button type="button" class="skills-filter-btn" data-tab="architecture">Architecture</button>
          <button type="button" class="skills-filter-btn" data-tab="challenges">Challenges &amp; Solutions</button>
          <button type="button" class="skills-filter-btn" data-tab="gallery">UI Preview &amp; Slider</button>
          <button type="button" class="skills-filter-btn" data-tab="changelog">Changelog</button>
          ${project.fullName ? `<button type="button" class="skills-filter-btn" data-tab="readme">GitHub README</button>` : ""}
        </div>

        <div class="detail-tab-panel active" data-panel="overview">
          <p class="project-detail-description">${escapeHtml(project.description)}</p>
          <p style="color:var(--color-text-secondary);font-size:0.95rem;">
            ${escapeHtml((cs && cs.overviewExtra) || "Designed with clean separation of concerns, responsive layouts, accessible semantics, and maintainable modular structure.")}
          </p>
          ${cs && cs.lesson ? `<div style="margin-top:var(--space-4);padding:var(--space-4);border-radius:var(--radius-md);background:var(--color-bg);border-left:3px solid var(--color-accent);font-size:0.88rem;color:var(--color-text-secondary);"><strong>Key Lesson Learned:</strong> ${escapeHtml(cs.lesson)}</div>` : ""}
        </div>

        <div class="detail-tab-panel" data-panel="architecture">
          <h3 style="margin-bottom:var(--space-3);">System Architecture Flow</h3>
          <div style="padding:var(--space-5);background:var(--color-bg);border:var(--border-width) solid var(--color-border);border-radius:var(--radius-lg);overflow-x:auto;">
            <svg viewBox="0 0 640 120" width="100%" height="120" aria-label="Architecture diagram">
              <rect x="10" y="25" width="160" height="65" rx="12" fill="rgba(99,102,241,0.14)" stroke="#6366f1"/>
              <text x="90" y="53" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">${escapeHtml(archLayers[0].title)}</text>
              <text x="90" y="73" text-anchor="middle" fill="#a6a6ad" font-size="11">${escapeHtml(archLayers[0].sub)}</text>
              <line x1="170" y1="57" x2="235" y2="57" stroke="#6366f1" stroke-width="2"/>
              <rect x="235" y="25" width="170" height="65" rx="12" fill="rgba(99,102,241,0.14)" stroke="#6366f1"/>
              <text x="320" y="53" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">${escapeHtml(archLayers[1].title)}</text>
              <text x="320" y="73" text-anchor="middle" fill="#a6a6ad" font-size="11">${escapeHtml(archLayers[1].sub)}</text>
              <line x1="405" y1="57" x2="470" y2="57" stroke="#6366f1" stroke-width="2"/>
              <rect x="470" y="25" width="160" height="65" rx="12" fill="rgba(99,102,241,0.14)" stroke="#6366f1"/>
              <text x="550" y="53" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">${escapeHtml(archLayers[2].title)}</text>
              <text x="550" y="73" text-anchor="middle" fill="#a6a6ad" font-size="11">${escapeHtml(archLayers[2].sub)}</text>
            </svg>
          </div>
        </div>

        <div class="detail-tab-panel" data-panel="challenges">
          <ul style="padding-left:1.25rem;list-style:disc;color:var(--color-text-secondary);line-height:1.8;">
            ${(cs && cs.challenges ? cs.challenges.map((c) => `<li>${c}</li>`).join("") : `<li><strong>State &amp; Responsiveness:</strong> Built fluid layouts across desktop, tablet, and mobile breakpoints with fallback states.</li><li><strong>Error Handling &amp; UX:</strong> Added graceful fallbacks, validation, and clear feedback.</li>`)}
          </ul>
        </div>

        <div class="detail-tab-panel" data-panel="gallery">
          <p style="font-size:0.88rem;color:var(--color-text-secondary);margin-bottom:var(--space-3);">Drag the slider to compare Initial Prototype (v1) vs Current Build (v2):</p>
          <div class="before-after-box">
            <div class="ba-layer ba-before">
              <strong>v1 Initial Build</strong>
              <span>Core algorithm &amp; structural layout</span>
            </div>
            <div class="ba-layer ba-after" id="ba-after-layer">
              <strong>v2 Interactive Release</strong>
              <span>Live demo explorer, error handling &amp; polished UI</span>
            </div>
          </div>
          <input type="range" min="0" max="100" value="50" class="ba-range" id="ba-slider" aria-label="Before and after comparison slider" />
        </div>

        <div class="detail-tab-panel" data-panel="changelog">
          <ul style="padding-left:1.25rem;list-style:disc;color:var(--color-text-secondary);line-height:1.8;">
            ${(cs && cs.changelog ? cs.changelog.map((c) => `<li>${c}</li>`).join("") : `<li><strong>v1.0:</strong> Initial architecture, core views, and responsive layout.</li><li><strong>v1.1:</strong> Accessibility polish and interactive filters.</li>`)}
          </ul>
        </div>

        ${project.fullName ? `<div class="detail-tab-panel" data-panel="readme"><div id="gh-readme-box" style="color:var(--color-text-secondary);font-size:0.9rem;">Loading README from GitHub...</div></div>` : ""}

        <div class="project-detail-actions" style="margin-top:var(--space-8);">
          ${project.github && project.github !== "#"
            ? `<a href="${escapeHtml(project.github)}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">
                 <i data-lucide="github"></i> View on GitHub
               </a>`
            : ""
          }
          ${project.live && project.live !== "#"
            ? `<a href="${escapeHtml(project.live)}" class="btn ${project.github && project.github !== "#" ? "btn-outline" : "btn-primary"}" ${isExternalLive ? 'target="_blank" rel="noopener noreferrer"' : ""}>
                 <i data-lucide="external-link"></i> Open Interactive Demo
               </a>`
            : ""
          }
          ${project.cloneUrl || (project.github && project.github !== "#")
            ? `<button type="button" class="btn btn-outline" id="detail-clone-btn" data-clone="git clone ${escapeHtml(project.cloneUrl || project.github + '.git')}">
                 <i data-lucide="terminal"></i> Copy git clone
               </button>`
            : ""
          }
          <a href="projects.html" class="btn btn-outline">&larr; Back to Projects</a>
        </div>
      </article>
      ${renderRelatedProjects(project)}
    `;

    // Wire tabs
    const tabs = contentEl.querySelectorAll("[data-tab]");
    const panels = contentEl.querySelectorAll("[data-panel]");
    let readmeLoaded = false;

    tabs.forEach((tab) => {
      tab.addEventListener("click", async () => {
        const key = tab.getAttribute("data-tab");
        tabs.forEach((t) => t.classList.remove("active"));
        panels.forEach((p) => p.classList.remove("active"));
        tab.classList.add("active");
        const target = contentEl.querySelector(`[data-panel="${key}"]`);
        if (target) target.classList.add("active");

        if (key === "readme" && !readmeLoaded && project.fullName && window.PortfolioGitHub) {
          readmeLoaded = true;
          const md = await window.PortfolioGitHub.fetchRepoReadme(project.fullName);
          const box = document.getElementById("gh-readme-box");
          if (box) {
            box.innerHTML = md
              ? renderSimpleMarkdown(md)
              : "<p>No README.md found in this repository.</p>";
          }
        }
      });
    });

    // Wire Before/After slider
    const slider = document.getElementById("ba-slider");
    const afterLayer = document.getElementById("ba-after-layer");
    if (slider && afterLayer) {
      slider.addEventListener("input", () => {
        const rightInset = 100 - parseInt(slider.value, 10);
        afterLayer.style.clipPath = `inset(0 ${rightInset}% 0 0)`;
      });
    }

    // Wire git clone copy
    const cloneBtn = document.getElementById("detail-clone-btn");
    if (cloneBtn) {
      cloneBtn.addEventListener("click", async () => {
        const cmd = cloneBtn.getAttribute("data-clone");
        try {
          await navigator.clipboard.writeText(cmd);
          if (window.PortfolioToast) window.PortfolioToast.show("Copied: " + cmd, "success");
        } catch {
          // ignore
        }
      });
    }

    if (window.lucide) lucide.createIcons({ nodes: [contentEl] });
  }

  function tryRender() {
    const project = findProject();
    if (project) {
      renderProject(project);
    } else if (window.PortfolioGitHub && window.PortfolioGitHub.loading) {
      setTimeout(tryRender, 100);
    } else {
      renderProject(null);
    }
  }

  tryRender();
})();
