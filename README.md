# PixelTools

> Release candidate: **1.0.0-rc.4**. The public beta is deployed; see [release readiness](RELEASE_CHECKLIST.md) for remaining manual launch checks.

A premium, free online image and PDF toolkit. The product focuses on practical file workflows, clear controls and browser-local processing.

The refreshed interface includes popular task shortcuts, searchable category filters, dedicated tool workspaces, clear privacy guidance and responsive public pages.

## Stack
- React 18, TypeScript and Vite 8
- Canvas API, ImageBitmap and browser File APIs
- EXIF inspection with exifr
- Vitest and React Testing Library
- Cloudflare Pages with GitHub integration

## Working tools
1. Image Compressor — JPG/WebP quality presets and target-size search, plus PNG lossless export
2. Image Resizer — custom pixels, aspect-ratio lock, percentage scales and social presets
3. Image Cropper — exact pixel coordinates and centered aspect-ratio presets
4. Image Converter — JPG, PNG and WebP, quality controls and configurable JPG background
5. Image Rotator — arbitrary-angle rotation, quick quarter turns and reset
6. Image Flipper — horizontal and vertical mirroring
7. Image Watermark — text or transparent PNG/WebP logo, color, position, opacity and size controls
8. Rounded Corners — adjustable radius with transparent PNG export
9. Image Blur — adjustable blur strength
10. Grayscale Converter — monochrome output
11. Image Color Picker — pixel sampling, dominant color palette, HEX/RGB/HSL and copy actions
12. Image Metadata Viewer — file properties, readable EXIF details (including possible GPS tags) and JSON report export
13. Image to Base64 — copy or save raw Base64 or a full data URL
14. Image Metadata Cleaner — re-encode a clean copy without copying original EXIF/GPS metadata
15. Batch Image Converter — convert up to 30 images and download each result or a ZIP archive
16. Image to PDF — combine JPG, PNG or WebP images into an ordered multi-page A4 PDF

17. Solid-Color Background Remover — remove a sampled or selected color with tolerance, feather and optional edge connectivity, exporting PNG
18. Image Enlarger — choose 2×, 3× or 4× scaling, smooth or pixel-art interpolation

The public catalogue contains 18 implemented tools and no unavailable preview cards. The two new tools use deterministic browser-local processing, not AI subject detection or AI super-resolution. The 3,000-entry `TOOL_ROADMAP.md` is an internal planning inventory and is not generated as public catalogue entries or SEO pages. Batch Image Converter and Image to PDF are integrated into this release-candidate branch; independent export checks and manual browser/device acceptance remain release gates.

## Privacy and safety
- Working image tools process files locally in the browser; selected image files are not uploaded to a PixelTools image-processing server.
- Supported inputs: JPG, PNG and WebP.
- Upload file limit: 25 MB.
- Input and output dimension guard: header dimensions are checked before pixel decoding; at most 12,000 pixels per side and 60 megapixels total.
- EXIF data can contain sensitive camera details and GPS coordinates; it is read locally in the metadata viewer.
- JPEG exports use a selectable background color because JPEG cannot preserve transparency.
- The Metadata Cleaner re-encodes pixels rather than copying the source file container. Browser encoders may write basic output metadata; do not treat it as a forensic sanitizer.
- The site uses system fonts and is hosted on Cloudflare Pages. Cloudflare may independently process technical request and security data. See the [Privacy Policy](https://pixeltools-9xe.pages.dev/privacy/).

## Install and offline
Open the website online once and wait for the offline-ready message. Supported browsers can install the PWA through the app button or browser menu. The app shell and all static tools are cached by a content-addressed service worker; processed images stay in memory, not Cache Storage. Updates wait for live tabs to close to protect active exports. Offline readiness can be lost if the browser evicts storage. There is no separately hosted source archive or executable installer.

## SEO and informational pages
- Home, About, Privacy Policy, Terms, Contact and 404.
- Dedicated tool landing pages with unique titles, descriptions, canonical URLs and FAQ structured data.
- XML sitemap, robots.txt, Open Graph metadata, favicon and security headers.
- Canonical URLs and sitemap entries use the Pages hostname configured for this release.

## Development and verification
```bash
npm ci
npm run dev
npm run typecheck
npm test
npm run build
npm audit --audit-level=high
```

CI runs full and production-only dependency audits, TypeScript checks, image utility and rendering-pipeline unit tests, tool user-flow tests, static SEO/security contract tests and a production build on pushes, pull requests and manual dispatches to main. Successful builds are retained as 30-day GitHub Actions artifacts. The committed `package-lock.json` is installed with `npm ci` for reproducible dependency resolution.

## Cloudflare Pages
- Project: `pixeltools`
- Production branch: `main`
- Build command: `npm run build`
- Build output directory: `dist`
- Live project hostname: `https://pixeltools-9xe.pages.dev`

The repository's `wrangler.jsonc` is used only by the separate Cloudflare Workers Builds branch-preview workflow. It serves the generated `dist/` files through a Worker Preview; it does not change the Pages production project, production branch or Pages deployment command. Worker Preview URLs are public unless protected separately with Cloudflare Access.

No server-side environment variables are required for the current browser-only release. If the production hostname changes, update canonical URLs, sitemap and robots.txt.

## Accessible release-candidate build
The existing production Pages project uses the standard build. An isolated public release-candidate project can be built with `node scripts/build-public-rc.mjs`, emitting the same working tools with explicit draft legal pages, the RC hostname, and noindex headers/meta tags until the remaining legal and physical-device gates are satisfied. The RC is not a final stable release.

## Release and support
- Release status and manual acceptance gates: [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md)
- Detailed browser/device and export acceptance matrix: [MANUAL_QA_MATRIX.md](MANUAL_QA_MATRIX.md)
- Evidence-based repository audit: [RELEASE_AUDIT.md](RELEASE_AUDIT.md)
- Pakistan legal review decisions and owner/counsel checklist: [LEGAL_REVIEW_PAKISTAN.md](LEGAL_REVIEW_PAKISTAN.md)
- User-facing changes: [CHANGELOG.md](CHANGELOG.md)
- Support and bug reports: [SUPPORT.md](SUPPORT.md)
- Security reporting: [SECURITY.md](SECURITY.md)
- Search Console and sitemap owner setup: [SEARCH_CONSOLE.md](SEARCH_CONSOLE.md)
- GitHub branch protection and repository settings: [GITHUB_SETTINGS.md](GITHUB_SETTINGS.md)
- Production rollback procedure: [ROLLBACK.md](ROLLBACK.md)

## Product policy
PixelTools is free to use. The current release has no ads, subscriptions or paid gates.
