# Sourabh Amar Patil — Portfolio

A premium, recruiter-friendly personal portfolio built with **HTML, CSS and JavaScript only**. The hero has a Three.js 3D scene, project cards tilt gently on hover, and sections reveal on scroll. There is no build step, framework or backend.

## What is included

- **Hero:** name, one-line intro, open-to-roles badge, `View Projects` and `Download Resume` buttons, and quick facts.
- **About:** short introduction, seeking statement and a clearly marked photo placeholder.
- **Skills:** Languages, Frameworks & Databases, Tools, and a separate "Currently learning" Data Analytics group.
- **Projects:** problem, features, my role, tech stack, and GitHub / live demo buttons for both projects.
- **Education:** MCA, BCA and Google AI Essentials certification.
- **Contact:** email link, copy-email button, LinkedIn link and location.
- **3D hero scene:** Three.js (r160.1, stored locally in `assets/vendor/`) with slow idle motion and gentle mouse parallax.
- **Motion care:** scroll reveals, 3D tilt on project cards, reduced-motion support, and a static CSS orb fallback if WebGL or the 3D module fails.
- **Self-contained assets:** fonts, Three.js, icons and the placeholder image are local. No CDN is required at runtime.

## Folder structure

```text
sourabh-portfolio/
├── index.html
├── README.md
├── .nojekyll
├── css/
│   └── styles.css
├── js/
│   ├── main.js              # menu, reveals, tilt, copy email, placeholder handling, 3D loader
│   └── hero-scene.js        # Three.js scene (loaded only when 3D is allowed)
└── assets/
    ├── fonts/
    │   ├── manrope-latin-variable.woff2
    │   ├── jetbrains-mono-latin-variable.woff2
    │   ├── MANROPE-LICENSE.txt
    │   └── JETBRAINS-MONO-LICENSE.txt
    ├── img/
    │   ├── favicon.svg
    │   └── profile-placeholder.svg
    ├── resume/
    │   └── README.txt       # instructions for the resume PDF placeholder
    └── vendor/
        ├── three.module.min.js
        └── THREE-LICENSE.txt
```

## Preview locally

ES modules do not load from `file://`, so use a small local server. From the `sourabh-portfolio` folder:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

Other options: `npx serve .` or the VS Code **Live Server** extension.

## Replace the placeholders

All placeholders are marked in the code with comments that contain `PLACEHOLDER`, or with a `data-placeholder` attribute.

| Placeholder | Where | What to do |
| --- | --- | --- |
| **Photo** | `assets/img/profile-placeholder.svg` and the `<img>` in the About section of `index.html` | Add your portrait (for example `assets/img/profile.jpg`, about 800 × 1000 px). Change the `src` in `index.html`, then update the `alt` text. You can delete the placeholder SVG after that. |
| **Resume PDF** | `assets/resume/` and two links with `data-placeholder="resume"` (header and hero) | Save your PDF as `assets/resume/Sourabh_Amar_Patil_Resume.pdf`. Then remove `data-placeholder="resume"` from **both** resume links in `index.html`. Until you do, the buttons show a reminder toast instead of opening a broken link. |
| **Project 1 role** | First project card in `index.html` | Replace `[Add your role here]` with your actual role and remove the `placeholder-inline` class. Your role for the Blood Bank project is already filled in as "Frontend and database". |
| **GitHub + live demo links** | Both GitHub buttons now link to the SourabhPatil3120 GitHub profile. The live demo buttons still use `data-placeholder="..."` in the Projects section. | Replace the live demo `href="#"` values with real URLs and remove their `data-placeholder` attributes. If a project has no live demo, delete that button. |
| **Project previews** | `.project-card__visual` blocks in `index.html` | The cards show designed **concept previews**, not screenshots. To use real screenshots, replace the `.demo` block with an `<img>` and update the `aria-hidden` / `alt` attributes. |

The phone/photo, resume and project links are the only placeholders. All text facts come from the information you supplied.

## Deploy free on GitHub Pages

### 1. Create a repository

Create a new empty repository on GitHub, for example `sourabh-portfolio`.

> Tip: if you name the repository `<your-github-username>.github.io`, the site will be available at `https://<your-github-username>.github.io/`. Any other repository name works too and is served from `https://<your-github-username>.github.io/<repository-name>/`. All paths in this project are relative, so both options work.

### 2. Push this folder

Open a terminal in the `sourabh-portfolio` folder and run:

```bash
git init
git add .
git commit -m "Build personal portfolio website"
git branch -M main
git remote add origin https://github.com/<your-github-username>/<repository-name>.git
git push -u origin main
```

Replace `<your-github-username>` and `<repository-name>` with your details.

### 3. Turn on GitHub Pages

1. Open the repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Source: Deploy from a branch**.
4. Select branch **main** and folder **/ (root)**.
5. Click **Save**.
6. Wait one to two minutes. The live URL appears at the top of the Pages settings.

No build command, workflow or environment variables are needed. `.nojekyll` is included so GitHub Pages serves every file as-is.

### 4. Update the site later

```bash
git add .
git commit -m "Update portfolio"
git push
```

GitHub Pages redeploys automatically after each push to `main`.

## How the 3D scene and fallback work

- `js/main.js` waits for the page to be idle, then imports `js/hero-scene.js` only when reduced motion is **not** active.
- The scene uses one WebGL canvas, caps pixel ratio at 2, and pauses when the hero is off screen or the browser tab is hidden.
- The mouse position inside the hero moves the camera and rotates the 3D group slightly. Touch devices ignore this input.
- If the visitor prefers reduced motion, the scene is not started and the static CSS orb is shown.
- If WebGL fails, the Three.js file is missing, or the WebGL context is lost, `main.js` keeps the static CSS orb visible. The rest of the page is unaffected.
- If the visitor changes the reduced-motion setting while the page is open, the scene pauses or starts to match.

To force the static fallback at all times, delete or rename `js/hero-scene.js`. The loader catches the failed import and shows the fallback.

## Customisation notes

- **Accent colour:** change `--accent` in `:root` at the top of `css/styles.css`. Most surfaces, borders and glows derive from it with transparency.
- **Text content:** edit `index.html` directly. Section order is Hero → About → Skills → Projects → Education → Contact.
- **Links:** email and LinkedIn are already filled in. The only empty links are the four project buttons.
- **Fonts:** Manrope and JetBrains Mono are local WOFF2 files under the SIL Open Font License (licence files are in `assets/fonts/`). If you remove the `@font-face` rules, the site falls back to system fonts.
- **Three.js:** local copy of r160.1 under the MIT licence (`assets/vendor/THREE-LICENSE.txt`).

## Browser support

Works in current versions of Chrome, Edge, Firefox and Safari. It needs JavaScript modules and `IntersectionObserver` for the full experience. Without JavaScript, all text and sections remain visible; the 3D scene stays on the static fallback.

## Checks performed

Checked with headless Chrome 159 at 1440, 1280, 1024, 820, 768, 390, 360 and 320 px wide:

- No horizontal overflow at any tested width.
- 3D hero scene renders and the fallback stays hidden behind it.
- Mobile menu opens, closes with the Escape key or a link, and locks page scroll.
- Project card tilt and glare follow the pointer and reset on pointer leave.
- Copy-email button copies the address and shows a confirmation.
- Resume and project placeholder clicks show a clear toast instead of navigating.
- With reduced motion enabled, the static orb is shown, reveals are visible, and tilt/marquee/orb animations are off.
- With the 3D modules blocked, the static orb stays visible and scroll reveals still work.
