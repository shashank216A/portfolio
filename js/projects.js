/* ==========================================================================
   Projects & Certifications data, rendering, and filtering
   Edit the data below to personalize your portfolio.
   ========================================================================== */

(function () {
  // ---------- Project data ----------
  // Local fallback projects (used if GitHub API is not configured)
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
      github: "#",
      live: "#",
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

  // Merged projects: starts with local, replaced by GitHub repos when available
  let projects = [...localProjects];

  // ---------- Expose local projects globally ----------
  window.PortfolioProjects = {
    local: localProjects,
  };

  // ---------- Merge GitHub repos into projects ----------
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

  // ---------- Certification data ----------
  // Replace with your real certifications.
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

  // ---------- Render projects ----------
  const projectsGrid = document.getElementById("projects-grid");
  const emptyState = document.getElementById("projects-empty");
  const filterBtns = document.querySelectorAll(".filter-btn");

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
      card.className = "project-card reveal";
      card.style.animationDelay = `${index * 0.08}s`;
      card.setAttribute("role", "article");
      card.setAttribute("aria-label", project.title);

      const techChips = project.tech
        .map((t) => `<span class="tech-chip">${escapeHtml(t)}</span>`)
        .join("");

      card.innerHTML = `
        <a href="project-detail.html?id=${escapeHtml(project.id)}" class="project-card-link" aria-label="View ${escapeHtml(project.title)} details">
          <div class="project-image" data-placeholder="${escapeHtml(project.imagePlaceholder)}" aria-hidden="true"></div>
          <div class="project-hover-overlay">
            <i data-lucide="external-link" class="overlay-icon"></i>
            <span class="overlay-text">View Details</span>
          </div>
        </a>
        ${project.docs ? `
          <a href="${escapeHtml(project.docs)}" class="docs-download-btn" target="_blank" rel="noopener noreferrer" aria-label="Download documentation for ${escapeHtml(project.title)}">
            <i data-lucide="file-text"></i>
            <span>Docs</span>
          </a>
        ` : ""}
        <div class="project-content">
          <span class="project-tag">${escapeHtml(project.category)}</span>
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

      projectsGrid.appendChild(card);
    });

    // Re-initialize Lucide icons for newly added elements
    if (window.lucide) {
      lucide.createIcons();
    }
  }

  // ---------- Filtering & Search ----------
  let currentFilter = "all";
  let currentSearch = "";

  function initFilters() {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", function () {
        // Update active state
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

    // Project search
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
      (project.title || "") + " " + (project.description || "") + " " + (project.tech || []).join(" ");
    return haystack.toLowerCase().includes(currentSearch);
  }

  // ---------- Render certifications ----------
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
      lucide.createIcons();
    }
  }

  // ---------- Helpers ----------
  function escapeHtml(text) {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  // ---------- Init ----------
  async function init() {
    if (window.PortfolioGitHub && !window.PortfolioGitHub.loading) {
      mergeGitHubRepos();
    } else {
      window.addEventListener(
        "portfolio:github-loaded",
        () => {
          mergeGitHubRepos();
          renderProjects(currentFilter);
        },
        { once: true }
      );
    }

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
