# Abhishek Masand, portfolio

A static website with no build step. Netlify redeploys it automatically on every push to `main`.

## Pages
| URL | File | What it is |
|---|---|---|
| `/` | `index.html` | Main portfolio: marketing, analytics and tech |
| `/creative-portfolio/` | `creative-portfolio/index.html` | Creative portfolio: video editing, photography, videography |

## Adding creative work
All creative content lives in **`creative-portfolio/data/projects.js`**. You never need to touch the page design.

1. Put your files in the matching folder:
   - `assets/creative/video-editing/`
   - `assets/creative/photography/`
   - `assets/creative/videography/`
2. Open `creative-portfolio/data/projects.js`, copy an existing entry, and change its details.
   The order of entries is the order on the page.
3. Delete the sample entries (`placeholder: true`) as you add real work.

### Videos
`videoUrl` can be a YouTube link, a Vimeo link, or a local file like `/assets/creative/videography/film.mp4`.
Videos only load when someone clicks play. For a hover preview, add `previewUrl`: a short, silent `.mp4` (2 to 5 seconds, under 2 MB).
Large video files are best hosted on YouTube or Vimeo rather than in this repository.

### Photos
Set `image` (full size) and optionally `thumbnail` (around 1000px wide), plus `width` and `height` in pixels so the grid doesn't jump while loading.
Export photos as JPEG or WebP, around 2000px on the long side, to keep the page fast.

### Showreel
Fill in `showreel.videoUrl` (for the Play showreel button), and optionally `showreel.poster` (a still image) and `showreel.previewUrl` (a short silent loop behind the hero).

### Tools
In `tools`, set `show: true` for each tool you want listed. No skill levels are shown.

## Contact form
The creative page has an enquiry form that uses Netlify Forms. In Netlify, open the site, go to **Forms**, and make sure form detection is enabled. Submissions then appear there, and you can turn on email notifications.
