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
