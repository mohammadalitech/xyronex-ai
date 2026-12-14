# RepoLens

**Understand any public GitHub repository in seconds.**

RepoLens is a lightweight, browser-based repository explorer. Paste a public GitHub repository URL or `owner/name` and get a readable overview of its metadata, languages, top-level files, recent commits, and contributor activity.

## Features

- 🔎 Look up any public GitHub repository.
- 📊 View stars, forks, open issues, watchers, and default branch.
- 🧩 Explore the language breakdown returned by GitHub.
- 🗂️ Browse the repository's top-level file and folder structure.
- 🕒 Review recent commits with author and message.
- 👥 See contributor activity.
- 💡 Get transparent, rule-based project insights (not AI-generated claims).
- 📱 Responsive dark interface; no account or API key required.

## Run locally

No build step is required.

1. Clone this repository.
2. Open `index.html` in a browser, or serve the folder with a local static server.
3. Paste a public repository URL, such as `https://github.com/vercel/next.js`.

## Tech stack

- HTML5
- CSS3
- Vanilla JavaScript
- GitHub REST API

## API and limits

RepoLens uses unauthenticated public GitHub REST API endpoints. GitHub applies rate limits to unauthenticated requests, so repeated lookups may temporarily fail. Private repositories are not supported.

## Project structure

```
.
├── index.html
├── styles.css
├── app.js
├── LICENSE
└── README.md
```

## Roadmap

- [ ] Compare two repositories
- [ ] Export a repository report
- [ ] Optional authenticated mode
- [ ] More detailed commit and release analytics

## Disclaimer

RepoLens is an independent learning project and is not affiliated with GitHub.

## License

MIT
