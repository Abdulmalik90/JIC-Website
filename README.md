<div align="center">
  <a href="https://juportal.online/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./Images/iconic%20logo%20white%20full%404x.png">
      <source media="(prefers-color-scheme: light)" srcset="./Images/logo.png">
      <img src="./Images/logo.png" alt="Portal | مدخل" width="260">
    </picture>
  </a>
</div>

<h1 align="center">Portal | مدخل</h1>
<p align="center"><strong>By students, for students.</strong></p>

[![Website](https://img.shields.io/badge/Website-juportal.online-0956A0)](https://juportal.online/)
[![Web App](https://img.shields.io/badge/Web_App-PWA-0956A0)](https://juportal.online/WebAppPage/)
![Architecture](https://img.shields.io/badge/Architecture-Frontend--only-334155)

Portal (مدخل) is an independent, non-profit student initiative created to make academic life easier. It brings academic tools, study plans, student resources and campus updates together in one accessible platform, with a primary focus on the colleges and institutes of the Royal Commission in Jubail.

The project consists of a responsive website and a standalone Progressive Web App (PWA). Both are built with simplicity, accessibility and maintainability in mind.

## Features

| Website | Web application |
| --- | --- |
| GPA, attendance and grade calculators | Academic calculators |
| Weekly timetable designer and PNG export | Timetable designer and export |
| Diploma, bachelor's and technical institute study plans | Study plans and student resources |
| Portal Encyclopedia: documents, guides and FAQs | Sahib (صاحب), a personal academic companion |
| College guide and weighted admission score calculator | Student club profiles and updates |
| News, academic events and customizable shortcuts | Academic updates, campus map and student activities |

Both experiences support Arabic RTL layouts and light and dark themes. The website attendance calculator supports a customizable absence threshold, defaulting to 20%, with one lecture counted as one instructional hour.

## Technology

- HTML5, CSS3 and vanilla JavaScript.
- Static, frontend-only architecture with no required backend, database, account system or build step.
- Browser local storage for supported preferences and academic data.
- Web app manifests and service workers for PWA functionality.
- Public Google Sheets data feeds for news and selected content.
- External fonts, libraries and hosted resources where required.

Some features require an internet connection. Locally stored data may be lost if browser or application storage is cleared.

## Project structure

```text
.
├── index.html       # Website entry point
├── style.css        # Shared website styles
├── script.js        # Shared website interactions
├── Tools/           # Calculators and timetable designer
├── Majors/          # Academic programs and study-plan data
├── Library/         # Encyclopedia and site map
├── Updates/         # News and articles
├── College/         # College guide and admission calculator
├── JICPage/         # Legacy college-guide route
├── Data/            # Academic events and shared news source
├── Document/        # Local documents
├── Images/          # Branding and icons
├── AdsEngine/       # Advertisement integration
├── WebAppPage/      # Standalone web application
├── 404.html         # Custom error page
└── README.md
```

Root-level configuration also includes the custom domain, sitemap, robots directives and PWA configuration. The web application maintains its own assets, scripts and service worker within `WebAppPage/`.

## Getting started

1. Clone or download this repository and open its root directory.
2. Start a local HTTP server (Python 3 example):

   ```bash
   python -m http.server 8000
   ```

3. Open the website at `http://localhost:8000/` or the web app at `http://localhost:8000/WebAppPage/`.

Alternatively, use an editor extension such as Live Server. Avoid opening pages directly via `file://`, as browser security restrictions may interfere with external data feeds and PWA features.

## Deployment and maintenance

The project can be hosted on GitHub Pages or another static hosting service. Serve the repository root, use HTTPS for production PWA functionality, and preserve existing public routes. The `CNAME` file is intended for the official domain; forks should configure their own domain instead.

When contributing, preserve RTL support, both themes, responsive layouts and existing user data. Prefer reusable code over unnecessary files, verify academic data against reliable sources, and test calculators, timetable export, navigation and live news feeds before release. Keep website and web-app changes separate unless a shared change is intentional.

## Contributing

Constructive contributions, bug reports and accessibility improvements are welcome through GitHub Issues and Pull Requests. Please describe the affected page, expected behavior, and steps to reproduce any issue. Never submit credentials, private student records or other sensitive information.

## Maintainers and credits

Portal is developed and maintained by:

| Maintainer | Contact |
| --- | --- |
| **Raed AlZahrani** (رائد الزهراني) | [Rudyzhrani@gmail.com](mailto:Rudyzhrani@gmail.com) |
| **Abdulmalik Al-Khalifa** (عبدالملك الخليفة) | [bdalmlk832@gmail.com](mailto:bdalmlk832@gmail.com) |

We also acknowledge the students and community members who contribute feedback, resources and ideas to the initiative.

## Copyright and licensing

**Copyright © 2025–2026 Raed AlZahrani and Abdulmalik Al-Khalifa.**

This copyright notice covers the original Portal website and web application code and original creative work to the extent owned by the named rights holders.

Portal is intended to be developed openly. A public repository alone does not grant an open-source license. Reuse, modification and redistribution of the original code are subject to the license formally adopted by the rights holders in a separate `LICENSE` file. Until such a license is published, no additional permissions are granted by this README.

Portal's name, logos and visual identity are not automatically licensed for reuse with its source code. Third-party libraries, fonts, institutional logos, documents and other materials remain subject to their respective licenses and rights holders. Do not imply official affiliation with Portal or any educational institution when distributing modified versions.

## Disclaimer

Portal is an independent student initiative, not an official service of the Royal Commission or its educational institutions. Academic calculations and published information are provided for guidance only. Students should consult official institutional sources for current policies, admission requirements and academic decisions.

---

**Portal | مدخل** — By students, for students.
