# HacFusion 5.0 frontend

A local preview adapted from the public HackFusion frontend captured on December 14, 2026. HacFusion 5.0 is a virtual hackathon with registration and online submissions from December 15, 2026 through February 10, 2027. It contains the deployed JavaScript and CSS bundles, including lazy-loaded pages, original artwork, animations, and downloadable public resources.

Run from this directory with Python 3:

```sh
python3 serve.py
```

Open http://127.0.0.1:4173/. Use `python3 serve.py --port 4174` if you need another port.

The copy includes Home, Contact, FAQ, Problem Statement, Registration, Login, Forgot Password, and Reset Password. Registration is open in this preview. The team form validates and reviews entries in the browser without saving, transmitting, or processing payments. The dashboard route redirects to Login for signed-out visitors.

This is a frontend preview. The HTML adds a Content Security Policy that blocks requests and form submissions to production services. Login and password recovery render the original screens, with live sign-in and email delivery disabled. Web fonts load from Google when available.

The deployed bundles were inventoried with REA 7.0.0 (evidence `ev_114a0336d93d2d3138cfa49c0c91bd3301be28f44f98587503ccd7986025fc63`). The event branding, schedule, prize breakdown, registration flow, and contact information were updated after the capture.

The original HacFusion Voxel display font is checked in. To regenerate it, install the Python FontTools package and run `python3 tools/build-wordmark-font.py`.
