# Aaquib Shaikh — Software Engineering Portfolio

A responsive personal portfolio showcasing my projects, technical skills, learning path, and education. The site is built with semantic HTML, modern CSS, and vanilla JavaScript without a framework or build step.

**Live repository:** [AaquibShaikh22](https://github.com/AaquibShaikh22)

## Features

- Responsive, accessible single-page layout (`Home`, `About Me`, `Skills`, `Projects`, and `Contact`)
- Semantic HTML5 structure and direct professional contact links
- Automatic light/dark theme with manual theme switching
- Sticky navigation and active-section highlighting
- Scroll progress indicator and back-to-top control
- Project filtering by technology
- Interactive project case-study dialogs and demos
- Skill-to-project cross-referencing
- Mobile navigation menu
- Reduced-motion support

## Projects Featured

- **PathBridge AI** — A student opportunity platform using HTML, CSS, JavaScript, and Node.js.
- **Bean & Bloom** — A multi-page coffee shop website built with HTML and CSS.
- **Human Firewall** — A browser-based cybersecurity awareness game built with HTML, CSS, and JavaScript.
- **LedgerFlow Expense Tracker** — An interactive daily expense tracker built with modular JavaScript, form validation, Local Storage, Fetch API integration, and an optional Node.js REST server (`expense-tracker/`).

## Built With

- HTML5
- CSS3
- Vanilla JavaScript
- Google Fonts

No package manager or runtime dependencies are required.

## Project Structure

```text
site/
|-- index.html       # Page structure and content
|-- style.css        # Layout, components, themes, and responsive styles
|-- script.js        # Interactions and dynamic UI behavior
|-- portrait.jpg     # Portfolio portrait
|-- bg-backdrop.jpg  # Background image
|-- README.md        # Project documentation
`-- expense-tracker/ # Interactive Expense Tracker app (HTML, CSS, ES Modules, Node.js REST API)
```

## Run Locally

Clone the repository or download the project files, then open `index.html` directly in a browser.

For a local development server, you can use Python:

```powershell
cd "C:\path\to\portfolio-source\site"
python -m http.server 8000
```

Then visit `http://localhost:8000`.

Alternatively, use the VS Code Live Server extension and select **Open with Live Server** from `index.html`.

## Deployment

Because this is a static website, it can be deployed to GitHub Pages, Netlify, Vercel, Cloudflare Pages, or any static web host.

For GitHub Pages:

1. Push the project to a GitHub repository.
2. Open **Settings > Pages**.
3. Select the repository branch and the folder containing `index.html`.
4. Save and wait for GitHub Pages to publish the site.

## Customization

- Update page content in `index.html`.
- Update colors, typography, layout, and theme variables near the top of `style.css`.
- Update project data, filters, and UI behavior in `script.js`.
- Replace `portrait.jpg` or `bg-backdrop.jpg` with new images using the same filenames, or update their paths in the HTML and CSS.

## Accessibility

The page includes semantic landmarks, skip navigation, visible keyboard focus states, ARIA labels, keyboard-accessible dialogs and controls, and reduced-motion handling.

## Author

**Aaquib Shaikh**

- GitHub: [AaquibShaikh22](https://github.com/AaquibShaikh22)
- LinkedIn: [AaquibShaikh22](https://www.linkedin.com/in/AaquibShaikh22)

## License

This portfolio is available for personal and educational use. Update or replace the branding and content before using it as your own.
