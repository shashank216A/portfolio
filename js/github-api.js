/* ==========================================================================
   GitHub Public API Integration
   Reusable component — fetches real public repositories from GitHub
   without exposing any API keys. Falls back gracefully if the API is
   unavailable or rate-limited.
   ========================================================================== */

(function () {
  // ---------- Configuration ----------
  // Replace with your GitHub username. No API key needed for public repos.
  const GITHUB_USERNAME = "shashank216A";
  const GITHUB_API_BASE = "https://api.github.com";

  // ---------- State ----------
  window.PortfolioGitHub = {
    repos: [],
    loading: false,
    error: null,
  };

  // ---------- Fetch user's public repositories ----------
  async function fetchUserRepos(username) {
    try {
      const response = await fetch(
        `${GITHUB_API_BASE}/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=12`,
        {
          headers: {
            Accept: "application/vnd.github+json",
            "User-Agent": "portfolio-github-integration",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`GitHub API: ${response.status} ${response.statusText}`);
      }

      const repos = await response.json();
      return repos;
    } catch (err) {
      console.warn("GitHub API fetch failed:", err.message);
      return null;
    }
  }

  // ---------- Fetch languages for a repository ----------
  async function fetchRepoLanguages(repoFullName) {
    try {
      const response = await fetch(
        `${GITHUB_API_BASE}/repos/${encodeURIComponent(repoFullName)}/languages`,
        {
          headers: {
            Accept: "application/vnd.github+json",
            "User-Agent": "portfolio-github-integration",
          },
        }
      );

      if (!response.ok) return {};

      const languages = await response.json();
      return languages;
    } catch {
      return {};
    }
  }

  // ---------- Map GitHub repo to portfolio project format ----------
  async function mapRepoToProject(repo) {
    if (repo.fork || repo.archived) return null;

    const languages = await fetchRepoLanguages(repo.full_name);
    const tech = Object.keys(languages)
      .sort((a, b) => languages[b] - languages[a])
      .slice(0, 5);

    // Determine category from language or name
    let category = "web";
    const lowerName = (repo.name + " " + (repo.description || "")).toLowerCase();
    if (lowerName.includes("mobile") || lowerName.includes("react native") || lowerName.includes("flutter")) {
      category = "mobile";
    } else if (lowerName.includes("database") || lowerName.includes("sql") || lowerName.includes("api")) {
      category = "database";
    }

    return {
      id: "gh-" + repo.id,
      title: repo.name.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      category: category,
      description: repo.description || "No description provided.",
      imagePlaceholder: "GitHub repository: " + repo.name,
      tech: tech.length > 0 ? tech : ["JavaScript"],
      github: repo.html_url,
      live: repo.homepage || repo.html_url,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      updatedAt: repo.updated_at,
    };
  }

  // ---------- Initialize GitHub integration ----------
  async function initGitHub() {
    if (!GITHUB_USERNAME || GITHUB_USERNAME === "your-github-username") {
      // No real username configured — keep local data
      window.PortfolioGitHub.error = "GitHub username not configured";
      return;
    }

    window.PortfolioGitHub.loading = true;

    try {
      const repos = await fetchUserRepos(GITHUB_USERNAME);

      if (repos && repos.length > 0) {
        const mapped = [];
        for (const repo of repos) {
          const project = await mapRepoToProject(repo);
          if (project) mapped.push(project);
        }
        window.PortfolioGitHub.repos = mapped;
      } else {
        window.PortfolioGitHub.error = "No public repositories found";
      }
    } catch (err) {
      window.PortfolioGitHub.error = err.message;
    } finally {
      window.PortfolioGitHub.loading = false;
      window.dispatchEvent(new CustomEvent("portfolio:github-loaded"));
    }
  }

  // ---------- Public API ----------
  window.PortfolioGitHub.init = initGitHub;

  // Auto-initialize
  if (typeof window !== "undefined") {
    initGitHub();
  }
})();
