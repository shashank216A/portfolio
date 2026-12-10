# DevPortfolio — Premium Developer Portfolio

A premium, professional personal portfolio website for an MCA student pursuing a career as a Software Developer / Full Stack Developer. Built with **HTML5, CSS3, and vanilla JavaScript (ES6+)** — no frameworks or unnecessary dependencies.

> **Designed for:** software developer job applications · MCA academic portfolio · internship applications · recruiter evaluation · professional personal branding

## Preview

Open `index.html` in your browser. No build step required — pure static site.

## Features

### Design & Visuals
- **Premium dark theme** by default with optional light/dark theme toggle (persisted in `localStorage`)
- **Glassmorphism surfaces** with refined borders and subtle shadows
- **Refined typography** using Inter (body) and Plus Jakarta Sans (headings)
- **Custom cursor follower** with hover expansion on interactive elements
- **Soft ambient gradients** and glow effects in hero and contact sections
- **Micro-interactions** on buttons, cards, filters, and social links

### Sections
- **Hero** — animated profile card, code snippet preview, animated stat counters, social links, primary/secondary CTAs
- **About** — biographical lead, education / career objective / development interests cards, animated skill bars
- **Skills** — categorized skill list (Programming, Frontend, Backend, Database, Tools) with honest, color-coded skill levels
- **Projects** — filterable project cards with tech chips, GitHub and live-demo links
- **Education** — vertical timeline (MCA + BCA) with highlights
- **Certifications** — credential cards with external links
- **Contact** — validated contact form with success/error feedback (frontend demo)
- **Footer** — copyright, quick links, social icons, back-to-top button

### Interactions
- Sticky navigation with blur backdrop and scroll-state styling
- Smooth scrolling to sections with active-link highlighting
- Mobile hamburger menu with body-scroll lock
- Intersection Observer scroll-reveal animations
- Animated skill bars and stat counters when scrolled into view
- Project category filtering
- Contact form validation with inline errors
- Back-to-top button

### Accessibility & Performance
- Skip-to-content link for keyboard users
- `aria-label`s, `aria-expanded`, `aria-invalid` on interactive elements
- Keyboard-navigable filters and theme toggle
- `prefers-reduced-motion` respected (animations disabled)
- Semantic HTML5 landmarks (`<nav>`, `<main>`, `<section>`, `<footer>`)
- Preconnect to Google Fonts; no render-blocking JavaScript
- SVG assets only (no image requests until you add real screenshots)
- Favicon and Open Graph / Twitter Card metadata

## Tech Stack

| Layer | Technology |
|-------|------------|
| Markup | HTML5 (semantic) |
| Styling | CSS3 (CSS variables, glassmorphism, responsive breakpoints) |
| Logic | JavaScript ES6+ (vanilla, modular) |
| Icons | Lucide Icons |
| Fonts | Inter + Plus Jakarta Sans (Google Fonts) |

No build tools, bundlers, or frameworks required.

## Folder Structure

```
portfolio/
│
├── index.html              # Main HTML document (all sections)
├── README.md               # This file
│
├── assets/
│   ├── images/
│   │   └── project-placeholder.svg  # Fallback project image
│   ├── icons/
│   │   └── favicon.svg              # Site favicon
│   └── resume/
│       └── resume.md                # Resume placeholder (replace with PDF)
│
├── css/
│   ├── style.css            # Core premium styles + dark/light theme variables
│   └── responsive.css       # Breakpoints (1440px / 1024px / 768px / 375px)
│
└── js/
    ├── theme.js             # Dark/light theme toggle + persistence
    ├── navigation.js        # Sticky nav, mobile menu, smooth scroll, cursor follower, skill-bar/counter animations, back-to-top
    ├── projects.js          # Project & certification data, rendering, filtering
    └── main.js              # Contact form validation, scroll reveal, Lucide init
```

## Installation & Running Locally

1. Clone or download this repository.
2. Open the folder in VS Code (or any code editor).
3. Open `index.html` in your browser — no installation required.

Optionally, serve it locally with any static server. For example, if you have Python:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

Or with Node.js:

```bash
npx http-server -p 8000
# then open http://localhost:8000
```

## Customization Guide

All personal information is clearly marked as editable placeholders (`[Your Name]`, `[University Name]`, `[your-email@example.com]`, etc.). **Do not invent experience or credentials** — replace the brackets with your own details.

### Personal details
In `index.html`, update:
- Hero name: `[Your Name]` and hero description
- Profile: replace `assets/images/project-placeholder.svg` or add your photo and reference it in `.profile-placeholder`
- Contact info (email, phone, location) in the Contact section
- Education: university name, city, years, CGPA in the Education section
- Footer copyright year and name
- Brand name in nav and footer (`[Your Name]`)

### Theme colors
Edit the CSS variables at the top of `css/style.css` (`--color-accent`, `--color-bg`, `--gradient-primary`, etc.) to match your personal brand.

### Projects
Edit the `projects` array in `js/projects.js`. Each project supports:
- `title`, `description`, `category` (web / mobile / database)
- `imagePlaceholder` (text shown in the image area — replace with an `` tag or real image path)
- `tech` (array of technology names)
- `github` and `live` URLs (currently `#` — replace with your real links)

### Certifications
Edit the `certifications` array in `js/projects.js`.

### Skill levels
Skill levels (Beginner / Intermediate / Proficient / Learning) are intentionally honest and editable. Update the `data-level` attribute and text in `index.html` under the Skills section. Valid values: `proficient`, `intermediate`, `beginner`, `learning`.

### Resume download
The "Download Resume" button links to `assets/resume/resume.md`. Replace `resume.md` with your actual resume (PDF recommended), e.g. `assets/resume/resume.pdf`, and update the `href` and `download` attributes in `index.html`.

### Contact form (connect a real backend)
The form is currently a frontend demo — it validates input and shows a success message but does **not** send email. To receive real submissions:

1. **Formspree (recommended, free tier):** sign up at formspree.io, create a new form, get an endpoint URL like `https://formspree.io/f/xxxxxxxx`
2. In `index.html`, add `action="https://formspree.io/f/YOUR_FORM_ID" method="POST"` to the `<form id="contact-form">` element
3. The JavaScript in `js/main.js` will automatically detect the configured action and submit via `fetch`

Other options: Netlify Forms (add `netlify` attribute) or EmailJS.

## Deployment Instructions

This is a static site — deploy to any static hosting:

- **GitHub Pages:** push to a repository, enable Pages in Settings → Pages, select the `main` (or `master`) branch root folder.
- **Netlify:** drag-and-drop the `portfolio/` folder, or connect your GitHub repo.
- **Vercel:** import your GitHub repo or upload the folder via the Vercel CLI.

No build command or environment variables are needed.

## Future Improvements

- Replace `#` project links with real GitHub repositories and live demos
- Add a real resume PDF and update the download link
- Add a blog or writing section
- Add project screenshot gallery with lightbox
- Add a dark-themed contact map

## License

MIT. Feel free to use this as a template for your own portfolio.

---

*Built as a genuine professional developer portfolio — prioritizing correctness, functionality, maintainability, accessibility, performance, and professional design.*
