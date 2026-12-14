# SIGNAL / 06 — Don Nelson

Personal portfolio and cybersecurity dossier for **Don Nelson** (`Cybersecurity Aspirant`), designed as an editorial digital monograph with HTML5, CSS3, and Vanilla JavaScript.

> **"Observe. Investigate. Secure."**

## Structure

```text
.
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
    ├── icons/
    │   └── signal-06.svg
    ├── images/
    │   └── profile.jpg
    └── resume/
        └── Don_Nelson_Resume.pdf
```

- **Zero build step** — pure HTML5, CSS3, and Vanilla JS using relative paths throughout.
- **Direct preview** — works locally by opening `index.html` directly in a browser or via any static server.
- **GitHub Pages ready** — configured for root deployment at `https://DonNelson22.github.io`.

## Deploy to GitHub Pages (`DonNelson22.github.io`)

1. Create a public GitHub repository named **`DonNelson22.github.io`** under the `DonNelson22` GitHub account.
2. Initialize Git in this folder and push to the `main` branch:

   ```bash
   git init
   git add .
   git commit -m "Initial SIGNAL / 06 portfolio release"
   git branch -M main
   git remote add origin https://github.com/DonNelson22/DonNelson22.github.io.git
   git push -u origin main
   ```

3. In the repository on GitHub, open **Settings → Pages**:
   - Under **Source**, choose **Deploy from a branch**.
   - Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
4. Wait 1–2 minutes and open **`https://DonNelson22.github.io`**.

## Updating Content

- **SafeChat AI Repository Link**: Update the `href` on the GitHub button inside `PROJECT 01` in `index.html` once the repository is published.
- **Additional Projects**: Duplicate an `<article>` entry inside `#work` in `index.html`.
- **Contact Form**: Uses a static-compatible `mailto:` composer with a clipboard draft fallback (no backend required).
