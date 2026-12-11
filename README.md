# Shashank Bisht — Developer Portfolio

Live site: **https://shashank216A.github.io/portfolio/**

Personal multi-page developer portfolio for **Shashank Bisht** (BCA Graduate, Graphic Era Hill University, Haldwani, Uttarakhand — CGPA 7.50), showcasing web applications, C++ data-structure systems, Python AI/ML projects, technical skills, and interactive live demos.

## Key Features

- **Multi-Page Responsive Architecture:** `index.html`, `projects.html`, `skills.html`, `project-detail.html`, `login.html`, `signup.html`, `404.html`, `offline.html`, and `thank-you.html`.
- **Interactive Project Demos (`demos/`):**
  - `demos/weather.html`: Live weather forecast using Open-Meteo REST API, geolocation lookup, °C/°F unit switcher, 5-day forecast, and offline fallback cache.
  - `demos/ticket-booking.html`: Interactive C++ Singly Linked-List & file storage simulator with live node visualization.
  - `demos/marine-debris.html`: CNN marine debris classification explorer & OpenCV preprocessing preview.
  - `demos/phishing-detector.html`: Client-side phishing email analyzer with lexical/URL risk scoring & SMTP alert preview.
- **Portfolio Assistant Chatbot (`js/chatbot.js`):** Interactive helper answering recruiter questions about projects, skills, education, leadership, and contact options.
- **Developer & Recruiter Utilities:** `Ctrl + K` Command Palette, Interactive Hero Terminal, Offline ISO SVG QR Code (`js/qr.js`), Printable Resume Viewer, JD Skill Matcher, Theme Studio, Accent Switcher, and FormSubmit contact form with 12s timeout fallback.
- **PWA & SEO Ready:** Service Worker (`sw.js`), Web App Manifest (`manifest.json`), RSS (`feed.xml`), `sitemap.xml`, `robots.txt`, and JSON-LD Schema markup.

## Local Preview

```bash
python -m http.server 8765
```

Then open `http://localhost:8765/index.html` (or `http://localhost:8765/test.html` for automated smoke checks).
