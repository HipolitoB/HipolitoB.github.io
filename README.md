# HipolitoB.github.io

[![CI](https://github.com/HipolitoB/HipolitoB.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/HipolitoB/HipolitoB.github.io/actions/workflows/ci.yml)

## About

Static multilingual portfolio (`EN` / `ES` / `CA`) for José Hipólito Baez, structured around international trade, port logistics, corporate procurement, and supply chain analytics. Live at [`https://hipolitob.github.io/`](https://hipolitob.github.io/).


## Preview

![Portfolio Preview](assets/portfolio-preview.png)

## Features

- **Multilingual Editions:** Full English (`index.html`), Spanish (`es.html`), and Catalan (`ca.html`) views with localized metadata and language switcher.
- **Modular Assets & PS Vita Maritime Theme:** Shared styling in `assets/css/vita-theme.css` (OLED maritime gradient, glassmorphic cards, progressive disclosure `<details>` accordion, and `@media print` rules) and shared client logic in `assets/js/main.js` (Madrid-timezone Greek hero greeting and Anki heatmap tooltips).
- **Structured Portfolio Cards:** Highlights Port Virtual Lab, Origen Andino, `boxcheck` (Rust CLI), Maritime Analytics Toolkit, Rosario BZ, and the Charterparty / RFQ Pre-Audit Validator, plus compact Hobby Projects.
- **Interactive Linguistic & SRS Profile:** Embeds a 365-day Anki review heatmap with custom tooltips alongside LingQ comprehension metrics across 53 languages.
- **Automated HTML & Link Checks:** Validated on pull requests via `.github/workflows/ci.yml`.

## Structure

```text
.
├── index.html
├── es.html
├── ca.html
└── assets/
    ├── css/
    │   └── vita-theme.css
    └── js/
        └── main.js
```

## How to Use

### Local Preview

```bash
python -m http.server 8000
```

Open `http://localhost:8000/` in a browser.
