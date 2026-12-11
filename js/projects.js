/* ==========================================================================
   Projects & Certifications data, rendering, filtering, quick-view & GitHub stats
   ========================================================================== */

(function () {
  const localProjects = [
    {
      id: "task-manager",
      title: "TaskFlow – Task Management App",
      category: "web",
      description:
        "A full-stack task management application with user authentication, project boards, and real-time status updates. Built with a REST API and a responsive frontend.",
      imagePlaceholder: "Task management dashboard preview",
      tech: ["Node.js", "Express", "MongoDB", "React"],
      github: "#",
      live: "#",
    },
    {
      id: "ecommerce",
      title: "StoreFront – E-Commerce Platform",
      category: "web",
      description:
        "An e-commerce storefront featuring product catalog, shopping cart, checkout flow, and admin dashboard for inventory management.",
      imagePlaceholder: "E-commerce storefront preview",
      tech: ["JavaScript", "HTML5", "CSS3", "Node.js"],
      github: "#",
      live: "#",
    },
    {
      id: "expense-tracker",
      title: "SpendWise – Personal Expense Tracker",
      category: "web",
      description:
        "A personal finance web app to track income and expenses, visualize spending by category, and set monthly budgets with charts.",
      imagePlaceholder: "Expense tracker dashboard preview",
      tech: ["Python", "Flask", "PostgreSQL", "JavaScript"],
      github: "#",
      live: "#",
    },
    {
      id: "library-api",
      title: "Libra – Digital Library REST API",
      category: "database",
      description:
        "A RESTful API for a digital library system with book catalog, member management, borrowing records, and JWT-based authentication.",
      imagePlaceholder: "REST API documentation preview",
      tech: ["Node.js", "Express", "MySQL", "JWT"],
      github: "#",
      live: "#",
    },
    {
      id: "portfolio-v1",
      title: "DevPortfolio – Personal Portfolio (v1)",
      category: "web",
      description:
        "A responsive personal portfolio website built with HTML5, CSS3, and vanilla JavaScript featuring dark/light theme and scroll animations.",
      imagePlaceholder: "Portfolio website preview",
      tech: ["HTML5", "CSS3", "JavaScript", "Lucide Icons"],
      github: "https://github.com/shashank216A/portfolio",
      live: "https://shashank216A.github.io/portfolio/",
    },
    {
      id: "weather-app",
      title: "Weatherly – Weather Forecast App",
      category: "web",
      description:
        "A weather application that fetches live data from a public API, displays current conditions and a 5-day forecast with location search.",
      imagePlaceholder: "Weather app interface preview",
      tech: ["JavaScript", "REST API", "HTML5", "CSS3"],
      github: "#",
      live: "#",
    },
  ];

  let projects = [...localProjects];

  window.PortfolioProjects = {
    local: localProjects,
  };

  function mergeGitHubRepos() {
    if (!window.PortfolioGitHub || window.PortfolioGitHub.repos.length === 0) {
      return;
    }

    const ghProjects = window.PortfolioGitHub.repos.map((repo) => ({
      id: repo.id,
      title: repo.title,
      category: repo.category,
      description: repo.description,
      imagePlaceholder: repo.imagePlaceholder,
      tech: repo.tech,
      github: repo.github,
      live: repo.live,
      stars: repo.stars,
      forks: repo.forks,
      updatedAt: repo.updatedAt,
    }));

    const ghUrls = new Set(ghProjects.map((p) => (p.github || "").toLowerCase()));
    const remainingLocal = localProjects.filter(
      (p) => !ghUrls.has((p.github || "").toLowerCase())
    );
    projects = [...ghProjects, ...remainingLocal];
  }

  function renderGitHubSummary() {
    const summaryEl = document.getElementById("github-summary-card");
    if (!summaryEl) return;

    const gh = window.PortfolioGitHub;
    const profile = gh && gh.profile;
    const langs = (gh && gh.topLanguages && gh.topLanguages.length > 0)
      ? gh.topLanguages.join(", ")
      : "JavaScript, HTML, CSS";

    const reposCount = profile ? profile.publicRepos : (gh && gh.repos ? gh.repos.length : "—");
    const followersCount = profile ? profile.followers : "—";

    summaryEl.innerHTML = `
      <div class="github-summary-profile">
        <div class="github-summary-icon">
          <i data-lucide="github"></i>
        </div>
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
  }

  const certifications = [
    {
      title: "Responsive Web Design",
      organization: "freeCodeCamp",
      date: "2024",
      link: "#",
    },
    {
      title: "JavaScript Algorithms and Data Structures",
      organization: "freeCodeCamp",
      date: "2024",
      link: "#",
    },
    {
      title: "Introduction to Node.js",
      organization: "LinkedIn Learning",
      date: "2025",
      link: "#",
    },
    {
      title: "SQL for Data Science",
      organization: "Coursera",
      date: "2025",
      link: "#",
    },
  ];

  const projectsGrid = document.getElementById("projects-grid");
  const emptyState = document.getElementById("projects-empty");
  const filterBtns = document.querySelectorAll(".filter-btn");

  let currentFilter = "all";
  let currentSearch = "";

  // ---------- Quick-View Modal ----------
  let quickViewBackdrop = null;
  function openQuickView(project) {
    if (!project) return;
    if (!quickViewBackdrop) {
      quickViewBackdrop = document.createElement("div");
      quickViewBackdrop.className = "portfolio-modal-backdrop";
      quickViewBackdrop.id = "project-quickview-modal";
      quickViewBackdrop.setAttribute("role", "dialog");
      quickViewBackdrop.setAttribute("aria-modal", "true");
      quickViewBackdrop.innerHTML = `<div class="portfolio-modal" id="quickview-modal-body"></div>`;
      document.body.appendChild(quickViewBackdrop);

      quickViewBackdrop.addEventListener("click", (e) => {
        if (e.target === quickViewBackdrop || e.target.closest("[data-close-quickview]")) {
          quickViewBackdrop.classList.remove("open");
        }
      });
    }

    const body = quickViewBackdrop.querySelector("#quickview-modal-body");
    const techChips = (project.tech || [])
      .map((t) => `<span class="tech-chip">${escapeHtml(t)}</span>`)
      .join("");

    const ghStats =
      project.stars !== undefined
        ? `<div class="project-detail-meta" style="margin-bottom:var(--space-4);">
             <span class="detail-meta-item"><i data-lucide="star"></i> ${project.stars} stars</span>
             <span class="detail-meta-item"><i data-lucide="git-branch"></i> ${project.forks || 0} forks</span>
           </div>`
        : "";

    body.innerHTML = `
      <div class="modal-header">
        <div>
          <span class="project-tag" style="margin-bottom:0.4rem;">${escapeHtml(project.category)}</span>
          <h2 class="modal-title">${escapeHtml(project.title)}</h2>
        </div>
        <button type="button" class="modal-close-btn" data-close-quickview aria-label="Close quick view">
          <i data-lucide="x"></i>
        </button>
      </div>
      ${ghStats}
      <p style="color:var(--color-text-secondary);line-height:1.75;margin-bottom:var(--space-5);">${escapeHtml(project.description)}</p>
      <div class="project-tech" style="margin-bottom:var(--space-6);">${techChips}</div>
      <div class="project-detail-actions">
        ${project.github && project.github !== "#"
          ? `<a href="${escapeHtml(project.github)}" class="btn btn-outline" target="_blank" rel="noopener noreferrer"><i data-lucide="github"></i><span>GitHub</span></a>`
          : ""
        }
        ${project.live && project.live !== "#"
          ? `<a href="${escapeHtml(project.live)}" class="btn btn-primary" target="_blank" rel="noopener noreferrer"><span>Live Demo</span><i data-lucide="external-link"></i></a>`
          : ""
        }
        <a href="project-detail.html?id=${escapeHtml(project.id)}" class="btn btn-outline">
          <span>Full Detail Page</span>
          <i data-lucide="arrow-right"></i>
        </a>
      </div>
    `;

    quickViewBackdrop.classList.add("open");
    if (window.lucide) lucide.createIcons({ nodes: [body] });
  }

  function renderProjects(filter = "all") {
    if (!projectsGrid) return;

    const categoryFiltered =
      filter === "all"
        ? projects
        : projects.filter((p) => p.category === filter);

    const filtered = categoryFiltered.filter((p) => matchesSearch(p));

    projectsGrid.innerHTML = "";

    if (filtered.length === 0) {
      projectsGrid.style.display = "none";
      if (emptyState) emptyState.style.display = "block";
      return;
    }

    projectsGrid.style.display = "grid";
    if (emptyState) emptyState.style.display = "none";

    filtered.forEach((project, index) => {
      const card = document.createElement("article");
      card.className = "project-card reveal active";
      card.style.animationDelay = `${index * 0.06}s`;
      card.setAttribute("role", "article");
      card.setAttribute("aria-label", project.title);

      const techChips = (project.tech || [])
        .map(
          (t) =>
            `<button type="button" class="tech-chip" data-tech-filter="${escapeHtml(t)}" title="Filter by ${escapeHtml(t)}">${escapeHtml(t)}</button>`
        )
        .join("");

      const ghBadges =
        project.stars !== undefined
          ? `<div class="project-gh-stats">
               <span class="project-gh-stat"><i data-lucide="star"></i> ${project.stars}</span>
               <span class="project-gh-stat"><i data-lucide="git-branch"></i> ${project.forks || 0}</span>
             </div>`
          : "";

      card.innerHTML = `
        <div style="position:relative;">
          <a href="project-detail.html?id=${escapeHtml(project.id)}" class="project-card-link" aria-label="View ${escapeHtml(project.title)} details">
            <div class="project-image" data-placeholder="${escapeHtml(project.imagePlaceholder)}" aria-hidden="true"></div>
            <div class="project-hover-overlay">
              <i data-lucide="external-link" class="overlay-icon"></i>
              <span class="overlay-text">View Details</span>
            </div>
          </a>
          <button type="button" class="project-quickview-trigger" data-quickview-id="${escapeHtml(project.id)}">
            <i data-lucide="eye"></i>
            <span>Quick View</span>
          </button>
          ${project.docs ? `
            <a href="${escapeHtml(project.docs)}" class="docs-download-btn" target="_blank" rel="noopener noreferrer" aria-label="Download documentation for ${escapeHtml(project.title)}">
              <i data-lucide="file-text"></i>
              <span>Docs</span>
            </a>
          ` : ""}
        </div>
        <div class="project-content">
          <div class="project-meta-row">
            <span class="project-tag" style="margin-bottom:0;">${escapeHtml(project.category)}</span>
            ${ghBadges}
          </div>
          <h3 class="project-title">${escapeHtml(project.title)}</h3>
          <p class="project-description">${escapeHtml(project.description)}</p>
          <div class="project-tech">${techChips}</div>
          <div class="project-actions">
            ${project.github && project.github !== "#"
              ? `<a href="${escapeHtml(project.github)}" class="btn btn-outline" target="_blank" rel="noopener noreferrer" aria-label="View ${escapeHtml(project.title)} on GitHub">
                   <i data-lucide="github"></i>
                   <span>GitHub</span>
                 </a>`
              : `<a href="project-detail.html?id=${escapeHtml(project.id)}" class="btn btn-outline" aria-label="View ${escapeHtml(project.title)} details">
                   <i data-lucide="info"></i>
                   <span>Details</span>
                 </a>`
            }
            ${project.live && project.live !== "#"
              ? `<a href="${escapeHtml(project.live)}" class="btn btn-primary" target="_blank" rel="noopener noreferrer" aria-label="Live demo of ${escapeHtml(project.title)}">
                   <span>Live Demo</span>
                   <i data-lucide="external-link"></i>
                 </a>`
              : `<a href="project-detail.html?id=${escapeHtml(project.id)}" class="btn btn-primary" aria-label="Explore ${escapeHtml(project.title)}">
                   <span>View Project</span>
                   <i data-lucide="arrow-right"></i>
                 </a>`
            }
          </div>
        </div>
      `;

      // Bind tech chip click-to-filter
      card.querySelectorAll("[data-tech-filter]").forEach((chip) => {
        chip.addEventListener("click", () => {
          const tech = chip.getAttribute("data-tech-filter");
          const searchInput = document.getElementById("project-search");
          currentSearch = tech.toLowerCase();
          if (searchInput) searchInput.value = tech;
          renderProjects(currentFilter);
          if (window.PortfolioToast) {
            window.PortfolioToast.show(`Filtered projects by ${tech}`, "info");
          }
        });
      });

      // Bind Quick View button
      const qvBtn = card.querySelector("[data-quickview-id]");
      if (qvBtn) {
        qvBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          openQuickView(project);
        });
      }

      projectsGrid.appendChild(card);
    });

    if (window.lucide) {
      lucide.createIcons({ nodes: [projectsGrid] });
    }
  }

  function initFilters() {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", function () {
        filterBtns.forEach((b) => b.classList.remove("active"));
        this.classList.add("active");

        currentFilter = this.getAttribute("data-filter");
        renderProjects(currentFilter);
      });

      btn.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.click();
        }
      });
    });

    const searchInput = document.getElementById("project-search");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        currentSearch = this.value.toLowerCase().trim();
        renderProjects(currentFilter);
      });

      searchInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
        }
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
      card.className = "cert-card reveal";
      card.style.animationDelay = `${index * 0.08}s`;

      card.innerHTML = `
        <i data-lucide="award" class="cert-icon" aria-hidden="true"></i>
        <h3 class="cert-title">${escapeHtml(cert.title)}</h3>
        <p class="cert-org">${escapeHtml(cert.organization)}</p>
        <p class="cert-date">${escapeHtml(cert.date)}</p>
        ${cert.link && cert.link !== "#"
          ? `<a href="${escapeHtml(cert.link)}" class="cert-link" target="_blank" rel="noopener noreferrer" aria-label="View credential for ${escapeHtml(cert.title)}">
               View credential
               <i data-lucide="external-link"></i>
             </a>`
          : ""
        }
      `;

      grid.appendChild(card);
    });

    if (window.lucide) {
      lucide.createIcons({ nodes: [grid] });
    }
  }

  function escapeHtml(text) {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  async function init() {
    if (window.PortfolioGitHub && !window.PortfolioGitHub.loading) {
      mergeGitHubRepos();
    } else {
      window.addEventListener(
        "portfolio:github-loaded",
        () => {
          mergeGitHubRepos();
          renderGitHubSummary();
          renderProjects(currentFilter);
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
