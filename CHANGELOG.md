# Changelog

## v2.1.0 (2026-12-11)
- Added 4 interactive browser project demos (`demos/weather.html`, `demos/ticket-booking.html`, `demos/marine-debris.html`, `demos/phishing-detector.html`).
- Upgraded `project-detail.js` with custom project case studies, dynamic architecture diagrams, metrics, and keyboard navigation.
- Added offline ISO Byte-mode SVG QR code generator (`js/qr.js`), replacing external QR image API calls.
- Fixed toast vs. chatbot launcher positioning, timeline marker/line alignment, Chrome input autofill styling, amber/light-green contrast, print-mode hiding for chatbot/banners, and recursive iframe preview safeguards.
- Removed duplicated inline star scripts across all 7 HTML pages in favor of shared `js/stars.js?v=10` and bumped Service Worker cache to `v10`.
- Added 12s `AbortController` timeout + Gmail fallback to Contact Form submissions, next-weekday 11:00 AM IST snap for `.ics` call invites, and UTF-8 safe Base64 encoding.

## v2.0.0 (2026-12-11)
- Personalized full portfolio with real BCA resume data (Graphic Era Hill University, CGPA 7.50), projects, skills, leadership roles, and Contact links.
- Added Portfolio AI Assistant Chatbot (`js/chatbot.js`), Command Palette (`Ctrl+K`), Resume Viewer modal, GitHub sync insights, and Dev Notes.
