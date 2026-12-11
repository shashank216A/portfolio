/* ==========================================================================
   GitHub Public API Integration
   Fetches public profile stats, repositories, and languages from GitHub
   with sessionStorage caching and graceful fallback.
   ========================================================================== */

(function () {
  const GITHUB_USERNAME = "shashank216A";
  const GITHUB_API_BASE = "https://api.github.com";
  const CACHE_KEY = "portfolio_github_cache_v1";
  const CACHE_TTL_MS = 5 * 60 * 1000;

  window.PortfolioGitHub = {
    profile: null,
    repos: [],
    topLanguages: [],
    loading: false,
    error: null,
  };

  async function fetchJson(url) {
    const response = await fetch(url, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) {
      throw new Error(`GitHub API: ${response.status}`);
    }
    return response.json();
  }

  async function fetchUserProfile(username) {
    try {
      return await fetchJson(`${GITHUB_API_BASE}/users/${encodeURIComponent(username)}`);
    } catch {
      return null;
    }
  }

  async function fetchUserRepos(username) {
    try {
      return await fetchJson(
        `${GITHUB_API_BASE}/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=12`
      );
    } catch (err) {
      console.warn("GitHub API fetch failed:", err.message);
      return null;
    }
  }

  async function fetchRepoLanguages(repoFullName) {
    try {
      const parts = String(repoFullName).split("/").map(encodeURIComponent);
      if (parts.length !== 2) return {};
      return await fetchJson(`${GITHUB_API_BASE}/repos/${parts[0]}/${parts[1]}/languages`);
    } catch {
      return {};
    }
  }

  async function mapRepoToProject(repo) {
    if (repo.fork || repo.archived) return null;

    const languages = await fetchRepoLanguages(repo.full_name);
    const tech = Object.keys(languages)
      .sort((a, b) => languages[b] - languages[a])
      .slice(0, 5);

    if (tech.length === 0 && repo.language) {
      tech.push(repo.language);
    }

    let category = "web";
    const lowerName = (repo.name + " " + (repo.description || "")).toLowerCase();
    if (
      lowerName.includes("mobile") ||
      lowerName.includes("react native") ||
      lowerName.includes("flutter") ||
      lowerName.includes("android")
    ) {
      category = "mobile";
    } else if (
      lowerName.includes("database") ||
      lowerName.includes("sql") ||
      lowerName.includes("api")
    ) {
      category = "database";
    }

    return {
      id: "gh-" + repo.id,
      title: repo.name.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      category: category,
      description: repo.description || "Public GitHub repository by " + GITHUB_USERNAME + ".",
      imagePlaceholder: "GitHub Repository: " + repo.name,
      tech: tech.length > 0 ? tech : ["HTML5", "CSS3", "JavaScript"],
      github: repo.html_url,
      live: repo.homepage || (repo.has_pages ? `https://${GITHUB_USERNAME}.github.io/${repo.name}/` : "#"),
      stars: repo.stargazers_count || 0,
      forks: repo.forks_count || 0,
      updatedAt: repo.updated_at,
    };
  }

  function computeTopLanguages(mappedRepos) {
    const counts = {};
    mappedRepos.forEach((r) => {
      (r.tech || []).forEach((t) => {
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([lang]) => lang);
  }

  async function initGitHub() {
    if (!GITHUB_USERNAME || GITHUB_USERNAME === "your-github-username") {
      window.PortfolioGitHub.error = "GitHub username not configured";
      return;
    }

    // Check sessionStorage cache first
    try {
      const cachedRaw = sessionStorage.getItem(CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
          window.PortfolioGitHub.profile = cached.profile;
          window.PortfolioGitHub.repos = cached.repos || [];
          window.PortfolioGitHub.topLanguages = cached.topLanguages || [];
          window.dispatchEvent(new CustomEvent("portfolio:github-loaded"));
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }

    window.PortfolioGitHub.loading = true;

    try {
      const [profile, repos] = await Promise.all([
        fetchUserProfile(GITHUB_USERNAME),
        fetchUserRepos(GITHUB_USERNAME),
      ]);

      if (profile) {
        window.PortfolioGitHub.profile = {
          login: profile.login,
          publicRepos: profile.public_repos,
          followers: profile.followers,
          following: profile.following,
          url: profile.html_url,
        };
      }

      if (repos && repos.length > 0) {
        const mapped = [];
        for (const repo of repos) {
          const project = await mapRepoToProject(repo);
          if (project) mapped.push(project);
        }
        window.PortfolioGitHub.repos = mapped;
        window.PortfolioGitHub.topLanguages = computeTopLanguages(mapped);
      } else {
        window.PortfolioGitHub.error = "No public repositories found";
      }

      try {
        sessionStorage.setItem(
          CACHE_KEY,
          JSON.stringify({
            ts: Date.now(),
            profile: window.PortfolioGitHub.profile,
            repos: window.PortfolioGitHub.repos,
            topLanguages: window.PortfolioGitHub.topLanguages,
          })
        );
      } catch {
        // Ignore quota errors
      }
    } catch (err) {
      window.PortfolioGitHub.error = err.message;
    } finally {
      window.PortfolioGitHub.loading = false;
      window.dispatchEvent(new CustomEvent("portfolio:github-loaded"));
    }
  }

  window.PortfolioGitHub.init = initGitHub;

  if (typeof window !== "undefined") {
    initGitHub();
  }
})();
