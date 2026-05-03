# Handoff: 404 Studio Portfolio Website

## Overview
A dark, Icelandic-themed portfolio site for 404 Studio — a 4-person design + engineering studio split between Reykjavík and Kaupmannahöfn. The site communicates craft and capability through bold typography, a volcanic color palette, a slow-motion video hero, and scroll-driven animations.

## About the Design Files
The files in this bundle are **high-fidelity design references built in HTML/CSS/JS** — not production code to ship directly. Your task is to recreate these designs in whatever framework best suits the project (Next.js + Tailwind is recommended for a studio portfolio), matching the visual output and interactions precisely.

## Fidelity
**High-fidelity.** Colors, typography, spacing, animations, and interactions are all final. Recreate pixel-accurately.

---

## Screens / Views

### 1. Hero (Full-screen video)
- **Purpose:** First impression. Looping slow-motion video of Icelandic black sand beach, text overlaid.
- **Layout:** Full viewport height (`100svh`). Video absolutely fills the container (extends 12% beyond bounds top + bottom to allow parallax without revealing edges). Dark gradient overlay. Content anchored to bottom-left at `padding: 0 44px 64px`.
- **Video:** `uploads/13422967_1920_1080_25fps.mp4` — autoplay, muted, loop, playbackRate set to `0.75` via JS. Ken Burns: scale from 1.04 → 1.0 over 10s on load.
- **Overlay:** `linear-gradient(to top, rgba(10,9,8,0.95) 0%, rgba(10,9,8,0.28) 55%, transparent 100%)` + radial vignette. Darkens progressively on scroll.
- **Kicker text:** 11px, 500 weight, letter-spacing 0.2em, uppercase, color `#D4622A`. Fades in on load (delay 0.2s).
- **Headline:** `font-family: Archivo Narrow 900`, `font-size: clamp(80px, 13vw, 196px)`, line-height 0.86, letter-spacing -0.035em, uppercase, color `#EDE8DF`. Punctuation dots colored `#D4622A`. Each line clips up from below on load (translateY 108% → 0, cubic-bezier(0.16,1,0.3,1), staggered 0.18s apart starting at 0.3s).
- **Bottom row:** Grid (1fr auto), border-top `rgba(237,232,223,0.12)`, padding-top 32px. Fades in at delay 1.1s.
  - Left: description text, 16px 300 weight, color `rgba(237,232,223,0.45)`, max-width 420px.
  - Right: 3 stat items — number in Archivo Narrow 900 44px, label in 10px 500 uppercase. First number in lava orange.
- **Scroll hint:** Bottom-right, animated line + "Skruna" label. Fades out on scroll.

### 2. Marquee Bar
- **Layout:** Full-width, overflow hidden. Background `#0A0908`. Padding 13px 0.
- **Track:** Animated `translateX(0 → -50%)` over 22s linear infinite. Doubled items for seamless loop.
- **Items:** Archivo Narrow 700, 13px, letter-spacing 0.1em, uppercase, color `rgba(237,232,223,0.35)`. Orange dot separators (4×4px, `#D4622A`).

### 3. Services Section
- **Background:** `#111009` (--rock). Padding 100px 44px.
- **Header:** 2-col grid (1fr 1fr). Left: eyebrow (10px, lava) + large heading (Archivo Narrow 900, clamp(56px, 8vw, 108px), 0.88 line-height). Right: intro text (16px 300, `rgba(237,232,223,0.45)`).
- **Service rows:** 4 items. Grid: 60px 1fr 44px. Min-height 88px. Border-top/bottom `rgba(237,232,223,0.08)`.
  - On hover: dark ash background (`#1D1B17`) fills from left (width 0→100%, 0.38s cubic-bezier(0.76,0,0.24,1)). Lava 4px left border appears simultaneously. Arrow rotates -45deg and turns lava.
  - Number: 11px 700 Archivo Narrow, lava color.
  - Name: Archivo Narrow 900, clamp(20px, 2.8vw, 38px), uppercase, cream.
- **Scroll reveal:** Items slide in from translateX(-30px) with staggered 0.1s delays.

### 4. Manifesto Section
- **Background:** `#1D1B17` (--ash). Padding 100px 44px.
- **Layout:** 2-col grid (200px 1fr).
- **Label:** 10px 500, letter-spacing 0.2em, uppercase, `rgba(237,232,223,0.25)`. Has border-top `rgba(237,232,223,0.08)`.
- **Text:** Archivo Narrow 900, clamp(36px, 5.5vw, 80px), line-height 0.96, letter-spacing -0.03em, uppercase, cream. Key phrases in lava. Supporting phrases at opacity 0.3.

