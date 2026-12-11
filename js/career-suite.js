/* ==========================================================================
   Career, Skills Matrix, Playground, Blog, FAQ, Carousel & Guestbook Suite
   ========================================================================== */

(function () {
  const GUESTBOOK_KEY = "portfolio_guestbook_notes";

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text || "");
    return div.innerHTML;
  }

  // ---------- 1. About Enhancements (TL;DR, Roadmap, Standards, Counters) ----------
  function enhanceAboutSection() {
    const aboutSec = document.getElementById("about");
    if (!aboutSec) return;

    const lead = aboutSec.querySelector(".about-lead");
    if (lead && !lead.dataset.tldrReady) {
      lead.dataset.tldrReady = "true";
      const fullText = lead.innerHTML;
      const shortText =
        '<span class="quote-mark">“</span>BCA Graduate from Graphic Era Hill University (CGPA: 7.50) building Web, C++, and Python AI/ML applications.';

      const toggleWrap = document.createElement("div");
      toggleWrap.style.marginBottom = "var(--space-3)";
      toggleWrap.innerHTML = `
        <button type="button" class="skills-filter-btn active" data-bio="full" style="padding:0.25rem 0.75rem;font-size:0.78rem;">Full Story</button>
        <button type="button" class="skills-filter-btn" data-bio="short" style="padding:0.25rem 0.75rem;font-size:0.78rem;">Recruiter TL;DR</button>
      `;
      lead.parentNode.insertBefore(toggleWrap, lead);

      toggleWrap.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-bio]");
        if (!btn) return;
        toggleWrap.querySelectorAll("[data-bio]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        lead.innerHTML = btn.getAttribute("data-bio") === "short" ? shortText : fullText;
      });
    }

    const container = aboutSec.querySelector(".container");
    if (!container || document.getElementById("about-extras-suite")) return;

    const extras = document.createElement("div");
    extras.id = "about-extras-suite";
    extras.innerHTML = `
      <!-- Career Roadmap (#68) -->
      <div class="roadmap-bar">
        <div class="roadmap-step">
          <div class="roadmap-step-tag">2023 &bull; Started</div>
          <h4 style="margin:0.35rem 0;">BCA at GEHU</h4>
          <p style="font-size:0.84rem;color:var(--color-text-secondary);">Core programming in C, C++, Java, Python &amp; DBMS</p>
        </div>
        <div class="roadmap-step">
          <div class="roadmap-step-tag">2024–2025 &bull; Built</div>
          <h4 style="margin:0.35rem 0;">Web, C++ &amp; AI/ML</h4>
          <p style="font-size:0.84rem;color:var(--color-text-secondary);">Weather App, C++ Ticket Booking &amp; TensorFlow/scikit-learn models</p>
        </div>
        <div class="roadmap-step current">
          <div class="roadmap-step-tag">May 2026 &bull; Graduated</div>
          <h4 style="margin:0.35rem 0;">BCA (CGPA 7.50)</h4>
          <p style="font-size:0.84rem;color:var(--color-text-secondary);">DSA Peer Mentor, Code Reviewer &amp; Graphic Era Hill University</p>
        </div>
        <div class="roadmap-step">
          <div class="roadmap-step-tag">Next &bull; Target</div>
          <h4 style="margin:0.35rem 0;">Software Engineer</h4>
          <p style="font-size:0.84rem;color:var(--color-text-secondary);">Shipping production web &amp; AI-powered software</p>
        </div>
      </div>

      <!-- Engineering Standards & Coding Profiles (#63, #64, #67, #70) -->
      <div class="radar-matrix-grid" style="margin-top:var(--space-8);">
        <div class="insight-card">
          <h3 class="insight-card-title"><i data-lucide="shield-check"></i> Engineering Standards</h3>
          <div class="project-tech">
            <span class="tech-chip">Semantic HTML5</span>
            <span class="tech-chip">Accessible WCAG UX</span>
            <span class="tech-chip">RESTful Architecture</span>
            <span class="tech-chip">Responsive Mobile-First</span>
            <span class="tech-chip">Clean Git Workflow</span>
          </div>
          <p style="font-size:0.84rem;color:var(--color-text-secondary);margin-top:var(--space-3);">
            Fun Stats: <strong>6+</strong> Showcase Projects &bull; <strong>4</strong> Certifications &bull; Continuous Daily Learning
          </p>
        </div>

        <div class="insight-card">
          <h3 class="insight-card-title"><i data-lucide="code-2"></i> Coding &amp; Academic Profiles</h3>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
            <a href="https://github.com/shashank216A" target="_blank" rel="noopener noreferrer" class="btn btn-outline" style="padding:0.4rem 0.9rem;font-size:0.82rem;">
              <i data-lucide="github"></i><span>GitHub (@shashank216A)</span>
            </a>
            <span class="gh-stat-pill"><i data-lucide="book-open"></i> GEHU BCA (CGPA 7.50)</span>
            <span class="gh-stat-pill"><i data-lucide="trophy"></i> University Coding Club</span>
          </div>
        </div>
      </div>
    `;

    container.appendChild(extras);
    if (window.lucide) lucide.createIcons({ nodes: [extras] });
  }

  // ---------- 2. Education View Toggle & Expandable Syllabus (#30, #69) ----------
  function enhanceEducationSection() {
    const eduSec = document.getElementById("education");
    if (!eduSec) return;

    const timeline = eduSec.querySelector(".education-timeline");
    if (timeline && !document.getElementById("edu-view-toggle")) {
      const btnWrap = document.createElement("div");
      btnWrap.id = "edu-view-toggle";
      btnWrap.style.cssText = "display:flex;justify-content:center;gap:0.5rem;margin-bottom:var(--space-6);";
      btnWrap.innerHTML = `
        <button type="button" class="skills-filter-btn active" data-edu-view="timeline">Timeline View</button>
        <button type="button" class="skills-filter-btn" data-edu-view="grid">Compact Cards</button>
      `;
      timeline.parentNode.insertBefore(btnWrap, timeline);

      btnWrap.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-edu-view]");
        if (!btn) return;
        btnWrap.querySelectorAll("[data-edu-view]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const isGrid = btn.getAttribute("data-edu-view") === "grid";
        timeline.style.display = isGrid ? "grid" : "";
        timeline.style.gridTemplateColumns = isGrid ? "repeat(auto-fit, minmax(280px, 1fr))" : "";
        timeline.style.gap = isGrid ? "var(--space-6)" : "";
        timeline.querySelectorAll(".timeline-line, .timeline-marker").forEach((el) => {
          el.style.display = isGrid ? "none" : "";
        });
      });

      const syllabi = [
        [
          "Programming in C, C++ & Core Java",
          "Python Programming & AI/ML Basics",
          "Data Structures & Algorithms (Linked Lists, Trees, Sorting)",
          "Database Management Systems (DBMS & MySQL)",
          "Operating Systems & Computer Networks",
          "Object-Oriented Programming & Software Testing",
        ],
        [
          "HTML5, CSS3 & Responsive JavaScript",
          "Problem Solving & Lab Assignments",
          "DSA Peer Code Reviews & Debugging",
        ],
      ];

      timeline.querySelectorAll(".timeline-content").forEach((content, idx) => {
        const subjects = syllabi[idx] || syllabi[0];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "preset-chip";
        btn.style.marginTop = "var(--space-3)";
        btn.textContent = "Show Coursework Syllabus";

        const box = document.createElement("div");
        box.style.cssText = "display:none;margin-top:var(--space-3);padding:var(--space-3);border-radius:var(--radius-md);background:var(--color-bg);border:1px solid var(--color-border);font-size:0.84rem;color:var(--color-text-secondary);";
        box.innerHTML = `<ul style="padding-left:1.1rem;list-style:disc;">${subjects.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>`;

        btn.addEventListener("click", () => {
          const open = box.style.display === "block";
          box.style.display = open ? "none" : "block";
          btn.textContent = open ? "Show Coursework Syllabus" : "Hide Coursework Syllabus";
        });

        content.appendChild(btn);
        content.appendChild(box);
      });
    }
  }

  // ---------- 3. Skills Radar Chart, Tech-to-Project Matrix & Currently Learning (#23, #60, #61, #65, #66) ----------
  function enhanceSkillsSection() {
    const skillsSec = document.getElementById("skills");
    if (!skillsSec) return;

    // Add hover context tooltips (#65)
    skillsSec.querySelectorAll(".skill-item").forEach((item) => {
      const name = item.querySelector(".skill-name")?.textContent || "Skill";
      const badge = item.querySelector(".skill-badge")?.textContent || "";
      item.title = `${name} (${badge}) — Applied in coursework & portfolio projects`;
    });

    const container = skillsSec.querySelector(".container");
    if (!container || document.getElementById("skills-advanced-suite")) return;

    const matrixData = {
      "Python & AI/ML": ["AI-Based Marine Debris Detection", "AI-Powered Phishing Email Detection"],
      "JavaScript & Web": ["Weather Forecast Application", "DevPortfolio"],
      "C / C++ & DSA": ["Online Ticket Booking System (Linked Lists & File I/O)"],
      "MySQL & DBMS": ["Student Developer Academic Apps", "Core Coursework Systems"],
      "HTML5 & CSS3": ["Weather Forecast Application", "DevPortfolio"],
      "Java": ["Academic OOP & Programming Assignments"],
    };

    const suite = document.createElement("div");
    suite.id = "skills-advanced-suite";
    suite.innerHTML = `
      <div class="radar-matrix-grid">
        <!-- SVG Skill Breakdown Chart (#23) -->
        <div class="insight-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
            <h3 class="insight-card-title" style="margin-bottom:0;"><i data-lucide="radar"></i> Skill Proficiency Radar</h3>
            <button type="button" class="preset-chip" id="print-skills-btn">Print 1-Page Skills</button>
          </div>
          <div class="radar-wrap">
            <svg viewBox="0 0 260 220" width="260" height="220" aria-label="Skill radar chart">
              <polygon points="130,25 215,85 182,185 78,185 45,85" fill="none" stroke="var(--color-border)" stroke-width="1"/>
              <polygon points="130,55 186,95 164,160 96,160 74,95" fill="none" stroke="var(--color-border)" stroke-width="1"/>
              <polygon points="130,38 202,90 170,168 88,165 62,92" fill="var(--color-accent-dim)" stroke="var(--color-accent)" stroke-width="2"/>
              <text x="130" y="16" text-anchor="middle" fill="var(--color-text)" font-size="11" font-weight="600">Frontend (85%)</text>
              <text x="225" y="88" text-anchor="start" fill="var(--color-text)" font-size="11" font-weight="600">Tools (88%)</text>
              <text x="190" y="204" text-anchor="middle" fill="var(--color-text)" font-size="11" font-weight="600">Backend (72%)</text>
              <text x="70" y="204" text-anchor="middle" fill="var(--color-text)" font-size="11" font-weight="600">Database (70%)</text>
              <text x="35" y="88" text-anchor="end" fill="var(--color-text)" font-size="11" font-weight="600">Core JS (80%)</text>
            </svg>
          </div>
        </div>

        <!-- Interactive Tech-to-Project Matrix & Currently Learning (#60, #61) -->
        <div class="insight-card">
          <h3 class="insight-card-title"><i data-lucide="network"></i> Tech-to-Project Matrix</h3>
          <div class="matrix-skills-list" id="matrix-skills-list">
            ${Object.keys(matrixData)
              .map((k, i) => `<button type="button" class="matrix-btn${i === 0 ? " active" : ""}" data-matrix-tech="${escapeHtml(k)}">${escapeHtml(k)}</button>`)
              .join("")}
          </div>
          <div id="matrix-project-output" style="font-size:0.88rem;color:var(--color-text-secondary);min-height:48px;"></div>

          <div style="margin-top:var(--space-5);padding-top:var(--space-4);border-top:1px solid var(--color-border);">
            <h4 style="font-size:0.88rem;margin-bottom:0.6rem;color:var(--color-text);">Core Focus Areas</h4>
            <div style="font-size:0.82rem;color:var(--color-text-secondary);display:flex;flex-direction:column;gap:0.45rem;">
              <div>Generative AI &amp; Applied ML <span style="float:right;color:var(--color-accent);">75%</span></div>
              <div style="height:6px;background:var(--color-bg);border-radius:999px;overflow:hidden;"><div style="width:75%;height:100%;background:var(--gradient-primary);"></div></div>
              <div>Data Structures, Algorithms &amp; REST APIs <span style="float:right;color:var(--color-accent);">80%</span></div>
              <div style="height:6px;background:var(--color-bg);border-radius:999px;overflow:hidden;"><div style="width:80%;height:100%;background:var(--gradient-primary);"></div></div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.appendChild(suite);

    const output = suite.querySelector("#matrix-project-output");
    function showMatrix(tech) {
      const list = matrixData[tech] || [];
      output.innerHTML = `<strong>Projects using ${escapeHtml(tech)}:</strong><ul style="margin-top:0.35rem;padding-left:1.1rem;list-style:disc;">${list.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul>`;
    }
    showMatrix("Python & AI/ML");

    suite.querySelectorAll("[data-matrix-tech]").forEach((btn) => {
      btn.addEventListener("click", () => {
        suite.querySelectorAll("[data-matrix-tech]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        showMatrix(btn.getAttribute("data-matrix-tech"));
      });
    });

    suite.querySelector("#print-skills-btn")?.addEventListener("click", () => {
      document.body.classList.add("printing-skills");
      window.print();
      setTimeout(() => document.body.classList.remove("printing-skills"), 500);
    });

    if (window.lucide) lucide.createIcons({ nodes: [suite] });
  }

  // ---------- 4. Services, Playground, Dev Notes Blog, FAQ, Testimonials & Guestbook ----------
  function injectRecruiterAndContentSections() {
    const contactSec = document.getElementById("contact");
    if (!contactSec || document.getElementById("services")) return;

    const snippets = {
      js: `// Weather API Async Helper (Open-Meteo + Error Handling)\nasync function fetchCityTemp(lat = 29.22, lon = 79.51) {\n  const url = \`https://api.open-meteo.com/v1/forecast?latitude=\${lat}&longitude=\${lon}&current_weather=true\`;\n  const res = await fetch(url);\n  if (!res.ok) throw new Error("Weather service unavailable");\n  const { current_weather } = await res.json();\n  return \`Haldwani: \${current_weather.temperature}°C | Wind: \${current_weather.windspeed} km/h\`;\n}`,
      cpp: `// C++ Singly Linked List Ticket Node (O(1) Insert)\nstruct TicketNode {\n  int seatNo;\n  std::string passenger;\n  TicketNode* next;\n};\nvoid bookSeat(TicketNode*& head, int seat, const std::string& name) {\n  head = new TicketNode{seat, name, head};\n}`,
      python: `# Phishing Email Classifier Pipeline (Python + scikit-learn)\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.linear_model import LogisticRegression\n\nvec = TfidfVectorizer(stop_words="english", max_features=3000)\nX = vec.fit_transform(email_bodies)\nmodel = LogisticRegression().fit(X, labels)`,
      sql: `-- Normalized Ticket Booking Summary Query (MySQL)\nSELECT p.full_name, t.seat_no, t.status, t.booked_at\nFROM passengers p\nJOIN tickets t ON p.passenger_id = t.passenger_id\nWHERE t.status = 'CONFIRMED'\nORDER BY t.booked_at DESC;`,
    };

    const devNotes = [
      {
        title: "CNN Marine Debris Classification with TensorFlow & OpenCV",
        readTime: "4 min read",
        date: "2026",
        summary: "Preprocessing coastal debris imagery with OpenCV resizing, normalization, and convolutional layers in Keras.",
        body: "When building our AI-Based Marine Debris Detection project, consistent image preprocessing made a measurable difference. Resizing images to uniform dimensions, normalizing pixel tensors [0,1], and applying Keras Conv2D + MaxPooling2D layers allowed clean separation across plastic bottles, netting, and organic matter.",
      },
      {
        title: "Managing Ticket Bookings in C++ Using Linked Lists & fstream",
        readTime: "3 min read",
        date: "2025",
        summary: "Dynamic node allocation, O(n) cancellation without dangling pointers, and persisting records to disk.",
        body: "Unlike fixed arrays, singly linked lists allocate ticket nodes dynamically as bookings grow and reclaim memory immediately upon cancellation. Writing serialized passenger records via std::fstream ensures bookings survive restarts cleanly.",
      },
      {
        title: "Detecting Phishing Emails with TF-IDF & Automated Alerts",
        readTime: "3 min read",
        date: "2026",
        summary: "Combining lexical URL inspection and scikit-learn classification with safe SMTP notification workflows.",
        body: "Phishing messages frequently combine urgency triggers, mismatched sender domains, and obfuscated links. Vectorizing subject + body tokens with TF-IDF and pairing a trained scikit-learn classifier with automated email alerts prioritizes high recall while storing credentials safely outside code.",
      },
    ];

    const reviews = [
      {
        quote: "Conducted DSA code reviews and debugging sessions with peers, breaking down linked lists, recursion, and C++ pointer edge cases.",
        author: "Peer Mentorship & DSA Help",
        role: "Graphic Era Hill University (BCA 2023–2026)",
      },
      {
        quote: "Built end-to-end academic & team projects spanning AI Marine Debris Detection (CNN/OpenCV), Phishing Alert ML, and C++ File-Backed Systems.",
        author: "4 Core Technical Projects Shipped",
        role: "Web • C++ Systems • Python AI/ML",
      },
      {
        quote: "Active participant in University Coding Club contests, technical seminars, mock interviews, and group discussions.",
        author: "Campus Technical Activities",
        role: "Coding Contests & Teamwork",
      },
    ];

    const wrapper = document.createElement("div");
    wrapper.id = "career-content-suite";
    wrapper.innerHTML = `
      <!-- Services / What I Build (#24) -->
      <section id="services" class="section" aria-labelledby="services-heading">
        <div class="container">
          <div class="section-header">
            <h2 id="services-heading" class="section-title">What I <span class="section-title-accent">Build</span></h2>
            <div class="section-divider"></div>
            <p class="section-subtitle">Focused areas where I can contribute to your team or project.</p>
          </div>
          <div class="cards-grid-3">
            <article class="feature-card">
              <div class="feature-card-icon"><i data-lucide="layout"></i></div>
              <h3>Responsive Web Apps</h3>
              <p style="font-size:0.9rem;color:var(--color-text-secondary);margin-top:0.5rem;">Clean, responsive interfaces built with HTML5, CSS, JavaScript, and live REST APIs.</p>
            </article>
            <article class="feature-card">
              <div class="feature-card-icon"><i data-lucide="cpu"></i></div>
              <h3>Python &amp; AI / ML Systems</h3>
              <p style="font-size:0.9rem;color:var(--color-text-secondary);margin-top:0.5rem;">Image classification and ML pipelines using Python, TensorFlow/Keras, scikit-learn, and OpenCV.</p>
            </article>
            <article class="feature-card">
              <div class="feature-card-icon"><i data-lucide="database"></i></div>
              <h3>C++ Systems &amp; MySQL</h3>
              <p style="font-size:0.9rem;color:var(--color-text-secondary);margin-top:0.5rem;">Data-structure driven C++ applications (linked lists, file handling) and relational MySQL schemas.</p>
            </article>
          </div>

          <!-- Code Snippet Playground (#27) -->
          <div class="playground-card">
            <div class="playground-header">
              <div class="playground-tabs">
                <button type="button" class="skills-filter-btn active" data-snip="js">JavaScript</button>
                <button type="button" class="skills-filter-btn" data-snip="cpp">C++</button>
                <button type="button" class="skills-filter-btn" data-snip="python">Python AI/ML</button>
                <button type="button" class="skills-filter-btn" data-snip="sql">MySQL</button>
              </div>
              <div style="display:flex;gap:0.4rem;">
                <button type="button" class="preset-chip" id="run-playground-btn">Run Demo</button>
                <button type="button" class="preset-chip" id="copy-playground-btn">Copy Snippet</button>
              </div>
            </div>
            <pre class="playground-pre" id="playground-code"></pre>
            <div id="playground-output" style="display:none;padding:0.75rem 1.25rem;border-top:var(--border-width) solid var(--color-border);font-family:ui-monospace,monospace;font-size:0.82rem;color:var(--color-accent);background:var(--color-surface);"></div>
          </div>
        </div>
      </section>

      <!-- Blog / Dev Notes (#26, #42) -->
      <section id="dev-notes" class="section" style="background:var(--color-surface);" aria-labelledby="notes-heading">
        <div class="container">
          <div class="section-header">
            <h2 id="notes-heading" class="section-title">Dev <span class="section-title-accent">Notes</span></h2>
            <div class="section-divider"></div>
            <p class="section-subtitle">Short engineering notes and lessons learned while building.</p>
          </div>
          <div class="cards-grid-3" id="dev-notes-grid">
            ${devNotes
              .map(
                (n, i) => `
              <article class="feature-card" style="background:var(--color-bg);cursor:pointer;" data-note-idx="${i}">
                <div class="browse-time-badge" style="margin-top:0;margin-bottom:0.5rem;"><i data-lucide="book-open"></i> ${escapeHtml(n.readTime)}</div>
                <h3 style="font-size:1.05rem;">${escapeHtml(n.title)}</h3>
                <p style="font-size:0.88rem;color:var(--color-text-secondary);margin:0.6rem 0 0.8rem;">${escapeHtml(n.summary)}</p>
                <span class="cert-link">Read Article <i data-lucide="arrow-right"></i></span>
              </article>
            `
              )
              .join("")}
          </div>
        </div>
      </section>

      <!-- Reviews Carousel & Guestbook (#29, #81) -->
      <section id="highlights" class="section" aria-labelledby="highlights-heading">
        <div class="container">
          <div class="section-header">
            <h2 id="highlights-heading" class="section-title">Highlights &amp; <span class="section-title-accent">Guestbook</span></h2>
            <div class="section-divider"></div>
            <p class="section-subtitle">Engineering focus highlights and visitor notes.</p>
          </div>

          <div class="carousel-wrap" id="reviews-carousel">
            <p id="carousel-quote" style="font-size:1.08rem;color:var(--color-text);line-height:1.7;"></p>
            <div id="carousel-author" style="margin-top:var(--space-4);font-weight:700;color:var(--color-accent);"></div>
            <div id="carousel-role" style="font-size:0.82rem;color:var(--color-text-muted);"></div>
            <div class="carousel-controls">
              <button type="button" class="mini-icon-btn" id="carousel-prev" aria-label="Previous highlight"><i data-lucide="chevron-left"></i></button>
              <button type="button" class="mini-icon-btn" id="carousel-next" aria-label="Next highlight"><i data-lucide="chevron-right"></i></button>
            </div>
          </div>

          <div style="max-width:780px;margin:var(--space-10) auto 0;">
            <h3 style="margin-bottom:var(--space-3);font-size:1.15rem;">Visitor Guestbook</h3>
            <form id="guestbook-form" style="display:flex;gap:0.6rem;flex-wrap:wrap;">
              <input type="text" id="gb-name" class="form-input" placeholder="Your name" style="flex:1;min-width:150px;" required />
              <input type="text" id="gb-note" class="form-input" placeholder="Leave a quick note or feedback..." style="flex:2;min-width:220px;" required />
              <button type="submit" class="btn btn-primary" style="padding:0.65rem 1.25rem;">Post Note</button>
            </form>
            <div class="guestbook-grid" id="guestbook-grid"></div>
          </div>
        </div>
      </section>

      <!-- Recruiter FAQ (#25) -->
      <section id="faq" class="section" style="background:var(--color-surface);" aria-labelledby="faq-heading">
        <div class="container">
          <div class="section-header">
            <h2 id="faq-heading" class="section-title">Recruiter <span class="section-title-accent">FAQ</span></h2>
            <div class="section-divider"></div>
            <p class="section-subtitle">Quick answers to common hiring &amp; collaboration questions.</p>
          </div>
          <div class="faq-list">
            <div class="faq-item open">
              <button type="button" class="faq-q"><span>What roles are you looking for?</span><i data-lucide="chevron-down"></i></button>
              <div class="faq-a">Software Developer, Web Developer, Python / AI-ML Engineer, and Entry-Level Engineering / Internship roles.</div>
            </div>
            <div class="faq-item">
              <button type="button" class="faq-q"><span>What is your primary tech stack?</span><i data-lucide="chevron-down"></i></button>
              <div class="faq-a">HTML5, CSS, JavaScript, C, C++, Python, Java, MySQL, TensorFlow/Keras, scikit-learn, OpenCV, REST APIs, and Git/GitHub.</div>
            </div>
            <div class="faq-item">
              <button type="button" class="faq-q"><span>What is your education background?</span><i data-lucide="chevron-down"></i></button>
              <div class="faq-a">Bachelor of Computer Applications (BCA) from Graphic Era Hill University (Aug 2023 – May 2026) with 7.50 CGPA.</div>
            </div>
            <div class="faq-item">
              <button type="button" class="faq-q"><span>How can we reach you fastest?</span><i data-lucide="chevron-down"></i></button>
              <div class="faq-a">Email code.Shashankbisht764764@gmail.com, call +91 9528080409, or use the contact form below.</div>
            </div>
          </div>
        </div>
      </section>
    `;

    contactSec.parentNode.insertBefore(wrapper, contactSec);

    // Wire Code Playground
    const codeEl = wrapper.querySelector("#playground-code");
    const runOut = wrapper.querySelector("#playground-output");
    let currentSnip = "js";
    codeEl.textContent = snippets.js;
    wrapper.querySelectorAll("[data-snip]").forEach((btn) => {
      btn.addEventListener("click", () => {
        wrapper.querySelectorAll("[data-snip]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentSnip = btn.getAttribute("data-snip");
        codeEl.textContent = snippets[currentSnip];
        if (runOut) runOut.style.display = "none";
      });
    });
    wrapper.querySelector("#run-playground-btn")?.addEventListener("click", () => {
      const sampleOutputs = {
        js: "Output: Haldwani: 22.4°C | Wind: 6.8 km/h (Live Weather App -> demos/weather.html)",
        cpp: "Output: Linked List: [Seat 104 | Shashank] -> [Seat 101 | Aarav] -> NULL (Demo -> demos/ticket-booking.html)",
        python: "Output: Classification: Phishing Alert Triggered (94.2% risk score -> demos/phishing-detector.html)",
        sql: "Output: 3 confirmed rows returned sorted by booked_at DESC (0.8 ms)",
      };
      if (runOut) {
        runOut.style.display = "block";
        runOut.textContent = sampleOutputs[currentSnip] || "Simulated run complete.";
      }
    });
    wrapper.querySelector("#copy-playground-btn")?.addEventListener("click", async () => {
      await navigator.clipboard.writeText(snippets[currentSnip]).catch(() => {});
      if (window.PortfolioToast) window.PortfolioToast.show("Code snippet copied!", "success");
    });

    // Wire Dev Notes Reader Modal
    wrapper.querySelectorAll("[data-note-idx]").forEach((card) => {
      card.addEventListener("click", () => {
        const note = devNotes[parseInt(card.getAttribute("data-note-idx"), 10)];
        if (!note) return;
        let modal = document.getElementById("note-reader-modal");
        if (!modal) {
          modal = document.createElement("div");
          modal.className = "portfolio-modal-backdrop";
          modal.id = "note-reader-modal";
          modal.innerHTML = `<div class="portfolio-modal" id="note-reader-box"></div>`;
          document.body.appendChild(modal);
          modal.addEventListener("click", (e) => {
            if (e.target === modal || e.target.closest("[data-close-note]")) modal.classList.remove("open");
          });
        }
        const box = modal.querySelector("#note-reader-box");
        box.innerHTML = `
          <div class="modal-header">
            <div>
              <div class="browse-time-badge" style="margin-top:0;">${escapeHtml(note.readTime)} &bull; ${escapeHtml(note.date)}</div>
              <h2 class="modal-title">${escapeHtml(note.title)}</h2>
            </div>
            <button type="button" class="modal-close-btn" data-close-note aria-label="Close article"><i data-lucide="x"></i></button>
          </div>
          <p style="color:var(--color-text-secondary);line-height:1.8;font-size:0.98rem;">${escapeHtml(note.body)}</p>
        `;
        modal.classList.add("open");
        if (window.lucide) lucide.createIcons({ nodes: [box] });
      });
    });

    // Wire Carousel (#29)
    let slideIdx = 0;
    let paused = false;
    function renderSlide() {
      const r = reviews[slideIdx];
      wrapper.querySelector("#carousel-quote").textContent = `"${r.quote}"`;
      wrapper.querySelector("#carousel-author").textContent = r.author;
      wrapper.querySelector("#carousel-role").textContent = r.role;
    }
    renderSlide();
    const carEl = wrapper.querySelector("#reviews-carousel");
    carEl.addEventListener("mouseenter", () => (paused = true));
    carEl.addEventListener("mouseleave", () => (paused = false));
    wrapper.querySelector("#carousel-prev").addEventListener("click", () => {
      slideIdx = (slideIdx - 1 + reviews.length) % reviews.length;
      renderSlide();
    });
    wrapper.querySelector("#carousel-next").addEventListener("click", () => {
      slideIdx = (slideIdx + 1) % reviews.length;
      renderSlide();
    });
    setInterval(() => {
      if (!paused) {
        slideIdx = (slideIdx + 1) % reviews.length;
        renderSlide();
      }
    }, 5000);

    // Wire Guestbook (#81)
    function loadGuestbook() {
      try {
        const stored = JSON.parse(localStorage.getItem(GUESTBOOK_KEY));
        if (Array.isArray(stored) && stored.length > 0) return stored;
      } catch {}
      return [{ name: "Shashank Bisht", note: "Welcome to my portfolio! Feel free to leave a quick note.", date: "Pinned" }];
    }
    function renderGuestbook() {
      const grid = wrapper.querySelector("#guestbook-grid");
      const notes = loadGuestbook();
      grid.innerHTML = notes
        .slice(0, 6)
        .map(
          (n) => `
        <div class="guestbook-note">
          <div style="font-weight:700;color:var(--color-text);">${escapeHtml(n.name)} <span style="font-weight:400;font-size:0.75rem;color:var(--color-text-muted);">&bull; ${escapeHtml(n.date)}</span></div>
          <p style="color:var(--color-text-secondary);margin-top:0.35rem;">${escapeHtml(n.note)}</p>
        </div>
      `
        )
        .join("");
    }
    renderGuestbook();
    wrapper.querySelector("#guestbook-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = wrapper.querySelector("#gb-name").value.trim();
      const note = wrapper.querySelector("#gb-note").value.trim();
      if (!name || !note) return;
      const list = loadGuestbook();
      list.unshift({ name, note, date: new Date().toLocaleDateString() });
      localStorage.setItem(GUESTBOOK_KEY, JSON.stringify(list.slice(0, 12)));
      e.target.reset();
      renderGuestbook();
      if (window.PortfolioToast) window.PortfolioToast.show("Note added to guestbook!", "success");
    });

    // Wire FAQ Accordion (#25)
    wrapper.querySelectorAll(".faq-q").forEach((btn) => {
      btn.addEventListener("click", () => {
        btn.parentElement.classList.toggle("open");
      });
    });

    if (window.lucide) lucide.createIcons({ nodes: [wrapper] });
  }

  function init() {
    enhanceAboutSection();
    enhanceEducationSection();
    enhanceSkillsSection();
    injectRecruiterAndContentSections();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
