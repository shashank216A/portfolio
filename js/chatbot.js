/* ==========================================================================
   Shashank Bisht Portfolio AI Assistant Chatbot
   Client-side smart assistant trained on Shashank's real resume, projects,
   skills, education, and live GitHub stats.
   ========================================================================== */

(function () {
  const HISTORY_KEY = "portfolio_chatbot_history_v1";
  const SEEN_KEY = "portfolio_chatbot_seen";

  const PROFILE = {
    name: "Shashank Bisht",
    email: "code.Shashankbisht764764@gmail.com",
    phone: "+91 9528080409",
    location: "Haldwani, Uttarakhand, India",
    github: "https://github.com/shashank216A",
    portfolio: "https://shashank216A.github.io/portfolio/",
    college: "Graphic Era Hill University",
    degree: "Bachelor of Computer Applications (BCA)",
    duration: "Aug 2023 – May 2026",
    cgpa: "7.50",
  };

  function getReply(rawText) {
    const q = rawText.toLowerCase().trim();

    if (/^(hi|hello|hey|namaste|hii|hola)\b/.test(q)) {
      return {
        text: `Hi! I'm Shashank's portfolio assistant. Ask me about his education, projects, AI/ML & coding skills, resume, or contact details!`,
        actions: [
          { label: "View Projects", type: "nav", target: "#projects", fallback: "projects.html" },
          { label: "Open Resume", type: "resume" },
        ],
      };
    }

    if (/(theme|dark mode|light mode|color)/.test(q)) {
      const btn = document.getElementById("theme-toggle");
      if (q.includes("toggle") || q.includes("switch") || q.includes("change") || q.includes("dark") || q.includes("light")) {
        btn?.click();
        return {
          text: "Done! I've switched the theme for you. You can also try 5 accent colors from the palette button in the top bar.",
        };
      }
    }

    if (/(who|about|intro|kaun|shashank|bio|tell me)/.test(q)) {
      return {
        text: `${PROFILE.name} is a ${PROFILE.degree} graduate from ${PROFILE.college} (CGPA: ${PROFILE.cgpa}), based in ${PROFILE.location}. He builds responsive web apps, C++ data-structure systems, and Python AI/ML models.`,
        actions: [
          { label: "Go to About", type: "nav", target: "#about", fallback: "index.html#about" },
          { label: "Open Resume", type: "resume" },
        ],
      };
    }

    if (/(educat|college|univ|degree|bca|cgpa|grade|padhai|study|gehu)/.test(q)) {
      return {
        text: `Shashank completed his ${PROFILE.degree} at ${PROFILE.college} (${PROFILE.duration}) with a CGPA of ${PROFILE.cgpa}. Key coursework: DSA, OOP, Operating Systems, DBMS, Computer Networks, REST APIs, and Generative AI.`,
        actions: [{ label: "View Education", type: "nav", target: "#education", fallback: "index.html#education" }],
      };
    }

    if (/(weather|forecast)/.test(q)) {
      return {
        text: `Weather Forecast Application: Built with HTML5, CSS3, JavaScript, and a live Weather API to display real-time weather conditions responsively.`,
        actions: [{ label: "Open Case Study", type: "url", target: "project-detail.html?id=weather-forecast" }],
      };
    }

    if (/(ticket|booking|c\+\+|cpp|linked list)/.test(q)) {
      return {
        text: `Online Ticket Booking System: Built in C++ using linked lists and file handling for ticket reservation, cancellation, and passenger management.`,
        actions: [{ label: "Open Case Study", type: "url", target: "project-detail.html?id=online-ticket-booking" }],
      };
    }

    if (/(marine|debris|cnn|opencv|tensorflow|keras)/.test(q)) {
      return {
        text: `AI-Based Marine Debris Detection: A CNN-based image classification system developed with Python, TensorFlow/Keras, and OpenCV as an academic team project.`,
        actions: [{ label: "Open Case Study", type: "url", target: "project-detail.html?id=marine-debris-ai" }],
      };
    }

    if (/(phishing|scikit|ml|email alert)/.test(q)) {
      return {
        text: `AI-Powered Phishing Email Detection Alert System: A machine learning phishing classifier built with Python and scikit-learn featuring automated email alerts.`,
        actions: [{ label: "Open Case Study", type: "url", target: "project-detail.html?id=phishing-detection-ai" }],
      };
    }

    if (/(project|work|portfolio|built|banaya|kya banaya)/.test(q)) {
      const ghCount = window.PortfolioGitHub?.profile?.publicRepos;
      const ghNote = ghCount ? ` (plus ${ghCount} public repos synced from GitHub @shashank216A)` : "";
      return {
        text: `Shashank's featured projects${ghNote}:\n1) Weather Forecast App (HTML/CSS/JS + API)\n2) Online Ticket Booking System (C++ Linked Lists)\n3) AI-Based Marine Debris Detection (Python/TensorFlow)\n4) AI-Powered Phishing Email Detection (Python/scikit-learn)`,
        actions: [
          { label: "Browse All Projects", type: "url", target: "projects.html" },
          { label: "GitHub Profile", type: "external", target: PROFILE.github },
        ],
      };
    }

    if (/(skill|tech|stack|language|python|java|sql|mysql|ai|kya aata)/.test(q)) {
      return {
        text: `Technical Skills:\n• Languages: HTML5, CSS, JavaScript, C, C++, Python, Java\n• Database: MySQL\n• AI/ML: TensorFlow/Keras, scikit-learn, OpenCV, Generative AI\n• Core CS & Tools: DSA, OOP, OS, DBMS, Computer Network, REST APIs, Git, GitHub, VS Code`,
        actions: [{ label: "Open Skills Page", type: "url", target: "skills.html" }],
      };
    }

    if (/(experi|intern|leader|mentor|team|club|achiev|cert|contest|workshop)/.test(q)) {
      return {
        text: `Experience & Leadership (2023–2026):\n• Student Developer & DSA Peer Mentor at Graphic Era Hill University (code reviews, debugging, competitive programming help)\n• Team Member on AI Marine Debris Detection\n• Participated in University Coding Club Contest, Group Discussions, Mock Interviews & Technical Workshops.`,
      };
    }

    if (/(resume|cv|pdf|download)/.test(q)) {
      return {
        text: `You can view Shashank's formatted resume and save it as a PDF right here, or download the Markdown copy.`,
        actions: [
          { label: "Open Resume / Save PDF", type: "resume" },
          { label: "Download (.md)", type: "url", target: "assets/resume/resume.md" },
        ],
      };
    }

    if (/(contact|email|mail|phone|call|number|hire|reach|haldwani|location|address)/.test(q)) {
      return {
        text: `You can reach Shashank directly:\n• Email: ${PROFILE.email}\n• Phone: ${PROFILE.phone}\n• Location: ${PROFILE.location}\n• GitHub: github.com/shashank216A`,
        actions: [
          { label: "Copy Email", type: "copyEmail" },
          { label: "Contact Form", type: "nav", target: "#contact", fallback: "index.html#contact" },
          { label: "Save Contact (.vcf)", type: "vcard" },
        ],
      };
    }

    if (/(github|repo|git)/.test(q)) {
      return {
        text: `Shashank's GitHub is @shashank216A. This portfolio automatically syncs his public repositories and activity heatmap!`,
        actions: [{ label: "Open GitHub", type: "external", target: PROFILE.github }],
      };
    }

    if (/(hobby|hobbies|interest|spoken|hindi|english|cricket|book)/.test(q)) {
      return {
        text: `Languages: English & Hindi.\nInterests: Non-fiction books, crime investigation, learning new tech, traveling, music, and cricket!`,
      };
    }

    if (/(thank|thanks|bye|ok|nice|cool|good|mast|shukriya)/.test(q)) {
      return {
        text: `You're welcome! Feel free to send a message via the Contact form if you'd like to connect with Shashank.`,
        actions: [{ label: "Go to Contact", type: "nav", target: "#contact", fallback: "index.html#contact" }],
      };
    }

    return {
      text: `I can tell you about Shashank's Education (BCA, CGPA 7.50), Projects (Web, C++, AI/ML), Technical Skills, Achievements, Resume, or Contact details. Try clicking a quick topic below!`,
      actions: [
        { label: "Projects", type: "nav", target: "#projects", fallback: "projects.html" },
        { label: "Contact Info", type: "nav", target: "#contact", fallback: "index.html#contact" },
      ],
    };
  }

  function loadHistory() {
    try {
      const h = JSON.parse(sessionStorage.getItem(HISTORY_KEY) || "[]");
      return Array.isArray(h) ? h : [];
    } catch {
      return [];
    }
  }

  function saveHistory(list) {
    try {
      sessionStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(-24)));
    } catch {}
  }

  function initChatbot() {
    if (document.getElementById("chatbot-launcher")) return;

    const launcher = document.createElement("button");
    launcher.type = "button";
    launcher.className = "chatbot-launcher";
    launcher.id = "chatbot-launcher";
    launcher.setAttribute("aria-label", "Open portfolio assistant chat");
    launcher.title = "Chat with Shashank's Assistant";
    const unseen = sessionStorage.getItem(SEEN_KEY) !== "1";
    launcher.innerHTML = `<i data-lucide="message-circle"></i>${unseen ? '<span class="chatbot-badge" id="chatbot-badge">1</span>' : ""}`;

    const win = document.createElement("section");
    win.className = "chatbot-window";
    win.id = "chatbot-window";
    win.setAttribute("aria-label", "Portfolio Assistant Chat");
    win.innerHTML = `
      <div class="chatbot-header">
        <div class="chatbot-header-info">
          <div class="chatbot-avatar">SB</div>
          <div>
            <div class="chatbot-title">Shashank's Assistant</div>
            <div class="chatbot-subtitle">Online &bull; Ask about skills, projects &amp; CV</div>
          </div>
        </div>
        <div class="chatbot-header-actions">
          <button type="button" class="chatbot-hdr-btn" id="chatbot-clear-btn" title="Clear chat" aria-label="Clear chat"><i data-lucide="trash-2"></i></button>
          <button type="button" class="chatbot-hdr-btn" id="chatbot-close-btn" title="Close chat" aria-label="Close chat"><i data-lucide="x"></i></button>
        </div>
      </div>
      <div class="chatbot-messages" id="chatbot-messages"></div>
      <div class="chatbot-suggestions" id="chatbot-suggestions">
        <button type="button" class="preset-chip" data-chat-q="About Shashank">About</button>
        <button type="button" class="preset-chip" data-chat-q="Projects">Projects</button>
        <button type="button" class="preset-chip" data-chat-q="Skills">Skills</button>
        <button type="button" class="preset-chip" data-chat-q="Education & CGPA">Education</button>
        <button type="button" class="preset-chip" data-chat-q="Resume">Resume</button>
        <button type="button" class="preset-chip" data-chat-q="Contact Info">Contact</button>
      </div>
      <form class="chatbot-input-row" id="chatbot-form">
        <input type="text" class="chatbot-input" id="chatbot-input" placeholder="Ask anything about Shashank..." autocomplete="off" />
        <button type="submit" class="chatbot-send-btn" aria-label="Send message"><i data-lucide="send"></i></button>
      </form>
    `;

    document.body.appendChild(launcher);
    document.body.appendChild(win);

    const msgBox = win.querySelector("#chatbot-messages");
    const form = win.querySelector("#chatbot-form");
    const input = win.querySelector("#chatbot-input");

    function handleAction(act) {
      if (act.type === "resume") {
        window.PortfolioResume?.open();
      } else if (act.type === "copyEmail") {
        navigator.clipboard.writeText(PROFILE.email).catch(() => {});
        window.PortfolioToast?.show("Email copied: " + PROFILE.email, "success");
      } else if (act.type === "vcard") {
        document.getElementById("save-vcard-btn")?.click();
      } else if (act.type === "external") {
        window.open(act.target, "_blank", "noopener,noreferrer");
      } else if (act.type === "url") {
        window.location.href = act.target;
      } else if (act.type === "nav") {
        const el = document.querySelector(act.target);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        } else {
          window.location.href = act.fallback || "index.html";
        }
      }
    }

    function appendMessage(role, text, actions, persist = true) {
      const div = document.createElement("div");
      div.className = `chat-msg ${role}`;
      const p = document.createElement("div");
      p.style.whiteSpace = "pre-line";
      p.textContent = text;
      div.appendChild(p);

      if (Array.isArray(actions) && actions.length > 0) {
        const actWrap = document.createElement("div");
        actWrap.className = "chat-msg-actions";
        actions.forEach((act) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "chat-action-btn";
          b.textContent = act.label;
          b.addEventListener("click", () => handleAction(act));
          actWrap.appendChild(b);
        });
        div.appendChild(actWrap);
      }

      msgBox.appendChild(div);
      msgBox.scrollTop = msgBox.scrollHeight;

      if (persist) {
        const hist = loadHistory();
        hist.push({ role, text, actions: actions || [] });
        saveHistory(hist);
      }
    }

    function renderInitial() {
      msgBox.innerHTML = "";
      const hist = loadHistory();
      if (hist.length === 0) {
        appendMessage(
          "bot",
          "Hi! I'm Shashank's portfolio assistant. Ask me about his BCA education, AI/ML & web projects, skills, or contact info!",
          [
            { label: "Projects", type: "nav", target: "#projects", fallback: "projects.html" },
            { label: "Open Resume", type: "resume" },
          ],
          false
        );
      } else {
        hist.forEach((m) => appendMessage(m.role, m.text, m.actions, false));
      }
    }

    function sendUserQuery(text) {
      const clean = text.trim();
      if (!clean) return;
      appendMessage("user", clean);

      const typing = document.createElement("div");
      typing.className = "chat-msg bot";
      typing.textContent = "...";
      msgBox.appendChild(typing);
      msgBox.scrollTop = msgBox.scrollHeight;

      setTimeout(() => {
        typing.remove();
        const reply = getReply(clean);
        appendMessage("bot", reply.text, reply.actions);
      }, 280);
    }

    renderInitial();

    launcher.addEventListener("click", () => {
      const open = win.classList.toggle("open");
      if (open) {
        sessionStorage.setItem(SEEN_KEY, "1");
        document.getElementById("chatbot-badge")?.remove();
        setTimeout(() => input.focus(), 60);
      }
    });

    win.querySelector("#chatbot-close-btn").addEventListener("click", () => {
      win.classList.remove("open");
    });

    win.querySelector("#chatbot-clear-btn").addEventListener("click", () => {
      sessionStorage.removeItem(HISTORY_KEY);
      renderInitial();
    });

    win.querySelectorAll("[data-chat-q]").forEach((chip) => {
      chip.addEventListener("click", () => {
        sendUserQuery(chip.getAttribute("data-chat-q") || "");
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = input.value;
      input.value = "";
      sendUserQuery(val);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && win.classList.contains("open")) {
        win.classList.remove("open");
      }
    });

    if (window.lucide) lucide.createIcons({ nodes: [launcher, win] });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initChatbot);
  } else {
    initChatbot();
  }
})();
