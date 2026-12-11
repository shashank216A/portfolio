/* ==========================================================================
   Navigation — sticky highlight, mobile menu, smooth scroll, cursor, back-to-top
   ========================================================================== */

(function () {
  function escapeHtml(text) {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  const navbar = document.getElementById("navbar");
  const navLinks = document.querySelectorAll(".nav-link");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const navLinksContainer = document.getElementById("nav-links");
  const backToTop = document.getElementById("back-to-top");

  const cursor = document.getElementById("cursor");
  const cursorBlur = document.getElementById("cursor-blur");

  let lastScrollY = window.scrollY;
  let ticking = false;

  // ---------- Cursor follower (desktop only) ----------
  let mouseX = 0;
  let mouseY = 0;
  let cursorX = 0;
  let cursorY = 0;
  let cursorBlurX = 0;
  let cursorBlurY = 0;

  function initCursor() {
    if (!cursor || !cursorBlur) return;

    document.body.classList.add("cursor-active");

    document.addEventListener("mousemove", function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    function animate() {
      cursorX += (mouseX - cursorX) * 0.15;
      cursorY += (mouseY - cursorY) * 0.15;
      cursorBlurX += (mouseX - cursorBlurX) * 0.08;
      cursorBlurY += (mouseY - cursorBlurY) * 0.08;

      cursor.style.left = cursorX + "px";
      cursor.style.top = cursorY + "px";
      cursorBlur.style.left = cursorBlurX + "px";
      cursorBlur.style.top = cursorBlurY + "px";

      requestAnimationFrame(animate);
    }

    animate();

    // Enlarge cursor on interactive elements
    const interactives = document.querySelectorAll(
      "a, button, input, textarea, .btn, .filter-btn, .social-link, .theme-toggle, .mobile-menu-btn, .cert-link"
    );
    interactives.forEach((el) => {
      el.addEventListener("mouseenter", () => {
        cursor.style.width = "24px";
        cursor.style.height = "24px";
        cursor.style.background = "var(--color-text-secondary)";
        cursorBlur.style.width = "60px";
        cursorBlur.style.height = "60px";
        cursorBlur.style.background = "rgba(99, 102, 241, 0.1)";
      });
      el.addEventListener("mouseleave", () => {
        cursor.style.width = "10px";
        cursor.style.height = "10px";
        cursor.style.background = "var(--color-accent)";
        cursorBlur.style.width = "40px";
        cursorBlur.style.height = "40px";
        cursorBlur.style.background = "rgba(99, 102, 241, 0.15)";
      });
    });

    // Hide cursor on reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cursor.style.display = "none";
      cursorBlur.style.display = "none";
    }
  }

  // ---------- Sticky navbar appearance on scroll ----------
  function updateNavbar() {
    const scrolled = window.scrollY > 0;
    if (scrolled) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
    ticking = false;
  }

  function onScroll() {
    lastScrollY = window.scrollY;
    if (!ticking) {
      window.requestAnimationFrame(updateNavbar);
      ticking = true;
    }
  }

  // ---------- Active section highlighting via Intersection Observer ----------
  const observerOptions = {
    root: null,
    rootMargin: "-20% 0% -65% 0%",
    threshold: 0,
  };

  function handleIntersection(entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("id");
        navLinks.forEach((link) => {
          link.classList.remove("active");
          if (link.getAttribute("data-section") === id) {
            link.classList.add("active");
          }
        });
      }
    });
  }

  const sectionObserver = new IntersectionObserver(handleIntersection, observerOptions);

  // ---------- Mobile menu toggle ----------
  function toggleMobileMenu() {
    const isOpen = navLinksContainer.classList.toggle("open");
    mobileMenuBtn.classList.toggle("open", isOpen);
    mobileMenuBtn.setAttribute("aria-expanded", isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  function closeMobileMenu() {
    navLinksContainer.classList.remove("open");
    mobileMenuBtn.classList.remove("open");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  // ---------- Smooth scroll for anchor links ----------
  function smoothScrollTo(targetId) {
    const target = document.getElementById(targetId);
    if (!target) return;
    const headerOffset = navbar ? navbar.offsetHeight : 0;
    const elementPosition = target.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset - 16;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth",
    });
  }

  // ---------- Back to top ----------
  function toggleBackToTop() {
    if (window.scrollY > 300) {
      backToTop.classList.add("visible");
    } else {
      backToTop.classList.remove("visible");
    }
  }

  // ---------- Animated skill bars ----------
  function initSkillBars() {
    const fills = document.querySelectorAll(".skill-bar-fill");
    const observerOptions = {
      root: null,
      rootMargin: "0px 0px -10% 0px",
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const fill = entry.target;
          const width = fill.getAttribute("data-width");
          fill.style.width = width + "%";
          observer.unobserve(fill);
        }
      });
    }, observerOptions);

    fills.forEach((fill) => observer.observe(fill));
  }

  // ---------- Animated stat counters ----------
  function initCounters() {
    const counters = document.querySelectorAll(".stat-number[data-target]");
    const observerOptions = {
      root: null,
      rootMargin: "0px 0px -10% 0px",
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const counter = entry.target;
          const rawTarget = counter.getAttribute("data-target") || "0";
          const suffix = rawTarget.replace(/[0-9.]/g, "");
          const target = parseFloat(rawTarget);
          let current = 0;
          const increment = target / 60;
          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              counter.textContent =
                (Number.isInteger(target) ? target.toString() : target.toFixed(1)) + suffix;
              clearInterval(timer);
            } else {
              counter.textContent = Math.floor(current).toString();
            }
          }, 16);
          observer.unobserve(counter);
        }
      });
    }, observerOptions);

    counters.forEach((counter) => observer.observe(counter));
  }

  // ---------- Init ----------
  function init() {
    // Cursor follower
    initCursor();

    // Intersection observer for sections
    document.querySelectorAll("section[id]").forEach((section) => {
      sectionObserver.observe(section);
    });

    // Animated skill bars & counters
    initSkillBars();
    initCounters();

    // Sticky navbar
    window.addEventListener("scroll", onScroll, { passive: true });
    updateNavbar();

    // Mobile menu
    if (mobileMenuBtn && navLinksContainer) {
      mobileMenuBtn.addEventListener("click", toggleMobileMenu);
    }

    // ---------- Auth state in navigation ----------
    function updateAuthNav() {
      const isLoggedIn = window.PortfolioAuth && window.PortfolioAuth.isLoggedIn();
      const user = window.PortfolioAuth ? window.PortfolioAuth.getCurrentUser() : null;
      const userName = user && user.name ? user.name.trim() : "";

      navLinks.forEach((link) => {
        if (link.getAttribute("href") === "login.html") {
          // Remove any previously added name span
          const existingName = link.parentElement.querySelector(".auth-user-name");
          if (existingName) {
            existingName.remove();
          }

          if (isLoggedIn) {
            link.textContent = "Logout";
            link.removeAttribute("target");
            link.removeAttribute("rel");
            link.classList.add("btn", "btn-outline");
            if (!link.dataset.logoutBound) {
              link.addEventListener("click", handleLogoutClick);
              link.dataset.logoutBound = "true";
            }

            // Show user's name next to the Logout link
            if (userName) {
              const nameSpan = document.createElement("span");
              nameSpan.className = "auth-user-name";
              nameSpan.style.marginRight = "var(--space-3)";
              nameSpan.style.fontWeight = "600";
              nameSpan.style.fontFamily = "var(--font-display)";
              nameSpan.style.color = "var(--color-text)";
              nameSpan.textContent = "Hi, " + userName;
              link.parentElement.insertBefore(nameSpan, link);
            }
          } else {
            link.textContent = "Login";
            link.removeAttribute("target");
            link.removeAttribute("rel");
            link.classList.add("btn", "btn-outline");
            link.removeEventListener("click", handleLogoutClick);
            delete link.dataset.logoutBound;
          }
        }
      });
    }

    function handleLogoutClick(e) {
      e.preventDefault();
      if (window.PortfolioAuth) {
        window.PortfolioAuth.logout();
      }
      updateAuthNav();
      closeMobileMenu();
      window.location.href = "index.html";
    }

    // Listen for auth changes from other tabs (e.g. login.html opened in new tab)
    window.addEventListener("storage", function (e) {
      if (e.key === "portfolio_session") {
        updateAuthNav();
      }
    });

    // Run auth nav update on init
    updateAuthNav();

    // Nav link clicks -> smooth scroll for anchor links, new tab for external pages
    navLinks.forEach((link) => {
      link.addEventListener("click", function (e) {
        const targetId = this.getAttribute("href");
        const isNewTab = this.getAttribute("target") === "_blank";

        if (isNewTab) {
          // Open in new tab — don't prevent default, don't close mobile menu
          return;
        }

        if (targetId && targetId.startsWith("#")) {
          e.preventDefault();
          const id = targetId.slice(1);
          smoothScrollTo(id);
          closeMobileMenu();
        }
      });
    });

    // Back to top
    if (backToTop) {
      window.addEventListener("scroll", toggleBackToTop, { passive: true });
      backToTop.addEventListener("click", function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      toggleBackToTop();
    }

    // Close mobile menu on resize if it becomes desktop
    window.addEventListener("resize", function () {
      if (window.innerWidth > 768) {
        closeMobileMenu();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
