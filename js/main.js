/* ==========================================================================
   Main — Contact Form (FormSubmit + Draft Auto-Save + Offline Queue + Presets
   + Templates + Receipt + Confetti), Hero Greeting/IST, Interactive Terminal
   (Themes, Tab Autocomplete, History, Site Control, Mini-Game), vCard & QR
   ========================================================================== */

(function () {
  const DRAFT_KEY = "portfolio_contact_draft_v1";
  const OFFLINE_QUEUE_KEY = "portfolio_offline_queue_v1";
  const RECIPIENT_EMAIL = "shashankbisht764764@gmail.com";
  const PORTFOLIO_URL = "https://shashank216A.github.io/portfolio/";

  const contactForm = document.getElementById("contact-form");
  const formMessage = document.getElementById("form-message");
  const submitBtn = document.getElementById("form-submit-btn");
  const btnText = document.querySelector(".btn-text");
  const btnLoading = document.querySelector(".btn-loading");
  let lastSubmitTime = 0;

  function fallbackCopy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => execCopy(text));
    }
    return Promise.resolve(execCopy(text));
  }

  function execCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0;";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch {}
    ta.remove();
  }

  // ---------- Confetti Celebration (#41) ----------
  function launchConfetti() {
    if (document.documentElement.getAttribute("data-reduce-motion") === "true") return;
    const canvas = document.createElement("canvas");
    canvas.className = "confetti-canvas";
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    const colors = ["#6366f1", "#10b981", "#f43f5e", "#f59e0b", "#06b6d4"];
    const pieces = Array.from({ length: 70 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 120,
      w: 7 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      vy: 3 + Math.random() * 4,
      vx: -2 + Math.random() * 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
    }));

    let frames = 0;
    function tick() {
      frames++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += 5;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (frames < 110) requestAnimationFrame(tick);
      else canvas.remove();
    }
    requestAnimationFrame(tick);
  }
  window.PortfolioConfetti = { launch: launchConfetti };

  // ---------- Validation ----------
  function validateForm(form) {
    const errors = {};
    const name = form.elements["name"];
    const email = form.elements["email"];
    const message = form.elements["message"];

    if (!name.value.trim()) errors.name = "Please enter your full name.";
    else if (name.value.trim().length < 2) errors.name = "Name must be at least 2 characters.";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.value.trim()) errors.email = "Please enter your email address.";
    else if (!emailRegex.test(email.value.trim())) errors.email = "Please enter a valid email address.";

    if (!message.value.trim()) errors.message = "Please enter a message.";
    else if (message.value.trim().length < 10) errors.message = "Message must be at least 10 characters.";

    return errors;
  }

  function showFieldError(fieldId, message) {
    const errorEl = document.getElementById(`${fieldId}-error`);
    const input = document.getElementById(fieldId);
    if (errorEl) errorEl.textContent = message;
    if (input) {
      input.setAttribute("aria-invalid", message ? "true" : "false");
      input.classList.toggle("input-error", !!message);
    }
  }

  function clearFieldErrors() {
    ["name", "email", "message"].forEach((id) => showFieldError(id, ""));
  }

  function showFormMessage(htmlOrText, type, isHtml = false) {
    if (!formMessage) return;
    if (isHtml) formMessage.innerHTML = htmlOrText;
    else formMessage.textContent = htmlOrText;
    formMessage.className = `form-message ${type}`;
    formMessage.setAttribute("aria-hidden", "false");
  }

  function hideFormMessage() {
    if (!formMessage) return;
    formMessage.setAttribute("aria-hidden", "true");
    formMessage.textContent = "";
    formMessage.className = "form-message";
  }

  function setSubmitting(isSubmitting) {
    if (!submitBtn) return;
    submitBtn.disabled = isSubmitting;
    if (btnText) btnText.style.display = isSubmitting ? "none" : "inline";
    if (btnLoading) btnLoading.style.display = isSubmitting ? "inline" : "none";
  }

  function downloadReceipt(payload) {
    const content = [
      "Portfolio Message Receipt",
      "=========================",
      `Date: ${new Date().toLocaleString()}`,
      `To: Shashank Bisht <${RECIPIENT_EMAIL}>`,
      `From: ${payload.name} <${payload.email}>`,
      `Subject: ${payload.subject}`,
      payload.jobUrl ? `Job Link: ${payload.jobUrl}` : null,
      payload.source ? `Referral: ${payload.source}` : null,
      "",
      "Message:",
      payload.message,
    ]
      .filter(Boolean)
      .join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "message-receipt.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // ---------- Contact Form Submission, Drafts & Offline Queue ----------
  if (contactForm) {
    // Pre-fill subject if passed via ?subject=...
    try {
      const subParam = new URLSearchParams(window.location.search).get("subject");
      if (subParam && contactForm.elements["subject"] && !contactForm.elements["subject"].value) {
        contactForm.elements["subject"].value = subParam;
      }
    } catch {}

    // Restore draft (#33)
    try {
      const draft = JSON.parse(localStorage.getItem(DRAFT_KEY));
      if (draft) {
        if (draft.name && contactForm.elements["name"]) contactForm.elements["name"].value = draft.name;
        if (draft.email && contactForm.elements["email"]) contactForm.elements["email"].value = draft.email;
        if (draft.subject && contactForm.elements["subject"]) contactForm.elements["subject"].value = draft.subject;
        if (draft.message && contactForm.elements["message"]) contactForm.elements["message"].value = draft.message;
      }
    } catch {}

    contactForm.addEventListener("input", (e) => {
      if (e.target.id in { name: 1, email: 1, message: 1 }) showFieldError(e.target.id, "");
      try {
        localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            name: contactForm.elements["name"]?.value || "",
            email: contactForm.elements["email"]?.value || "",
            subject: contactForm.elements["subject"]?.value || "",
            message: contactForm.elements["message"]?.value || "",
          })
        );
      } catch {}
    });

    async function sendPayload(payload) {
      const endpoint =
        contactForm.getAttribute("action") || `https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`;

      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 45000) : null;
      const slowHintTimer = setTimeout(() => {
        if (btnLoading) btnLoading.textContent = "Delivering (~20s)...";
      }, 6000);

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          signal: controller ? controller.signal : undefined,
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name: payload.name,
            email: payload.email,
            subject: payload.subject,
            message:
              payload.message +
              (payload.jobUrl ? `\n\nJob Link: ${payload.jobUrl}` : "") +
              (payload.source ? `\nFound via: ${payload.source}` : "") +
              (payload.brief ? `\nProject Brief: ${payload.brief}` : ""),
            _subject: `Portfolio Contact: ${payload.subject}`,
            _replyto: payload.email,
            _template: "table",
          }),
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok || data.success === "false" || data.success === false) {
          const msg = (data && data.message) || "Could not send via form service.";
          const err = new Error(msg);
          err.isActivation = /activat/i.test(msg);
          throw err;
        }
      } catch (err) {
        if (err && err.name === "AbortError") {
          const timeoutErr = new Error("Form service timed out.");
          timeoutErr.isTimeout = true;
          throw timeoutErr;
        }
        throw err;
      } finally {
        if (timer) clearTimeout(timer);
        clearTimeout(slowHintTimer);
        if (btnLoading) btnLoading.textContent = "Sending...";
      }
    }

    contactForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      clearFieldErrors();
      hideFormMessage();

      // Anti-spam honeypot (#89)
      if (this.elements["_gotcha"] && this.elements["_gotcha"].value.trim() !== "") {
        return;
      }

      // 15s cooldown (#89)
      if (Date.now() - lastSubmitTime < 15000) {
        showFormMessage("Please wait a few seconds before sending another message.", "error");
        return;
      }

      const errors = validateForm(this);
      if (Object.keys(errors).length > 0) {
        Object.entries(errors).forEach(([field, message]) => showFieldError(field, message));
        document.getElementById(Object.keys(errors)[0])?.focus();
        return;
      }

      const payload = {
        name: this.elements["name"].value.trim(),
        email: this.elements["email"].value.trim(),
        subject: (this.elements["subject"]?.value.trim()) || "New Portfolio Message",
        message: this.elements["message"].value.trim(),
        jobUrl: document.getElementById("job-link")?.value.trim() || "",
        source: document.querySelector(".referral-chip.active")?.textContent.trim() || "",
        brief: document.getElementById("inquiry-mode-panel")?.style.display === "block"
          ? `${document.getElementById("inquiry-type")?.value || ""} | ${document.getElementById("inquiry-timeline")?.value || ""}`
          : "",
      };

      // Offline queue (#94)
      if (!navigator.onLine) {
        localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(payload));
        showFormMessage("You are offline. Message queued locally — it will prompt to send when back online.", "error");
        return;
      }

      setSubmitting(true);

      try {
        await sendPayload(payload);
        lastSubmitTime = Date.now();
        localStorage.removeItem(DRAFT_KEY);
        launchConfetti();
        if (window.PortfolioToast) window.PortfolioToast.show("Message sent successfully!", "success");

        showFormMessage(
          `Message sent to Shashank Bisht (${RECIPIENT_EMAIL}). Thank you! ` +
            `<button type="button" id="download-receipt-btn" class="preset-chip" style="margin-left:0.5rem;">Download Receipt (.txt)</button>`,
          "success",
          true
        );

        document.getElementById("download-receipt-btn")?.addEventListener("click", () => downloadReceipt(payload));

        contactForm.reset();
        const counterEl = document.getElementById("message-char-counter");
        if (counterEl) {
          counterEl.textContent = "0 / 1000";
          counterEl.classList.remove("near-limit");
        }
        document.querySelectorAll(".preset-chip.active, .referral-chip.active").forEach((c) => c.classList.remove("active"));
      } catch (err) {
        const mailtoUrl =
          `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(payload.subject)}` +
          `&body=${encodeURIComponent(`From: ${payload.name} (${payload.email})\n\n${payload.message}`)}`;

        if (err && err.isActivation) {
          showFormMessage(
            `One-time setup needed: check <strong>${RECIPIENT_EMAIL}</strong> (and Spam folder) and click <strong>"Activate Form"</strong>, then send again. ` +
              `<a href="${mailtoUrl}" style="color:inherit;text-decoration:underline;font-weight:600;">Or click here to send via your email app</a>.`,
            "error",
            true
          );
        } else if (err && err.isTimeout) {
          const gmailUrl = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(RECIPIENT_EMAIL)}&su=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(`From: ${payload.name} (${payload.email})\n\n${payload.message}`)}`;
          showFormMessage(
            `Form service is taking longer than expected. <a href="${gmailUrl}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline;font-weight:600;">Send directly in Gmail</a> or <a href="${mailtoUrl}" style="color:inherit;text-decoration:underline;font-weight:600;">use your email app</a>.`,
            "error",
            true
          );
        } else {
          showFormMessage(
            `Could not send automatically right now. <a href="${mailtoUrl}" style="color:inherit;text-decoration:underline;font-weight:600;">Click here to send via your email app</a>.`,
            "error",
            true
          );
        }
      } finally {
        setSubmitting(false);
      }
    });

    window.addEventListener("online", async () => {
      try {
        const queued = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY));
        if (queued) {
          await sendPayload(queued);
          localStorage.removeItem(OFFLINE_QUEUE_KEY);
          if (window.PortfolioToast) window.PortfolioToast.show("Queued offline message sent!", "success");
        }
      } catch {}
    });
  }

  // ---------- Typing Animation ----------
  function initTyping() {
    const typingEl = document.getElementById("hero-typing");
    if (!typingEl) return;

    const roles = ["Software Developer", "Web & AI/ML Developer", "BCA Graduate"];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function type() {
      const currentRole = roles[roleIndex];
      let typeSpeed = isDeleting ? 30 : 60;

      if (isDeleting) {
        typingEl.textContent = currentRole.substring(0, charIndex - 1);
        charIndex--;
      } else {
        typingEl.textContent = currentRole.substring(0, charIndex + 1);
        charIndex++;
      }

      if (!isDeleting && charIndex === currentRole.length) {
        typeSpeed = 2000;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        typeSpeed = 500;
      }

      setTimeout(type, typeSpeed);
    }

    setTimeout(type, 500);
  }

  // ---------- Scroll Reveal ----------
  function initScrollReveal() {
    const revealElements = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );
    revealElements.forEach((el) => observer.observe(el));
  }

  // ---------- Greeting & IST Time (#35) ----------
  function initGreetingBadge() {
    const el = document.getElementById("hero-greeting-text");
    if (!el) return;

    function update() {
      const now = new Date();
      const istStr = now.toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      const hr = parseInt(
        now.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", hour12: false }),
        10
      );
      const greeting = hr < 12 ? "Good Morning" : hr < 17 ? "Good Afternoon" : "Good Evening";
      el.textContent = `${greeting} • IST ${istStr}`;
    }
    update();
    setInterval(update, 30000);
  }

  // ---------- Copy Email, vCard (.vcf), QR Code, Gmail Helper & Contact Modes (#31, #32, #34, #87, #92, #97) ----------
  function initContactTools() {
    const copyBtn = document.getElementById("copy-email-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async function () {
        const label = this.querySelector("span");
        try {
          await fallbackCopy(RECIPIENT_EMAIL);
          if (label) label.textContent = "Copied!";
          if (window.PortfolioToast) window.PortfolioToast.show("Email copied: " + RECIPIENT_EMAIL, "success");
          setTimeout(() => {
            if (label) label.textContent = "Copy";
          }, 2000);
        } catch {
          window.location.href = `mailto:${RECIPIENT_EMAIL}`;
        }
      });
    }

    // Save vCard (.vcf) (#32)
    document.getElementById("save-vcard-btn")?.addEventListener("click", () => {
      const vcard = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        "N:Bisht;Shashank;;;",
        "FN:Shashank Bisht",
        "TITLE:BCA Graduate & Software Developer (GEHU)",
        "TEL;TYPE=CELL:+919528080409",
        "EMAIL;TYPE=INTERNET:code.Shashankbisht764764@gmail.com",
        "ADR;TYPE=HOME:;;Haldwani;Uttarakhand;;India",
        `URL:${PORTFOLIO_URL}`,
        "END:VCARD",
      ].join("\n");
      const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "Shashank_Bisht.vcf";
      a.click();
      URL.revokeObjectURL(a.href);
      if (window.PortfolioToast) window.PortfolioToast.show("Contact card (.vcf) downloaded!", "success");
    });

    // QR Code Share Popup — Offline SVG QR (#31)
    document.getElementById("qr-share-btn")?.addEventListener("click", () => {
      let modal = document.getElementById("qr-modal-backdrop");
      const qrSvg = window.PortfolioQR
        ? window.PortfolioQR.renderSvg(PORTFOLIO_URL, 210)
        : `<div style="padding:1.25rem;border:1px solid var(--color-border);border-radius:12px;margin:0 auto 1rem;"><code>${PORTFOLIO_URL}</code></div>`;
      if (!modal) {
        modal = document.createElement("div");
        modal.className = "portfolio-modal-backdrop";
        modal.id = "qr-modal-backdrop";
        modal.innerHTML = `
          <div class="portfolio-modal" style="max-width:380px;text-align:center;">
            <div class="modal-header">
              <h2 class="modal-title">Scan Portfolio QR</h2>
              <button type="button" class="modal-close-btn" data-close-qr aria-label="Close QR modal"><i data-lucide="x"></i></button>
            </div>
            <div id="qr-svg-wrap">${qrSvg}</div>
            <p style="font-size:0.84rem;color:var(--color-text-secondary);margin-bottom:0.8rem;">${PORTFOLIO_URL}</p>
            <button type="button" class="btn btn-primary" id="qr-copy-url-btn">Copy Portfolio URL</button>
          </div>
        `;
        document.body.appendChild(modal);
        modal.addEventListener("click", (e) => {
          if (e.target === modal || e.target.closest("[data-close-qr]")) modal.classList.remove("open");
        });
        modal.querySelector("#qr-copy-url-btn").addEventListener("click", async () => {
          await fallbackCopy(PORTFOLIO_URL);
          if (window.PortfolioToast) window.PortfolioToast.show("Link copied!", "success");
        });
        if (window.lucide) lucide.createIcons({ nodes: [modal] });
      } else {
        const wrap = modal.querySelector("#qr-svg-wrap");
        if (wrap) wrap.innerHTML = qrSvg;
      }
      modal.classList.add("open");
    });

    // Direct Gmail Compose Helper (#92)
    document.getElementById("gmail-compose-btn")?.addEventListener("click", () => {
      const subject = document.getElementById("subject")?.value.trim() || "Portfolio Inquiry";
      const body = document.getElementById("message")?.value.trim() || "Hi Shashank,\n\n";
      const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(RECIPIENT_EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });

    // Subject Presets & Recruiter Templates (#87, #15)
    const subjectInput = document.getElementById("subject");
    const msgInput = document.getElementById("message");
    const templates = {
      "Job Opportunity": "Hi Shashank, we came across your portfolio and would like to discuss a Software Developer opportunity with our team.",
      "Internship Role": "Hi Shashank, we're hiring MCA / Full Stack interns and would love to invite you to share your availability.",
      "Freelance Project": "Hi Shashank, we have a web development project and would like to discuss scope and timelines.",
    };

    document.querySelectorAll(".preset-chip[data-subject]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const val = chip.getAttribute("data-subject");
        if (subjectInput) subjectInput.value = val;
        if (msgInput && !msgInput.value.trim() && templates[val]) {
          msgInput.value = templates[val];
          msgInput.dispatchEvent(new Event("input"));
        }
        document.querySelectorAll(".preset-chip[data-subject]").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
      });
    });

    document.querySelectorAll(".referral-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll(".referral-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
      });
    });

    // Guided Inquiry Mode Toggle (#34)
    document.querySelectorAll("[data-inquiry-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-inquiry-mode]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const panel = document.getElementById("inquiry-mode-panel");
        if (panel) panel.style.display = btn.getAttribute("data-inquiry-mode") === "brief" ? "block" : "none";
      });
    });

    // Character counter (#6)
    const counter = document.getElementById("message-char-counter");
    if (msgInput && counter) {
      const maxLen = parseInt(msgInput.getAttribute("maxlength") || "1000", 10);
      const updateCounter = () => {
        const len = msgInput.value.length;
        counter.textContent = `${len} / ${maxLen}`;
        counter.classList.toggle("near-limit", len > maxLen * 0.85);
      };
      msgInput.addEventListener("input", updateCounter);
      updateCounter();
    }
  }

  // ---------- Hero Interactive Terminal (Themes, Tab Autocomplete, History, Control, Game) (#77-#80, #85) ----------
  function initHeroTerminal() {
    const termBox = document.getElementById("hero-terminal-card");
    const output = document.getElementById("hero-terminal-output");
    const input = document.getElementById("hero-terminal-input");
    const chips = document.querySelectorAll(".terminal-chip[data-term-cmd]");
    if (!output || !input) return;

    const history = [];
    let histIdx = -1;
    const allCommands = ["help", "whoami", "skills", "projects", "contact", "resume", "hire", "matrix", "game", "theme", "open", "clear"];

    const responses = {
      help: "Commands: whoami, skills, projects, contact, resume, theme [indigo|rose|emerald|cyan|amber], open [projects|skills|contact], matrix, hire, game, clear",
      whoami: "Shashank Bisht — BCA Graduate (Graphic Era Hill University, CGPA 7.50) • Haldwani, Uttarakhand.",
      skills: "HTML5, CSS, JS, C, C++, Python, Java, MySQL, TensorFlow/Keras, scikit-learn, OpenCV, Git.",
      projects: "Weather Forecast App, Online Ticket Booking (C++), AI Marine Debris Detection, AI Phishing Detection.",
      contact: `Email: code.Shashankbisht764764@gmail.com | Phone: +91 9528080409 | GitHub: github.com/shashank216A`,
    };

    function appendLine(cmd, replyText) {
      const l = document.createElement("div");
      l.innerHTML = `<span class="term-cmd">$ </span>`;
      const cSpan = document.createElement("span");
      cSpan.className = "term-cmd";
      cSpan.textContent = cmd;
      l.appendChild(cSpan);
      output.appendChild(l);
      if (replyText) {
        const r = document.createElement("div");
        r.textContent = replyText;
        output.appendChild(r);
      }
      output.scrollTop = output.scrollHeight;
    }

    function openMiniGame() {
      let modal = document.getElementById("terminal-game-modal");
      if (!modal) {
        modal = document.createElement("div");
        modal.className = "portfolio-modal-backdrop";
        modal.id = "terminal-game-modal";
        modal.innerHTML = `
          <div class="portfolio-modal" style="max-width:480px;">
            <div class="modal-header">
              <h2 class="modal-title">Dev Typing Speed Mini-Game</h2>
              <button type="button" class="modal-close-btn" data-close-game aria-label="Close game"><i data-lucide="x"></i></button>
            </div>
            <p style="font-size:0.86rem;color:var(--color-text-secondary);margin-bottom:0.75rem;">Type the snippet below as fast as you can:</p>
            <code id="game-target" style="display:block;padding:0.75rem;border-radius:8px;background:var(--color-bg);border:1px solid var(--color-border);margin-bottom:0.75rem;">const dev = "Shashank Bisht";</code>
            <input type="text" id="game-input" class="form-input" placeholder="Start typing here..." autocomplete="off" />
            <div id="game-status" style="margin-top:0.75rem;font-size:0.9rem;color:var(--color-accent);font-weight:600;"></div>
          </div>
        `;
        document.body.appendChild(modal);
        modal.addEventListener("click", (e) => {
          if (e.target === modal || e.target.closest("[data-close-game]")) modal.classList.remove("open");
        });
        if (window.lucide) lucide.createIcons({ nodes: [modal] });
      }
      const gInput = modal.querySelector("#game-input");
      const gTarget = modal.querySelector("#game-target").textContent;
      const gStatus = modal.querySelector("#game-status");
      let start = 0;
      gInput.value = "";
      gStatus.textContent = "Timer starts on first keystroke!";
      gInput.oninput = () => {
        if (!start) start = Date.now();
        if (gInput.value === gTarget) {
          const secs = ((Date.now() - start) / 1000).toFixed(2);
          gStatus.textContent = `Completed in ${secs}s!`;
          launchConfetti();
        }
      };
      modal.classList.add("open");
      setTimeout(() => gInput.focus(), 50);
    }

    function runCommand(raw) {
      const trimmed = raw.trim();
      if (!trimmed) return;
      history.unshift(trimmed);
      histIdx = -1;

      const parts = trimmed.toLowerCase().split(/\s+/);
      const cmd = parts[0];
      const arg = parts[1] || "";

      if (cmd === "clear") {
        output.innerHTML = "";
        return;
      }
      if (cmd === "hire") {
        appendLine(trimmed, "Awesome! Launching celebration & jumping to Contact...");
        launchConfetti();
        document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      if (cmd === "matrix") {
        termBox?.setAttribute("data-term-theme", "matrix");
        appendLine(trimmed, "Matrix mode activated.");
        return;
      }
      if (cmd === "resume") {
        appendLine(trimmed, "Opening Resume Viewer...");
        window.PortfolioResume?.open();
        return;
      }
      if (cmd === "game") {
        appendLine(trimmed, "Launching Typing Speed mini-game...");
        openMiniGame();
        return;
      }
      if (cmd === "theme" && arg) {
        const btn = document.querySelector(`.accent-option[data-accent-choice="${arg}"]`);
        if (btn) {
          btn.click();
          appendLine(trimmed, `Accent theme switched to ${arg}.`);
        } else {
          appendLine(trimmed, "Try: theme indigo | emerald | cyan | rose | amber");
        }
        return;
      }
      if (cmd === "open" && arg) {
        if (arg === "projects" || arg === "skills") {
          window.location.href = `${arg}.html`;
        } else {
          document.getElementById(arg)?.scrollIntoView({ behavior: "smooth" });
        }
        appendLine(trimmed, `Navigating to ${arg}...`);
        return;
      }

      appendLine(trimmed, responses[cmd] || `Unknown command "${cmd}". Type "help".`);
    }

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        runCommand(input.value);
        input.value = "";
      } else if (e.key === "Tab") {
        e.preventDefault();
        const cur = input.value.trim().toLowerCase();
        const match = allCommands.find((c) => c.startsWith(cur));
        if (match) input.value = match;
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (history.length > 0) {
          histIdx = Math.min(history.length - 1, histIdx + 1);
          input.value = history[histIdx];
        }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (histIdx > 0) {
          histIdx--;
          input.value = history[histIdx];
        } else {
          histIdx = -1;
          input.value = "";
        }
      }
    });

    chips.forEach((chip) => {
      chip.addEventListener("click", () => runCommand(chip.getAttribute("data-term-cmd") || ""));
    });

    document.getElementById("term-theme-select")?.addEventListener("change", (e) => {
      const val = e.target.value;
      if (val === "default") termBox?.removeAttribute("data-term-theme");
      else termBox?.setAttribute("data-term-theme", val);
    });
  }

  function init() {
    if (window.lucide) lucide.createIcons();
    initTyping();
    initScrollReveal();
    initGreetingBadge();
    initContactTools();
    initHeroTerminal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