### 5. About Section
- **Background:** `#111009`. Padding 100px 44px.
- **Layout:** 2-col grid (1fr 1fr), gap 100px.
- **Left:** Large heading (clamp 52px→100px), body text (16px 300, `rgba(237,232,223,0.45)`, 1.8 line-height).
- **Right:** Label (10px, border-bottom rule) + two philosophy statements in Archivo Narrow 700, clamp(22px→36px), uppercase. Lava 36×2px rule between them. Key words in lava color.

### 6. Team Section
- **Background:** `#0A0908` (--black). Padding 100px 44px.
- **Header:** flex space-between. Heading same scale as other sections. Sub-label: 11px, `rgba(237,232,223,0.2)`.
- **Grid:** 4-col, border-top `rgba(237,232,223,0.08)`.
- **Cards:** Border-right + border-bottom rules. Padding 40px 32px. On hover: background `rgba(212,98,42,0.05)`, index number turns lava, role text turns `#E8832A`.
- **Index:** 10px, opacity 0.12 default → lava on hover.
- **Name:** Archivo Narrow 900, 19px, uppercase, cream.
- **Role:** 12px 400, `rgba(237,232,223,0.25)`.
- **Scroll reveal:** Cards slide up from translateY(20px), staggered 0.1s.

### 7. Footer
- **Background:** `#0A0908`. Border-top rule. Padding 28px 44px.
- **Layout:** flex space-between. Logo left, location dots center, copyright right.
- **Logo:** Archivo Narrow 900, 13px, `rgba(237,232,223,0.25)`. Slash in lava.
- **Location dots:** 4px circles, lava, blinking animation (2.5s ease-in-out, opacity 1→0.15→1, offset 1.25s on second dot).

---

## Interactions & Behavior

### Hero Scroll Transition (JS)
On `window.scroll`:
- `progress = Math.min(scrollY / (heroHeight * 0.68), 1)`
- Hero content: `opacity = 1 - p * 1.5`, `translateY = p * 48px`
- Video: `translateY = -(scrollY * 0.18)px` (parallax upward)
- Overlay darkens: extra opacity `p * 0.5` added to gradient stops

### Load Animations
1. Body gets class `.loaded` after 80ms
2. Video Ken Burns: CSS transition `transform 10s ease-out`
3. Hero kicker: opacity 0→1 (0.6s, delay 0.2s)
4. Headline lines: translateY 108%→0 (1.1s cubic-bezier(0.16,1,0.3,1), staggered)
5. Hero bottom: opacity 0→1 (0.8s, delay 1.1s)
6. Scroll hint: opacity 0→1 (0.6s, delay 1.5s)

### Scroll Reveal (IntersectionObserver, threshold 0.1)
Elements with class `.sr`, `.svc`, `.team-card` animate in when entering viewport.
- `.sr`: translateY(22px) → 0, opacity 0→1, 0.7s ease
- `.svc`: translateX(-30px) → 0
- `.team-card`: translateY(20px) → 0

---

## Design Tokens

### Colors
```
--black:   #0A0908        /* darkest background */
--rock:    #111009        /* main dark bg */
--ash:     #1D1B17        /* slightly lighter surface */
--cream:   #EDE8DF        /* primary text */
--cream2:  rgba(237,232,223,0.45)  /* secondary text */
--rule:    rgba(237,232,223,0.08)  /* borders/dividers */
--lava:    #D4622A        /* primary accent */
--lava2:   #E8832A        /* secondary accent / hover */
```

### Typography
```
Display:  Archivo Narrow, weight 700/900
Body:     Archivo, weight 300/400/500
```
Google Fonts import:
`https://fonts.googleapis.com/css2?family=Archivo+Narrow:ital,wght@0,400;0,500;0,700;0,900;1,400&family=Archivo:wght@300;400;500&display=swap`

### Spacing
- Section padding: `100px 44px`
- Nav height: `56px`
- Content max-width: none (full-width grid)

### Easing
- Snappy spring: `cubic-bezier(0.16, 1, 0.3, 1)`
- Sharp out: `cubic-bezier(0.76, 0, 0.24, 1)`

---

## Assets
- `uploads/13422967_1920_1080_25fps.mp4` — hero background video (Icelandic landscape)
- `uploads/cassie-boca-x-tbVqkfQCU-unsplash.jpg` — Icelandic black sand beach (available for future use)
- `uploads/connor-dugan-2l9BhKOvSNI-unsplash.jpg` — Icelandic cliff beach (available for future use)

---

## Files
- `index.html` — Complete hi-fi design reference. All HTML, CSS, and JS in a single file.
- `404-alt.html` — Alternative Apple-inspired light version (not the primary direction).

---

## Recommended Stack
**Next.js 14 (App Router) + Tailwind CSS + Framer Motion**
- Use Framer Motion for the clip-path text reveals and scroll-driven transitions
- Use `next/font` to load Archivo + Archivo Narrow
- Video: `<video>` tag with `autoPlay muted loop playsInline`, set `playbackRate` in a `useEffect`
- Scroll parallax: Framer Motion `useScroll` + `useTransform`
