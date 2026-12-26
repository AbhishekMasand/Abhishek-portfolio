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

## Mr. Shots (the little guide on the creative page)

- Code: `creative-portfolio/shotz.js` (the character and his poses) and `shotz-boot.js` (when and where he loads, his lines).
- His lines per section are in `LINES` at the top of `shotz-boot.js`. Which pose goes with which section is `SECTION_POSE` in `shotz.js`.
- Right now he's built in code with Three.js (in `creative-portfolio/vendor/three/`). He loads only on desktop with a mouse,
  after the page has settled. Phones, tablets and reduced-motion visitors get his still portrait (`assets/creative/mr-shots.png`).
- He sits in the bottom-right corner at about 18% of the screen height, and fades back (and lets clicks through) whenever
  he's over a button, link, card or thumbnail.

### Swapping in a proper 3D model

Put the file at `assets/creative/mr-shots.glb`, set `mascotModel: "/assets/creative/mr-shots.glb"` at the top of
`creative-portfolio/data/projects.js`, and push. If the file fails to load, the code-built figure is used instead. What the file needs:

- One GLB file, under 2 MB (Draco or Meshopt compression is fine), under 15k triangles, at most 2 textures at 1024px.
- Character standing at the origin, facing +Z, feet on the ground, about 1 unit tall. Y up.
- One skeleton, props (camera, backpack, laptop, clapperboard, sunglasses) as separate meshes that the clips show and hide.
- Animation clips, all looping unless noted, named exactly:
  `idle`, `walk`, `welcome` (wave), `photographer` (camera up, shutter press), `videographer` (recording),
  `editor` (sitting with the laptop), `traveller` (backpack and camera), `director` (clapperboard snap),
  `celebration` (thumbs-up). Optional: `farewell` (wave goodbye) and `visitor` (takes your photo, when clicked).
- Blinking and small head moves baked into the clips, no big bounces.
- Transparent background, no lights or cameras in the file.
