/* ==========================================================================
   Main — contact form validation, scroll reveal animations, Lucide icons
   ========================================================================== */

(function () {
  const contactForm = document.getElementById("contact-form");
  const formMessage = document.getElementById("form-message");
  const submitBtn = document.getElementById("form-submit-btn");
  const btnText = document.querySelector(".btn-text");
  const btnLoading = document.querySelector(".btn-loading");

  // ---------- Contact form validation ----------
  function validateForm(form) {
    const errors = {};

    const name = form.elements["name"];
    const email = form.elements["email"];
    const message = form.elements["message"];

    // Name
    if (!name.value.trim()) {
      errors.name = "Please enter your full name.";
    } else if (name.value.trim().length < 2) {
      errors.name = "Name must be at least 2 characters.";
    }

    // Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.value.trim()) {
      errors.email = "Please enter your email address.";
    } else if (!emailRegex.test(email.value.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    // Message
    if (!message.value.trim()) {
      errors.message = "Please enter a message.";
    } else if (message.value.trim().length < 10) {
      errors.message = "Message must be at least 10 characters.";
    }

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
    ["name", "email", "message"].forEach((id) => {
      showFieldError(id, "");
    });
  }

  function showFormMessage(text, type) {
    if (!formMessage) return;
    formMessage.textContent = text;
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

  if (contactForm) {
    contactForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      clearFieldErrors();
      hideFormMessage();

      const errors = validateForm(this);

      if (Object.keys(errors).length > 0) {
        Object.entries(errors).forEach(([field, message]) => {
          showFieldError(field, message);
        });
        const firstInvalid = Object.keys(errors)[0];
        const el = document.getElementById(firstInvalid);
        if (el) el.focus();
        return;
      }

      const recipientEmail = "shashankbisht764764@gmail.com";
      const senderName = this.elements["name"].value.trim();
      const senderEmail = this.elements["email"].value.trim();
      const subject = (this.elements["subject"] && this.elements["subject"].value.trim()) || "New Portfolio Message";
      const messageText = this.elements["message"].value.trim();

      setSubmitting(true);

      try {
        const endpoint =
          this.getAttribute("action") ||
          `https://formsubmit.co/ajax/${recipientEmail}`;

        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: senderName,
            email: senderEmail,
            subject: subject,
            message: messageText,
            _subject: `Portfolio Contact: ${subject}`,
            _replyto: senderEmail,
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

        showFormMessage(
          "Message sent to Shashank Bisht (shashankbisht764764@gmail.com). Thank you for reaching out!",
          "success"
        );
        contactForm.reset();
      } catch (err) {
        const mailtoUrl =
          `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}` +
          `&body=${encodeURIComponent(`From: ${senderName} (${senderEmail})\n\n${messageText}`)}`;

        if (formMessage) {
          if (err && err.isActivation) {
            formMessage.innerHTML =
              `One-time setup needed: check <strong>${recipientEmail}</strong> (and Spam folder) and click <strong>"Activate Form"</strong> in the email from FormSubmit, then send again. ` +
              `<a href="${mailtoUrl}" style="color:inherit;text-decoration:underline;font-weight:600;">Or click here to send via your email app</a>.`;
          } else {
            formMessage.innerHTML =
              `Could not send automatically right now. ` +
              `<a href="${mailtoUrl}" style="color:inherit;text-decoration:underline;font-weight:600;">Click here to send via your email app</a>.`;
          }
          formMessage.className = "form-message error";
          formMessage.setAttribute("aria-hidden", "false");
        }
      } finally {
        setSubmitting(false);
      }
    });

    // Clear errors on input
    contactForm.addEventListener("input", function (e) {
      if (e.target.id in { name: 1, email: 1, message: 1 }) {
        showFieldError(e.target.id, "");
      }
    });
  }

  // ---------- Animated typing text ----------
  function initTyping() {
    const typingEl = document.getElementById("hero-typing");
    if (!typingEl) return;

    const roles = ["Software Developer", "Web Developer", "MCA Student"];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 60;

    function type() {
      const currentRole = roles[roleIndex];

      if (isDeleting) {
        typingEl.textContent = currentRole.substring(0, charIndex - 1);
        charIndex--;
        typeSpeed = 30;
      } else {
        typingEl.textContent = currentRole.substring(0, charIndex + 1);
        charIndex++;
        typeSpeed = 60;
      }

      if (!isDeleting && charIndex === currentRole.length) {
        typeSpeed = 2000; // pause at end
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        typeSpeed = 500; // pause before next word
      }

      setTimeout(type, typeSpeed);
    }

    setTimeout(type, 500);
  }

  // ---------- Scroll reveal animations ----------
  function initScrollReveal() {
    const revealElements = document.querySelectorAll(".reveal");

    const observerOptions = {
      root: null,
      rootMargin: "0px 0px -10% 0px",
      threshold: 0.1,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    revealElements.forEach((el) => observer.observe(el));
  }

  // ---------- Lucide icons ----------
  function initIcons() {
    if (window.lucide) {
      lucide.createIcons();
    }
  }

  // ---------- Copy email button ----------
  function initCopyEmail() {
    const copyBtn = document.getElementById("copy-email-btn");
    if (!copyBtn) return;

    copyBtn.addEventListener("click", async function () {
      const email = this.getAttribute("data-email") || "shashankbisht764764@gmail.com";
      const label = this.querySelector("span");
      try {
        await navigator.clipboard.writeText(email);
        if (label) label.textContent = "Copied!";
        setTimeout(() => {
          if (label) label.textContent = "Copy";
        }, 2000);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  // ---------- Init ----------
  function init() {
    initIcons();
    initTyping();
    initScrollReveal();
    initCopyEmail();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
