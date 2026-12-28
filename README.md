# 12th MASOS Conference Page

Static landing page for the 12th International Conference on Management Studies and Social Science (August 3, 2027), rebuilt from the Elementor template. Plain HTML, CSS and JavaScript, no build step.

## Run locally

    python3 -m http.server 8000

Then open http://localhost:8000.

## Things to know

- Replace the poster: `images/poster-placeholder.svg` is used in the Overview section of `index.html` (image, preview link and download button).
- The header navigation is an addition; it is not part of the Elementor template.
- The contact form has no backend. It opens the visitor's email app with a message to info@masosconference.com.
- The countdown target is set in `data-due` in `index.html` (August 3, 2027, 08:00 UTC+7).

Icons: Font Awesome Free 5 (CC BY 4.0). Fonts: Poppins and Roboto Slab via Google Fonts.
