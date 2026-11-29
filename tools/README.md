# Profile README artwork

The images in `../assets` (header, proof stamps, project postcards, toolkit, terminal, buttons) are generated SVGs.

```bash
cd tools
npm install
npm run build
```

- **Edit facts** in `DATA` at the top of `build-assets.js`. Keep them in line with the portfolio.
- **Text** is converted to outlines (Space Grotesk, Inter and IBM Plex Mono, all SIL OFL), so it looks the same everywhere.
- **Icons** come from Simple Icons (CC0).
- **Animations** only add motion: every image's first frame is the complete picture, and motion stops for reduced-motion viewers.
