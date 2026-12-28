# SVCN College Frontend

This React/Vite project adapts the public pages and portal UI from the supplied RNSIT project. It includes frontend routes for the student, parent, faculty, HOD, admin and recruiter portals and their existing modules.

## Run on Windows

1. Extract the ZIP and open the **SVCN-Frontend** folder in VS Code.
2. Open **Terminal → New Terminal**. With Node.js installed, run:

   ```powershell
   npm.cmd ci
   npm.cmd run dev
   ```

3. Open the local URL printed by Vite, typically http://localhost:5173.
4. Select a role in **Login**. Use the preview credentials shown on each sign-in screen. The password is `Preview2026`; emails follow the pattern `student@example.test`, `parent@example.test`, `faculty@example.test`, `hod@example.test`, `admin@example.test` and `recruiter@example.test`.

The browser preview uses sample or empty data. Account registration, password recovery, server saves, document uploads and UPI payments require a connected SVCN backend. Preview sessions live in browser session storage. The site defaults to preview mode and does not proxy API requests in that mode.

## Build

Run `npm.cmd run build`. Use `npm.cmd run preview` to check the build locally. A deployed host must rewrite frontend routes to `index.html`.

## Backend integration later

For an independently configured SVCN backend, set `VITE_SVCN_API_MODE=connected` in `.env.local` and optionally set `SVCN_API_TARGET` for Vite's API proxy. In production, serve `/api` on the same origin through the SVCN backend. The frontend retains the reference API contracts.

## Public content and artwork

SVCN's official website is the basis for the college profile, vision and mission, courses, principal, placements, research, transport, admissions contacts and dated notices. Public navigation uses local routes. The research brochure opens the official PDF. The header banner, emblem, campus entrance photograph and department images are bundled from the official [SVCN homepage](https://svcn.ac.in/). The alumni photograph is from the official [SVCN gallery](https://svcn.ac.in/gallery/).
