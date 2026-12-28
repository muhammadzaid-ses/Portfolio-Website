![Muhammad Zaid project banner](docs/project-banner.svg)

# Portfolio-Website

Muhammad Zaid’s software engineering portfolio includes 11 projects, a downloadable CV and Zaid’s Digital Twin. Vault Heist, UrbanEase and Hostel Warden have interactive previews on the home page.

[![Vault Heist gameplay showing four correct preorder selections](src/art/vault-heist-play.webp)](https://muhammad-zaid-folio.workspace-620377.chatgpt.site/projects/vault-heist#screens)

## Project screens

Each of the six projects with public source code has a gallery of original screens. Open a project, select a screen by name and choose **Full size** to inspect it. The left and right arrow keys switch screens when a gallery link has focus.

The gallery entries in `src/screens.js` match the original URL and slug. Each screen has a WebP filename in `src/art/`, a short label and a caption. Use a new filename for a replacement so browsers pick up the change. Uploading a custom cover in the editor takes priority over the bundled gallery.

## Explore the portfolio

Move over any text in the portfolio to scatter the letters, or tap text on a touchscreen. Editable fields and reduced-motion mode keep the text still. Hover over the lower half of the portrait or tap the circular arrow to switch poses. Open **Explore** and choose a door for C++ and DSA, web apps or Python. Projects and door counts come from the published profile. The footer has a reduced-motion setting. Old `/story` bookmarks redirect to the current homepage.

The certificates section reads from `src/certificates.js`. Each entry uses its Coursera verification ID as the filename for the original PDF and the WebP preview in src/art. The same entries supply the Digital Twin’s answers.

The homepage template is in `src/home-template.js`. The browser loads `home.js`, `doors.js` and `signature.js` with the shared particles.js effect, demos and Digital Twin chat. Run the tests after updating editor integrations.

## Run locally

Install Node.js 24. No external packages or API keys are required. From the project folder, run the following command.

```sh
npm run dev
```

Open [the home page](http://127.0.0.1:3000), [the project gallery](http://127.0.0.1:3000/projects) or [Zaid’s Digital Twin](http://127.0.0.1:3000/ask). Press Ctrl+C to stop the server.

## Edit projects and answers

To enable the local editor, stop the server and restart it with the editor flag. On Windows, use PowerShell.

```powershell
$env:LOCAL_EDITOR="1"
npm run dev
```

In Bash or zsh, run `LOCAL_EDITOR=1 npm run dev`. Keep this development server on your own computer. Editor mode allows local editing without a sign-in.

1. Open [the editor](http://127.0.0.1:3000/admin). Add a project or import a public GitHub repository.
2. Fill in its title, URL slug, summary, description and comma-separated technologies. Use the DSA tag for data structures projects. Upload a custom cover to override the bundled illustration.
3. Update the profile and Assistant FAQs to add information the Digital Twin can use. Update the profile separately when replacing the CV.
4. Save a draft, preview the changes, then select **Publish all**. This publishes all saved sections together. Local edits stay in `.local.db` on this computer.

## Digital Twin

Try asking “Which games are in Gaming Hub?” and then “What stack did it use?” For Roman Urdu, try “Zaid ne FSc kahan se ki?”

The assistant matches questions against published projects, profile fields and FAQs. It uses spelling similarity, project aliases and the previous topic to interpret follow-ups. An on-device language model, if already available, can suggest a clearer question. Answers come from the published information. There are no paid model calls or automatic model downloads. Chat history lives in browser session storage and can be cleared from the chat panel.

## Test and build

```sh
npm test
npm run build
npm run validate
```

The test suite uses a temporary in-memory database. The build assembles the site and its assets into `worker/index.js` and creates `dist/`. Running the development server or the tests also regenerates the worker.

## Source and hosting

- `src/data.js` contains the initial profile and project details. Once the editor saves a profile, the database takes precedence.
- `src/twin.js` handles questions. The UI, demos and editor live under `src/`.
- `src/art/` holds the project screens, illustrations, Inter fonts and [font license](src/art/Inter-OFL.txt). The bundled CV is `src/cv.pdf`.
- `src/server.js` serves the site and handles editor requests. The local server uses SQLite. Hosted deployments use D1 as `DB`, the migration in `drizzle/` and R2 as `BUCKET`.
- The hosted editor requires an authenticated owner identity supplied by a trusted hosting layer. Never forward a visitor-supplied identity header to the worker. Configure the hosting project separately. Repository pushes do not publish local database edits.

[GitHub](https://github.com/muhammadzaid-ses) · [LinkedIn](https://www.linkedin.com/in/muhammad-zaid-8396353a8) · [LeetCode](https://leetcode.com/u/MZaId1506/)


---
[More projects](https://github.com/muhammadzaid-ses) · [LinkedIn](https://www.linkedin.com/in/muhammad-zaid-8396353a8)

## About the developer

**Muhammad Zaid** — Software Engineering student at FAST-NUCES Islamabad and UI/UX designer. I build interactive C++ games, Python applications and responsive web experiences, with an emphasis on algorithms, clean interfaces and practical problem solving.

- [University email](mailto:i253088@isb.nu.edu.pk)
- [LinkedIn](https://www.linkedin.com/in/muhammad-zaid-8396353a8)
- [LeetCode](https://leetcode.com/u/MZaId1506/)
