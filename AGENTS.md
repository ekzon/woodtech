# RULES:

* Follow and use the design system, scaling it via variables: add a token only when a value is reused, otherwise reuse the closest one.
* Fonts must be downloaded and stored locally in assets/fonts, then loaded via local @font-face. Do not load fonts from external services (Google Fonts, etc.).
* assets/ holds technical interface elements: assets/fonts, assets/icons, and other non-public assets.
* public/ holds all user-facing files: public/images, public/videos, and other media. Categorize media into subfolders by type when there are many.
* scripts/ holds the project's own JS only. Libraries go into vendor/, not here. main.js is the main file.
* styles/ holds the project's own CSS, organized by purpose:
  - tokens.css: all project variables. Follow the design system here (where a container is used, use the --container variable for its width, etc.).
  - main.css: all custom project styles.
  - Other custom styles for specific scopes (components, admin overrides, etc.) may also be placed here.
* vendor/ holds all external libraries and plugins. Download each required plugin from a public CDN (e.g., cdnjs) or its official source into a separate folder inside vendor/, keeping only production files (dist).
* Use relative paths whenever possible.
* Use 2 spaces for indentation.
* Do NOT add animations, transitions, or hover effects (box-shadow, transform, translate, scale, etc.) — only background/color changes on buttons and form elements. Hover states shown in the design mockup may be implemented.
* The design must be fully responsive.
* On mobile devices implement a navigation menu that preserves all desktop functionality without any loss of features.
