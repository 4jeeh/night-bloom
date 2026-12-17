<div align="center">

<img src="img/flowers.png" width="64" alt="Night Bloom emblem" />

<h1>Night Bloom</h1>

<p>
  Static web experience pairing a midnight glassmorphic greeting portal with a pure-CSS 3D blooming flower animation and URL personalization.
</p>

<p>
  <a href="index.html"><img src="https://img.shields.io/badge/HTML5-2_Pages-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5 2 Pages" /></a>
  <a href="scss/main.scss"><img src="https://img.shields.io/badge/CSS3_%26_SCSS-3D_Animation-1572B6?style=flat-square&logo=css3&logoColor=white" alt="CSS3 and SCSS" /></a>
  <a href="main.js"><img src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=0B0F19" alt="Vanilla JavaScript" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-38BDF8?style=flat-square" alt="License MIT" /></a>
</p>

<p>
  <a href="#preview">Preview</a> &middot;
  <a href="#features">Features</a> &middot;
  <a href="#url-parameters">URL Parameters</a> &middot;
  <a href="#tech-stack">Tech Stack</a> &middot;
  <a href="#quickstart">Quickstart</a> &middot;
  <a href="#project-structure">Project Structure</a> &middot;
  <a href="#license">License</a>
</p>

</div>

Night Bloom is a zero-dependency HTML, CSS, and vanilla JavaScript project built around a dark obsidian (`#0B0F19`) and cyan (`#38BDF8`) color palette. It consists of an entry greeting portal (`index.html`) and a full-viewport 3D botanical animation stage (`flower.html`) that read recipient details directly from the URL query string.

## Preview

### Greeting Portal (`index.html`)

![Night Bloom Landing Page](img/preview-landing.png)

### Botanical Animation Stage (`flower.html`)

![Night Bloom Botanical Animation](img/preview-bloom.png)

## Features

- Two-stage static flow separating the greeting portal (`index.html`) from the animated bloom stage (`flower.html`) while forwarding query parameters between pages.
- Pure-CSS 3D botanical scene composed of layered petals, stems, swaying grass blades, and rising light particles driven by CSS keyframes without canvas libraries or WebGL.
- Word-safe responsive headings wrapping character-level glow spans inside `<span class="word">` containers so words do not split across lines on small viewports.
- Built-in **Personalize & Share** drawer for previewing a recipient name and copying a shareable URL in one click.
- Typography combining `Cinzel` and `Playfair Display` for display titles with `Inter` for body text and controls.

## URL Parameters

Customize the greeting by passing query parameters in the URL (`main.js` accepts both short and alias keys):

| Parameter | Alias | Purpose | Default Fallback | Example |
| :--- | :--- | :--- | :--- | :--- |
| `?name=` | `?to=` | Recipient name rendered in the portal heading and flower HUD | `A Special Flower For You` | `?name=Aurora` |
| `?msg=` | `?message=` | Optional custom note displayed beneath the main greeting | Default nocturnal verse | `?name=Aurora&msg=May+your+night+shine` |

### Example URLs

- Universal default:
  ```text
  http://localhost:8080/
  ```
- Personalized recipient and message:
  ```text
  http://localhost:8080/?name=Aurora&msg=Wishing+you+starlight+tonight.
  ```

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Markup | HTML5 (`index.html`, `flower.html`) |
| Styling | CSS3 (`css/style.css`, `css/main.css`), SCSS source (`scss/main.scss`), Google Fonts (`Cinzel`, `Playfair Display`, `Inter`) |
| Logic | Vanilla JavaScript (`main.js`) for `URLSearchParams` parsing and share link generation |
| Build & Backend | None required at runtime (compiled CSS and source map included) |

## Quickstart

Clone the repository and serve the files with a local HTTP server:

```bash
git clone https://github.com/4jeeh/night-bloom.git
cd night-bloom
python -m http.server 8080
```

Open `http://localhost:8080` or `http://localhost:8080/?name=Aurora` in your browser.

### Deploying to GitHub Pages

1. Push the repository to GitHub (`https://github.com/4jeeh/night-bloom`).
2. Open **Settings > Pages** and select **Deploy from a branch** (`main`, `/ (root)`).
3. Access the published page at `https://4jeeh.github.io/night-bloom/`.

## Project Structure

```text
night-bloom/
├── css/
│   ├── main.css              # Compiled 3D flower animation and stage HUD styles
│   ├── main.css.map          # CSS source map
│   └── style.css             # Greeting portal layout and glassmorphism styles
├── img/
│   ├── flowers.png           # Favicon and botanical emblem
│   ├── preview-landing.png   # Greeting portal preview image
│   └── preview-bloom.png     # Flower stage preview image
├── scss/
│   └── main.scss             # SCSS source styles and variables
├── index.html                # Greeting portal and URL personalizer
├── flower.html               # 3D flower animation stage
├── main.js                   # URL parameter parser and share controller
├── LICENSE                   # MIT License
└── README.md
```

## License

Released under the [MIT License](LICENSE).
