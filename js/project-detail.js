/* ==========================================================================
   Project Detail Page Loader
   Reads project ID from URL (?id=...) and renders the project detail page
   using data from projects.js or GitHub API.
   ========================================================================== */

(function () {
  const contentEl = document.getElementById("project-detail-content");
  if (!contentEl) return;

  // Get project ID from URL query parameter
  const urlParams = new URLSearchParams(window.location.search);
  const projectId = urlParams.get("id");

  if (!projectId) {
    contentEl.innerHTML = `
      <div class="project-detail-error reveal" style="text-align:center; padding: var(--space-16);">
        <h2 style="color: var(--color-error);">Project not found</h2>
        <p style="color: var(--color-text-secondary);">No project ID specified.</p>
        <a href="projects.html" class="btn btn-primary magnetic-btn">Go to Projects</a>
      </div>
    `;
    return;
  }

  function findProject() {
    // Try GitHub repos first
    if (window.PortfolioGitHub && window.PortfolioGitHub.repos) {
      const found = window.PortfolioGitHub.repos.find((p) => p.id === projectId || p.id === "gh-" + projectId);
      if (found) return found;
    }

    // Fallback: check local projects via a global reference
    if (window.PortfolioProjects && window.PortfolioProjects.local) {
      return window.PortfolioProjects.local.find((p) => p.id === projectId);
    }

    return null;
  }

  function renderProject(project) {
    if (!project) {
      contentEl.innerHTML = `
        <div class="project-detail-error reveal" style="text-align:center; padding: var(--space-16);">
          <h2 style="color: var(--color-error);">Project not found</h2>
          <p style="color: var(--color-text-secondary);">The project you're looking for doesn't exist.</p>
          <a href="projects.html" class="btn btn-primary magnetic-btn">Go to Projects</a>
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
          month: "long",
          day: "numeric",
        })
      : null;

    const starsHtml = project.stars !== undefined
      ? `<span class="detail-meta-item"><i data-lucide="star"></i> ${project.stars} stars</span>`
      : "";
    const forksHtml = project.forks !== undefined
      ? `<span class="detail-meta-item"><i data-lucide="git-branch"></i> ${project.forks} forks</span>`
      : "";
    const updatedHtml = updatedAt
      ? `<span class="detail-meta-item"><i data-lucide="clock"></i> Updated ${updatedAt}</span>`
      : "";

    contentEl.innerHTML = `
      <article class="project-detail-card reveal">
        <div class="project-detail-header">
          <div class="project-detail-badge">
            <i data-lucide="code-2"></i>
            <span>${escapeHtml(project.category)}</span>
          </div>
          <h1 class="project-detail-title">${escapeHtml(project.title)}</h1>
          <div class="project-detail-meta">
            ${starsHtml}
            ${forksHtml}
            ${updatedHtml}
          </div>
          <p class="project-detail-description">${escapeHtml(project.description)}</p>
          <div class="project-detail-tech">
            ${techChips}
          </div>
        </div>

        <div class="project-detail-actions">
          ${project.github && project.github !== "#"
            ? `<a href="${escapeHtml(project.github)}" class="btn btn-primary magnetic-btn" target="_blank" rel="noopener noreferrer">
                 <i data-lucide="github"></i> View on GitHub
               </a>`
            : ""
          }
          ${project.live && project.live !== "#"
            ? `<a href="${escapeHtml(project.live)}" class="btn btn-outline magnetic-btn" target="_blank" rel="noopener noreferrer">
                 <i data-lucide="external-link"></i> Live Demo
               </a>`
            : ""
          }
          <a href="projects.html" class="btn btn-outline magnetic-btn">← Back to Projects</a>
        </div>
      </article>
    `;

    // Re-initialize Lucide icons for new elements
    if (window.lucide) {
      lucide.createIcons();
    }
  }

  // Try to render immediately, then poll if GitHub data hasn't loaded yet
  function tryRender() {
    const project = findProject();
    if (project) {
      renderProject(project);
    } else if (
      window.PortfolioGitHub &&
      window.PortfolioGitHub.loading
    ) {
      setTimeout(tryRender, 100);
    } else {
      renderProject(null);
    }
  }

  tryRender();

  // ---------- Helper ----------
  function escapeHtml(text) {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
})();
