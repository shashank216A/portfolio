/* ==========================================================================
   Authentication — login / signup / logout with hashed password storage
   WARNING: Client-side hashing protects against plain-text exposure in localStorage.
   For production, use a proper backend (Node.js, Firebase, Supabase, etc.).
   ========================================================================== */

(function () {
  const USERS_KEY = "portfolio_users";
  const SESSION_KEY = "portfolio_session";

  // ---------- Password hashing (SHA-256 via Web Crypto API) ----------
  async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hash = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  // ---------- User storage ----------
  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
    } catch {
      return {};
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  }

  function setSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  // ---------- Public API ----------
  window.PortfolioAuth = {
    async signup(name, email, password) {
      const users = getUsers();
      const normalizedEmail = email.toLowerCase().trim();

      if (users[normalizedEmail]) {
        throw new Error("An account with this email already exists.");
      }

      const hashed = await hashPassword(password);
      users[normalizedEmail] = {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash: hashed,
        createdAt: new Date().toISOString(),
      };
      saveUsers(users);

      const { passwordHash, ...userWithoutHash } = users[normalizedEmail];
      setSession(userWithoutHash);
      return userWithoutHash;
    },

    async login(email, password) {
      const users = getUsers();
      const normalizedEmail = email.toLowerCase().trim();
      const user = users[normalizedEmail];

      if (!user) {
        throw new Error("Invalid email or password.");
      }

      const hashed = await hashPassword(password);
      if (hashed !== user.passwordHash) {
        throw new Error("Invalid email or password.");
      }

      const { passwordHash, ...userWithoutHash } = user;
      setSession(userWithoutHash);
      return userWithoutHash;
    },

    logout() {
      clearSession();
    },

    getCurrentUser() {
      return getSession();
    },

    isLoggedIn() {
      return !!getSession();
    },
  };
})();
