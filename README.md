# Tuyokly

![App version](https://img.shields.io/static/v1?label=Tuyokly&message=1.0.1&color=8b5cf6)
![Base UI](https://img.shields.io/static/v1?label=%40base-ui%2Freact&message=%5E1.10.0&color=8b5cf6)
![dnd-kit core](https://img.shields.io/static/v1?label=%40dnd-kit%2Fcore&message=%5E6.3.1&color=8b5cf6)
![dnd-kit sortable](https://img.shields.io/static/v1?label=%40dnd-kit%2Fsortable&message=%5E10.0.0&color=8b5cf6)
![dnd-kit utilities](https://img.shields.io/static/v1?label=%40dnd-kit%2Futilities&message=%5E3.2.2&color=8b5cf6)
![Inter](https://img.shields.io/static/v1?label=%40fontsource-variable%2Finter&message=%5E5.3.2&color=8b5cf6)
![class-variance-authority](https://img.shields.io/static/v1?label=class-variance-authority&message=%5E0.7.1&color=8b5cf6)
![cn](https://img.shields.io/static/v1?label=cn&message=%5E0.5.2&color=8b5cf6)
![lucide-react](https://img.shields.io/static/v1?label=lucide-react&message=%5E1.96.0&color=8b5cf6)
![React](https://img.shields.io/static/v1?label=react&message=%5E19.0.0&color=8b5cf6)
![React DOM](https://img.shields.io/static/v1?label=react-dom&message=%5E19.0.0&color=8b5cf6)
![shadcn](https://img.shields.io/static/v1?label=shadcn&message=%5E4.24.1&color=8b5cf6)
![tw-animate-css](https://img.shields.io/static/v1?label=tw-animate-css&message=%5E1.5.0&color=8b5cf6)
![Tailwind Vite](https://img.shields.io/static/v1?label=%40tailwindcss%2Fvite&message=%5E4.3.5&color=8b5cf6)
![Vite React plugin](https://img.shields.io/static/v1?label=%40vitejs%2Fplugin-react&message=%5E6.0.0&color=8b5cf6)
![Tailwind CSS](https://img.shields.io/static/v1?label=tailwindcss&message=%5E4.3.5&color=8b5cf6)
![Vite](https://img.shields.io/static/v1?label=vite&message=%5E8.0.0&color=8b5cf6)
![Vite PWA](https://img.shields.io/static/v1?label=vite-plugin-pwa&message=%5E2.0.0&color=8b5cf6)

A browser-based random draw app for parties, free prize events, classrooms and
other non-gambling activities. Package badges show the version ranges declared
in `package.json`; installed versions are recorded in `package-lock.json`.

**Live app:** [tuyokly.pages.dev](https://tuyokly.pages.dev/)

## Features

- **Drawing:** Wheel, Slider and Slot reel visualizations; adjustable duration;
  sound controls; and vibration on supported browsers and devices.
- **Entries:** Add up to 50 entries, enable or disable them, reorder by drag or
  keyboard, and optionally auto-disable winners. Duplicate names are separate
  entries. New names are limited to 20 UTF-16 code units.
- **Prizes:** Add prizes and quantities, reorder them, and choose a prize
  manually or use list order. Auto-disable can stop prizes once their quantity
  is awarded; turning it off allows awards beyond that quantity. New prize
  names share the 20-code-unit limit.
- **Winners:** Keep the latest 20 results, sort, copy, export to TXT or CSV,
  and clear history. Prize winners show a trophy while prizes are listed;
  numbered results show draw order when the prize list is empty. Exports include
  displayed numbers. CSV protects spreadsheet formula-like values.
- **Redraw:** Discard the current result and prize award and draw again from the
  same eligible entries. The previous winner can be selected again.
- **Convenience:** Responsive layout, in-app help, privacy and terms dialogs,
  first-use examples, a themed loading skeleton, and offline installation.
- **Local storage:** Entries, prizes, recent winners and settings stay in the
  browser on the device. Existing lists, including cleared lists, are preserved
  on later visits.

Tuyokly is not for gambling, betting or wagering. See the in-app terms for
details. The policy text is a general draft and may require legal review.

## Getting started

Use a current Node.js LTS release and npm:

```sh
npm install
npm run dev
```

Open the address printed by Vite. To test offline behavior:

```sh
npm run build
npm run preview
```

Offline mode does not work with the development server. Open the built app
once while online (or on localhost) before going offline. Hosting requires HTTPS
for service workers. Use **Install for offline use** for the browser's install
prompt or instructions. On iPhone and iPad, use Safari's Share menu and
**Add to Home Screen**; on Android, use the browser's install or add-to-home
screen menu. On mobile, the install and sound controls appear as icons in the
header. Browser support and menu names vary.

## Versioning and releases

Tuyokly follows Semantic Versioning (`MAJOR.MINOR.PATCH`), with the app
version in `package.json` as the source of truth. The initial release is
`1.0.0`. Increment MAJOR for incompatible changes, MINOR for backward-compatible
features, and PATCH for backward-compatible fixes. Keep `package-lock.json` and
`CHANGELOG.md` in sync with each version. Changes on `main` may be newer than
the live app and may include preparations for the next release.

To publish a production release, create a GitHub Release from a matching
`vMAJOR.MINOR.PATCH` tag (for example, `v1.0.0`) and publish it as a stable
release. The Cloudflare Pages workflow deploys only that tagged version after
the release is published; pushes, pull requests, drafts and prereleases do not
update the live site. The workflow also checks that the tag matches
`package.json`.

Configure these GitHub repository settings before publishing:

- **Actions secret** `CLOUDFLARE_API_TOKEN`, with Cloudflare Pages edit access.
- **Actions secret** `CLOUDFLARE_ACCOUNT_ID`.
- **Actions variable** `CLOUDFLARE_PAGES_PROJECT_NAME`, set to the Pages
  project's name. Its production branch should match the repository's default
  branch.

The workflow builds the release tag and deploys it to the production branch.
Tuyokly uses a Direct Upload Pages project, so Cloudflare does not deploy Git
pushes automatically. For a Git-integrated Pages project instead, disable
automatic production and preview deployments under **Settings** > **Build** >
**Branch control**.

## Usage

1. Add or edit entries and, optionally, prizes. First-use examples can be
   removed. Drag handles to change list order; keyboard users can press Space,
   use the arrow keys, and press Space again to drop.
2. Select Wheel, Slider or Slot reel, set the draw duration and start the draw.
   The first available prize is used unless **Draw this** selects another;
   **Use list order** clears the manual selection.
3. Keep, disable, remove or redraw the winner. Use the Winners section to sort,
   copy or export the results. Clearing it starts a new numbered sequence.

Local browser data can be lost when site data is cleared. Export important
results. Earlier text-only winner history was cleared during the numbered-badge
upgrade because it did not contain the data needed for badges.

## Development

```sh
node --test
npm run build
```

The app uses React and Vite. Application code and focused tests live in `src`;
the PWA configuration is in `vite.config.js`. See [CHANGELOG.md](CHANGELOG.md)
for release history.
