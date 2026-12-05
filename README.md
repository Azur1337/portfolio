# Azur · Portfolio

<img src="readme/hero.png" alt="Hero: pixel-art AZUR wordmark on warm paper, rotating text rings on a black field" width="100%">

```text
azur@portfolio:~$ whoami
Miguel Cadeddu. Publicly: Azur.
Fullstack engineer (web & systems) & UI/UX designer. Bochum, Germany.

azur@portfolio:~$ cat status.txt
available for part-time & freelance
```

This repo builds [0x187.dev](https://0x187.dev), my portfolio. I build
high-performance web applications and system tools, specialized in
SvelteKit, Rust, and Linux-based infrastructure.

## Work

<img src="readme/work.png" alt="Selected work section with project cards over an ASCII field" width="100%">

- **Workwatch** · SvelteKit, Java, PostgreSQL · 1st place, GFOS
  Innovationsaward 2024. Real-time attendance over WebSockets; I owned
  the front end. [Live](https://gfos24.0x187.dev)
- **Worksale** · SvelteKit, Java, PostgreSQL · 2nd place, GFOS
  Innovationsaward 2025. The 2024 build rearchitected around one source
  of truth. [Live](https://gfos25.0x187.dev)
- **HRTime** · .NET 10, Blazor Server, C# · Enterprise HR platform
  rebuilt from a .NET 6 monolith. In production, serving thousands of
  users.
- **Primitive** · Rust · A port of fogleman/primitive, verified against
  the Go binary on score trajectory and pixel diff.
  [Live](https://primitive.0x187.dev)
- **Chip-8 Emulator** · Rust, WebAssembly · The whole CPU in the
  browser, cycle-accurate, with a debugger that steps registers and
  memory. [Live](https://chip8.0x187.dev)
- **FileConv** · FFmpeg, WebAssembly · Multimedia conversion that runs
  entirely client-side; files never leave the browser.
  [Live](https://fileconv.0x187.dev)
- **azur-ascii-renderer** · TypeScript, Canvas 2D · The engine behind
  every glyph field on this site.
  [Repo](https://github.com/Azur1337/ascii-renderer)
- **Ruhrpottmetaller** · Design + build, Figma to production · Corporate
  site for a German metal-recycling company.
  [Live](https://ruhrpottmetall.de)

## Stack

| Layer     | Choice                  |
| --------- | ----------------------- |
| Framework | SvelteKit + Svelte 5    |
| Styling   | Tailwind CSS v4         |
| Graphics  | Canvas 2D (no WebGL)    |
| Language  | TypeScript              |
| Runtime   | Bun                     |
| Motion    | GSAP, Lenis             |
| Fonts     | Geist Sans + Geist Mono |

## Run it locally

```sh
bun install
bun run dev      # http://localhost:5173
bun run build    # production build (adapter-node)
bun run check    # type check
bun run lint     # prettier + eslint
bun run test     # vitest
```

## Deploy

`docker compose up --build` serves the site on :3000, healthcheck at
`/healthz`.

---

```text
azur@portfolio:~$ echo $LINKS
https://0x187.dev https://github.com/Azur1337 https://www.linkedin.com/in/azurdev/
```

[![Live site](https://img.shields.io/badge/live_site-0x187.dev-ae8963?style=flat-square)](https://0x187.dev)
[![GitHub](https://img.shields.io/badge/github-Azur1337-232323?style=flat-square&logo=github&logoColor=white)](https://github.com/Azur1337)
[![LinkedIn](https://img.shields.io/badge/linkedin-azurdev-232323?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/azurdev/)
