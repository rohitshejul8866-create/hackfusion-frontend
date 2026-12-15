# HacFusion 5.0 frontend

A local preview adapted from the public HackFusion frontend captured on December 14, 2026. HacFusion 5.0 is a virtual hackathon with registration and online submissions from December 15, 2026 through February 10, 2027. It contains the deployed JavaScript and CSS bundles, including lazy-loaded pages, original artwork, animations, and downloadable public resources.

## Integrated app

Run the Express server from `backend` with Node.js 22. It serves the existing frontend and the Auth, registration, dashboard, submission, and admin APIs from the same origin. See the [backend setup and deployment guide](backend/README.md) for local configuration, migration order, tests, and rollback.

## Static design preview

Run from this directory with Python 3:

```sh
python3 serve.py
```

Open http://127.0.0.1:4173/. Use `python3 serve.py --port 4174` if you need another port.

The static server is for viewing public pages and the original account screens. Use the integrated app to submit forms and test account flows. Web fonts load from Google when available.

The deployed bundles were inventoried with REA 7.0.0 (evidence `ev_114a0336d93d2d3138cfa49c0c91bd3301be28f44f98587503ccd7986025fc63`). The event branding, schedule, prize breakdown, registration flow, and contact information were updated after the capture.

The original HacFusion Voxel display font is checked in. To regenerate it, install the Python FontTools package and run `python3 tools/build-wordmark-font.py`.
