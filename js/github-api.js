/* ==========================================================================
   GitHub Public API Integration
   Fetches profile stats, repos, language percentages, latest release tags,
   public events (activity feed & heatmap), and repo READMEs.
   ========================================================================== */

(function () {
  const GITHUB_USERNAME = "shashank216A";
  const GITHUB_API_BASE = "https://api.github.com";
  const CACHE_KEY = "portfolio_github_cache_v2";
  const CACHE_TTL_MS = 5 * 60 * 1000;

  const LANG_COLORS = {
    JavaScript: "#f1e05a",
    HTML: "#e34c26",
    CSS: "#563d7c",
    Python: "#3572A5",
    TypeScript: "#3178c6",
    Java: "#b07219",
    "C++": "#f34b7d",
    Shell: "#89e051",
  };

  window.PortfolioGitHub = {
    profile: null,
    repos: [],
    events: [],
    topLanguages: [],
    loading: false,
    error: null,
    fetchRepoReadme,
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

  async function fetchRepoReadme(repoFullName) {
    try {
      const parts = String(repoFullName).split("/").map(encodeURIComponent);
      if (parts.length !== 2) return null;
      const data = await fetchJson(`${GITHUB_API_BASE}/repos/${parts[0]}/${parts[1]}/readme`);
      if (data && data.content) {
        return atob(data.content.replace(/\n/g, ""));
      }
      return null;
    } catch {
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

  async function fetchLatestRelease(repoFullName) {
    try {
      const parts = String(repoFullName).split("/").map(encodeURIComponent);
      if (parts.length !== 2) return null;
      const rel = await fetchJson(`${GITHUB_API_BASE}/repos/${parts[0]}/${parts[1]}/releases/latest`);
      return rel && rel.tag_name ? rel.tag_name : null;
    } catch {
      return null;
    }
  }

  async function mapRepoToProject(repo) {
    if (repo.fork || repo.archived) return null;

    const [languages, releaseTag] = await Promise.all([
      fetchRepoLanguages(repo.full_name),
      fetchLatestRelease(repo.full_name),
    ]);

    const totalBytes = Object.values(languages).reduce((sum, v) => sum + v, 0);
    const langBreakdown = Object.entries(languages)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, bytes]) => ({
        name,
        pct: totalBytes ? Math.max(4, Math.round((bytes / totalBytes) * 100)) : 100,
        color: LANG_COLORS[name] || "#6366f1",
      }));

    const tech = langBreakdown.map((l) => l.name);
    if (tech.length === 0 && repo.language) tech.push(repo.language);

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

    const liveUrl =
      repo.homepage ||
      (repo.has_pages ? `https://${GITHUB_USERNAME}.github.io/${repo.name}/` : "#");

    return {
      id: "gh-" + repo.id,
      fullName: repo.full_name,
      title: repo.name.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      category,
      status: liveUrl !== "#" ? "Live" : "Open Source",
      featured: true,
      description: repo.description || "Public GitHub repository by " + GITHUB_USERNAME + ".",
      imagePlaceholder: "GitHub Repository: " + repo.name,
      tech: tech.length > 0 ? tech : ["HTML5", "CSS3", "JavaScript"],
      langBreakdown,
      releaseTag,
      cloneUrl: repo.clone_url || `${repo.html_url}.git`,
      github: repo.html_url,
      live: liveUrl,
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
    try {
      const cachedRaw = sessionStorage.getItem(CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
          window.PortfolioGitHub.profile = cached.profile;
          window.PortfolioGitHub.repos = cached.repos || [];
          window.PortfolioGitHub.events = cached.events || [];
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
      const [profile, repos, events] = await Promise.all([
        fetchJson(`${GITHUB_API_BASE}/users/${encodeURIComponent(GITHUB_USERNAME)}`).catch(() => null),
        fetchJson(`${GITHUB_API_BASE}/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?sort=updated&per_page=12`).catch(() => null),
        fetchJson(`${GITHUB_API_BASE}/users/${encodeURIComponent(GITHUB_USERNAME)}/events/public?per_page=30`).catch(() => []),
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

      if (Array.isArray(events)) {
        window.PortfolioGitHub.events = events.slice(0, 30);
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
            events: window.PortfolioGitHub.events,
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
