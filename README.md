# Give Bot for GitHub and Devin

This package includes the Give Bot interface, the UK directory, the six interactive tools and the original visual assets from version 7 of the live site. The public demo stores sample purchases, fundraiser activity and personal contributions in the current browser. Shared accounts, live partner payments and existing user records belong to the separately hosted service.

## Start an empty GitHub repository

You can upload this one ZIP to the repository root. In the Devin session that has access to that repository, give it the following instruction.

> Unpack Give_Bot_GitHub_Starter.zip into the repository root, keeping the directory structure. Use the supplied application in public/ as the starting point. Read README.md, Give_Bot_Devin_Build_Brief.json and Give_Bot_Devin_Prompts.md. Run npm run build and npm run dev. Check the home page, adidas Trainers, Catch22, the Oxford student pantry and #insights/methodology. Confirm the Cerise+SPTF logo displays and test a £50 sample basket at 4%. Share the preview URL, the image checks and the observed £2 receipt. Commit the extracted source and assets on a feature branch.

For an established app, extract the package to a temporary folder first. Compare its public/assets/ with the existing public asset directory; copy the required media and public data mappings into the app's own layout. Use the existing-app prompt in the guide. Keep your current project files under version control.

## Preview or publish

- Run npm run dev from the extracted folder, then open http://localhost:4173/#insights/methodology. The preview needs Python 3 and npm. It serves only public/.
- Run npm run build with a current Node.js installation. The publish directory is demo-dist/. The project has no npm package dependencies.
- Enable HTTPS on the deployed demo to use browser sharing and secure browser APIs. Open the link in a fresh browser to test the empty ledger, sample order and charity pages.
- The original mobile QR image points to the live Give Bot site. If your pitch should open your new GitHub-backed deployment, update public/assets/mobile-link.png after your public URL is known.

## Run locally

Requirements: Node.js 18 or later (for the build) and Python 3 (for the local server). There are no npm packages to install.

1. `git clone https://github.com/tntmelb/give-bot-finhack.git && cd give-bot-finhack`
2. `npm run dev`, then open http://localhost:4173/ to work from `public/`.
3. `npm run build` to copy `public/` into `demo-dist/`, the folder that gets published.
4. `python3 -m http.server 4180 --directory demo-dist` to check the production build at http://localhost:4180/.

## Deploy to Netlify

`netlify.toml` in the repository root already holds the settings, so Netlify needs no manual configuration.

| Setting | Value |
| --- | --- |
| Base directory | (leave empty) |
| Build command | `npm run build` |
| Publish directory | `demo-dist` |
| Functions directory | (none) |
| Environment variables | (none required) |

Deploy from GitHub:

1. Sign in at https://app.netlify.com and choose **Add new site → Import an existing project**.
2. Choose **GitHub**, authorise Netlify and pick `tntmelb/give-bot-finhack`.
3. Choose the branch to deploy (`main` after the pull request is merged).
4. Leave the build settings as detected from `netlify.toml` and select **Deploy site**.
5. Optionally rename the site under **Site configuration → Change site name** to get `https://<name>.netlify.app`.

Deploy from the command line instead: `npm run build`, then `npx netlify-cli deploy --prod --dir demo-dist`.

Every page is a hash route such as `#insights/methodology`, so the site needs no redirect rules and all asset paths are relative. The app needs no API keys or secrets. Netlify serves it over HTTPS, which the copy-link and sharing features require.

## Prototype limitations

- Orders, cashback, pledges and refunds are samples. No money moves and no retailer or charity is contacted.
- Sample orders, receipts, groups and fundraisers are saved in the visitor's browser (`localStorage`). They persist across refreshes on that device and are not shared between devices or people. If the browser blocks storage, the app says the change will be lost on refresh.
- A fundraiser created in the demo opens only in the browser that created it; its link does not work for other visitors. The two example fundraisers and all charity pages have links that work for everyone.
- Shared accounts and shared fundraisers need the separately hosted service (`/api/cashback`, `/api/funding`), which this static demo does not include or call.
- John Lewis, Argos and Boots list department rates for reference; their sample orders use the store-wide rate.
- The evidence check compares a claim's topic, source link, amount, reporting period and scope with the published reference. It does not read the linked document or authenticate it.
- Retailer rates are illustrative, and the Cerise+SPTF collaboration is a proposal.

## Where the images go

The website serves the contents of public/ at its root. A file in public/assets/uk/methodology/ therefore has the URL /assets/uk/methodology/. Preserve the filenames, capitalisation and directory structure.

| Content | Where to look |
| --- | --- |
| Give Bot brand, home banner and mobile QR | public/assets/ |
| Retailer marks and 11 featured shop photos | public/retail-media.js maps each retailer to its file and records its source. |
| All 15 department images and both example fundraiser photos | public/collection-media.js maps the routes to local photos, credits, source links and alt text. |
| Six UK charities, their projects and the community groups | public/assets/uk/causes/ and public/assets/uk/groups/. Several groups and appeals use their organising charity's own logo. |
| Official Cerise+SPTF wordmark | public/assets/uk/methodology/cerise-sptf.png |
| Colours, layout, spacing and navigation icons | Stylesheets and presentation scripts in public/. The inline icons render from the source. |

Cerise+SPTF publishes Universal Standards for responsible inclusive finance. Give Bot calculates its own evidence scores and describes collaboration on outcome measurement as proposed. See the [source standards](https://cerise-sptf.org/universal-standards/) and [official logo kit](https://en.spi-online.org/resources/view/cerise-sptf-branding-kit).

Use the two included Devin handoff files for feature prompts and acceptance tests. The ready-made static demo in this ZIP publishes with npm run build and demo-dist/.
