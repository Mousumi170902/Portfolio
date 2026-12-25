<img src=".github/banner.svg" alt="Portfolio: A 3D, scroll-driven personal website" width="100%"/>

# Mousumi Das – Portfolio

Personal portfolio of **Mousumi Das**, Software Engineer at I Design My Life.

**Live:** https://portfolio-lemon-nine-98.vercel.app

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1572B6?style=flat-square&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

## Features

- 3D point cloud (three.js) that changes shape as you scroll: connected systems, database, DocTypes, pipeline, bar chart, envelope
- Pause button, reduced-motion support, and a plain page if WebGL is not available
- Typing animation, 3D scroll reveal and cards that tilt toward the mouse
- About, skills, experience, education, projects and contact sections
- Contact form that opens the visitor's email app with the message filled in
- Responsive layout for phones, tablets and desktops
- Resume download

## Structure

```
index.html     page content
src/site.css   styles
src/site.js    page behaviour
src/scene.js   3D background
public/      profile photo and resume PDF (served from the site root)
```

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173. `npm run build` writes the production site to `dist/`, which Vercel deploys.
