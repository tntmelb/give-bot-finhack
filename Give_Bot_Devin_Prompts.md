# Build Give Bot with Devin

Oxford FinHack · 29 November 2026 · UK English

Start in a GitHub-connected Devin Agent session. Build one shopper journey first, then complete the catalogue. Use a private Devin App for team review and a separately hosted demo for judges. This guide assumes a new team repository. There is a shortcut below if your team already has the Give Bot source in GitHub.

## Add Cerise+SPTF to an existing Give Bot app

![Cerise+SPTF](https://en.spi-online.org/assets/images/a/cerise-sptf-logo-62736931.svg)

Cerise+SPTF publishes the Universal Standards for Social and Environmental Performance Management for financial service providers. Give Bot draws on the distinction between reaching people and understanding what changes for them. For example, Catch22’s The Hive reports how many young people visited. Its separately dated follow-up on progress towards personal goals answers a different question. Give Bot’s score tells shoppers how much of this evidence they can inspect. Give Bot proposes collaborating with Cerise+SPTF on how projects measure and report outcomes. [Read the Universal Standards](https://cerise-sptf.org/universal-standards/) · [Get the logo and brand guidelines](https://en.spi-online.org/resources/view/cerise-sptf-branding-kit)

### Prompt for the app you already built

Open your existing Give Bot repository in Devin, add the updated JSON brief to the repository root, and paste the prompt below into its Agent session. Attach `Cerise_SPTF_Official_Logo.png` from this handoff or use the linked PNG. [Download the PNG](https://give-bot.nhutritran-97.chatgpt.site/assets/uk/methodology/cerise-sptf.png) · [Open Give Bot’s methodology page](https://give-bot.nhutritran-97.chatgpt.site/#insights/methodology)

```text
Update the current Give Bot app with a visible explanation of Cerise+SPTF’s role. Read methodology_reference in Give_Bot_Devin_Build_Brief.json. Use the original combined Cerise+SPTF logo from the source in that record or the supplied PNG. Store the production image at assets/uk/methodology/cerise-sptf.png in the served app. Keep its proportions and colours on a light background. Give the image a meaningful accessible name in context. Serve it locally so it remains visible if the source site is unavailable.

Place the name and wordmark beside the AI tools on the home page and introduce Cerise+SPTF on the AI impact overview. Use “How Cerise+SPTF informs our approach” for the reference card. Add it by each charity’s evidence score and on its detailed analysis, and reuse it in About, Ask Give Bot and community fundraiser evidence checks. Title #insights/methodology “How Give Bot scores impact evidence”. Make it open directly after refresh and link to the official Universal Standards.

Explain in plain UK English that the Universal Standards guide responsible inclusive finance. Use a project example to show the difference between participation and participant outcomes. Give Bot designed the five checks and calculates its own score for evidence coverage. Its spending tool compares a claim with published figures. An independent reviewer would need original records to verify a payment. Describe collaboration on outcome measurement as proposed. Reserve endorsement, certification or a confirmed partnership for documented agreements.

Test on mobile and desktop, inspect the real logo and check keyboard access. Follow the link from Catch22’s The Hive and Woodland Trust. Confirm the scoring breakdown and the sample purchase still work. Return the updated preview, a direct methodology link and a screenshot of the change.
```

## 1. Set up once

1. If using the event voucher, open the [FinHack credits page](https://trydevin.ai/devin-oxford-finhack-2026). The event deck says to use the email you registered with on Luma, redeem the code for one month of Devin Max under Plans & Billing, and confirm the amount shown is $0 before accepting.
2. In GitHub, create `give-bot-finhack` with a README and a `main` branch. Open **Add file → Upload files** and upload `Give_Bot_Devin_Build_Brief.json` from this handoff to the repository root. Commit it. The JSON contains the UK directory, public source links and product requirements. The brief contains everything needed for the build. You can use the [public Give Bot app](https://give-bot.nhutritran-97.chatgpt.site/) as a visual reference.
3. Open [Devin’s GitHub connection](https://app.devin.ai/settings/connections/github). Choose **Connect**, grant access to the team repository, and finish the GitHub authorisation. If GitHub is already connected, use **Repositories → Manage**, then **Refetch repo list** if needed.
4. Open [Devin](https://app.devin.ai), select **Agent**, then choose `give-bot-finhack` in the repository selector. Paste Prompt 1. If you prefer the **Apps** sidebar, you can start there, but the repository-first path makes the GitHub hand-in easier. If the Apps feature is unavailable in your workspace, continue in Agent and use the external deployment in Step 5.
5. Use **one session and one feature branch**. Send the next prompt when the previous checkpoint works. If something fails, send the repair prompt below with your exact input and the result you saw. For the hackathon, get a working judge URL early and improve it in subsequent commits.

## 2. Get a working demo first

### Prompt 1 — Build the shopper journey

```text
Build Give Bot as a Devin App in the selected give-bot-finhack repository. Read Give_Bot_Devin_Build_Brief.json first. Implement the app and start a working browser preview in this session.

The first user is a UK shopper who wants to support a cause through an everyday purchase and understand the evidence behind its impact. Use UK English, GBP, a forest-green and lime palette, the Give Bot name, and the tagline “Make your money work for what matters to you.” Design for mobile and desktop. Provide Overview, Shop, Causes, Fundraisers, My impact and Ask Give Bot.

If the repository contains only the brief and README, use Vite, React and TypeScript. Make a self-contained judge demo that works without account creation or a paid API key, with sample activity saved in the visitor’s browser. Use stable case-sensitive hash links such as #org/woodlandtrust and #merchant/adidas/1. If existing app code is present, run it first and reuse its implementation.

Implement this journey before expanding the directory. Pick Woodland Trust → Free trees for schools and communities → adidas UK → Trainers → enter a £50.00 sample basket at 4% → show one £2.00 sample allocation to Woodland Trust in the ledger. Store amounts in pence. Reopening the receipt or repeating the same submission must not duplicate it. Allow one refund that reverses exactly £2.00. Keep the real retailer visit distinct from recording a sample order.

Use genuine adidas and Woodland Trust assets with source links. Put the sample label on the order, receipt and ledger. Test the journey, refresh the page, and give me the preview link, branch name and observed receipt amount.
```

**You check:** In a clean browser, the ledger starts empty. After the purchase it shows £2.00 for Woodland Trust and stays at £2.00 after refreshing. Test the refund and then create a fresh sample order if you want a positive balance for the pitch.

### Existing-source shortcut

If your team has the current source in a GitHub repository accessible to Devin, select that repository and append this to Prompt 1. Connect the GitHub repository to give Devin edit access to the existing source.

```text
This repository already contains Give Bot. Use Node 24. Run npm ci, npm run build and npm run dev, then inspect the preview on port 4173. Check the six tools and the £50 purchase before writing code. Retain the existing interface, assets and shared Worker implementation. For a signed-out judge build, create a separate npm run build:demo target that outputs demo-dist. Enable browser-local sample storage explicitly for that build, disable partner checkout there, and exclude the Worker and private hosting configuration from demo-dist. Test this build on a non-localhost URL. Report which requirements already pass and implement only the gaps.
```

## 3. Make the six AI features demonstrable

### Prompt 2 — Impact analysis, international similarity and spending checks

```text
In the same app, add three working tools to every charity profile. Use the six charities and source records in the JSON brief. Start by showing me Woodland Trust and Catch22.

1. Impact evidence score. Display the reported result, period, source, spending scope, and a score out of 100. Expose each component and its weight. Implement an actual local text classifier or similarity model for matching relevant evidence, alongside explicit numerical and source checks. Distinguish participation counts, measured outcomes, and gaps in evidence. Show the source links alongside the figures. Credit Give Bot for its evidence-coverage score. Implement the Cerise+SPTF wordmark, visible references and #insights/methodology page specified in methodology_reference in the JSON brief. Attribute the inclusive-finance standards to Cerise+SPTF and name its proposed role in shaping outcome measurement.

2. Cross-country similarity. Compare named, sourced programmes by purpose, activity, people reached and delivery setting. Show both countries, the percentage and how the overlap produced it. Let me choose another comparator and see the result change. Include Woodland Trust and Ireland’s National Tree Day, and Catch22’s The Hive in Camden and Foundry BC in Canada.

3. Spending check. Let me enter a claim and an optional source URL. Compare its amount, period, scope and topic with the cited financial record. Show which checks match, conflict or lack evidence. A link alone cannot authenticate a receipt or prove a transfer. Use the actual reporting scope in the result.

Test the difference between “Woodland Trust spent £61.3 million on all charitable activities in 2024/25” and “Woodland Trust spent £61.3 million on the free trees scheme alone in 2024/25.” The second must flag the scope problem even though its amount and year match. Also test a different amount. Show me the results and links before continuing.
```

### Prompt 3 — Personalised actions and a purchase clash check

```text
Add action suggestions below every UK charity project, community fundraiser and example template. Match the user’s cause, time available, skills, location and preferred contribution with a local text model. Rank sourced suggestions and explain why each fits. Include useful volunteer, in-kind and local business options. Let me save an idea, mark it complete and reopen it after refresh.

For FoodCycle, suggest asking a local greengrocer about surplus produce and link to FoodCycle’s guidance. On the Oxford student pantry template, use Oxford Food Hub’s public donation guidance and ask what the pantry can store. Show a relevant action with a similar organisation and credit completed work to the organisation actually helped.

Add “Check a purchase” above the shop controls on retailer and department pages. Let me specify a cause, a product description and the wording of a seller’s claim. Clearly separate the shopper’s pasted words from sourced records about a retailer. Cite and date company evidence where available. Say when coverage is insufficient.

Test Woodland Trust with “The shop calls the trainers sustainable with no evidence.” Explain the potential clash and suggest asking for material percentages or certification. Label this as a shopper-entered example. Test a neutral statement about shoe size and check it does not trigger the same warning. Report both outputs and demonstrate a saved action.
```

### Prompt 4 — Weekly and monthly shareable tokens

```text
Build My impact. Generate a token for each week and calendar month that contains user activity, using Europe/London time. Add a period selector, cause filter, human-readable summary, downloadable PNG and native sharing with a copy/download fallback.

Keep monetary categories distinct: sample cashback, sample pledges, personal donations the user reports, and partner allocations only when authenticated records exist. Let a person separately record volunteering hours, trees planted, trees protected, kg CO₂e reduced and kg CO₂e avoided. Include a date, cause, quantity, measured/reported/estimated basis as appropriate, and an optional private source note. Keep estimated quantities identifiable. Count each entry once in each applicable period. A blank environmental field must say “No entry”. Never convert shopping or donations into trees or emissions without an evidenced conversion method.

For a clean demo, record the £2 sample allocation, then enter one volunteer hour and two trees planted as labelled sample user entries for the same week. Export the weekly token and switch to the month. Both should show the same three contributions for this fixture, kg CO₂e should have no entry, and the PNG should omit the private source note. Confirm another visitor starts with an independent empty ledger.
```

## 4. Complete the UK app

### Prompt 5 — Directory, real imagery, groups and fundraising

```text
Use Give_Bot_Devin_Build_Brief.json to complete the UK product. Keep the working shopper journey. Import all 126 retailer IDs and demo rates. Add all 15 department routes, with a distinct sourced photograph per department: eight for Amazon UK and seven for adidas UK. adidas must include Running, Trainers, Football, Gym & Training, Outdoor, Clothing and Bags. Use genuine marks for every retailer and real photography for the 11 featured retailers. Include Boots, Marks & Spencer, Very, eBay UK, Etsy UK, Selfridges and Fenwick. Save appropriately reusable or team-authorised images locally, optimise their size, give informative images alt text, retain credits and source URLs, and visually inspect a contact sheet. Report unresolved assets individually.

Add FoodCycle, BookTrust, Woodland Trust, Shelter, YoungMinds and Catch22 with their actual UK project and official logo. Include the five real group listings and three official charity appeals from the brief, linked to their organisers. Give the Oxford student pantry (£350) and pollinator patch (£240) templates credited illustrative photographs. Users can create a group or a sample fundraiser, add their own logo, set a goal, record a sample pledge and add progress or spending with a source. Show how spending entries reconcile to the reported total. Label the judge demo’s locally saved projects and sample pledges clearly.

Test search, category filters, the seven adidas deep links, all six charity profiles, photo rendering, both template routes, the ledger and logo replacement. Report exactly how many retailer marks, shop photographs, department photographs and template photographs load. Give me one screenshot of the shop and one of a fundraiser.
```

**Checkpoint:** Look for **126 / 11 / 15 / 2** respectively. If the submission deadline is close, deploy the tested demo journey first. Keep any unfinished catalogue count explicit in the pitch.

## 5. Publish a judge-accessible URL

### Prompt 6 — Test, open the pull request and prepare deployment

```text
Prepare this repo for the Oxford FinHack hand-in. From a clean checkout use the lockfile, build, and run the acceptance tests. Exercise the complete Woodland Trust purchase, vague-claim warning, two spending claims, UK/Ireland comparison, local-business idea and exported impact token at mobile and desktop widths. Open #insights/methodology directly, reload and follow its official standards link. Confirm that the logo loads locally at both widths and that each charity’s score links to the methodology. Confirm nested links survive reload, images return successfully and no secret or personal activity is included in the build. Check repeat orders, refunds, missing evidence and empty environmental data.

Open a pull request to main. Include the exact build command, output folder, results, known limitations and a 90-second demo script. For a new Vite repo use npm run build and dist. For the existing Worker source use the browser-local build:demo target and demo-dist. Give me the GitHub repo URL and PR URL. Publish or update the private Devin App for team review where available. Identify any host account step I must complete.
```

1. In GitHub, review the PR and merge the tested build to `main`.
2. In [Netlify](https://app.netlify.com), choose **Add new project → Import a Git repository → GitHub**. Select `give-bot-finhack` and branch `main`. For the new Vite build enter `npm run build` and `dist`. For the existing-source shortcut enter `npm run build:demo` and `demo-dist`. Choose **Publish**.
3. Set access for **the judge demo** to public if your team’s host defaults to private. Use an incognito window and the production URL to open the app, navigate directly to adidas Trainers, and refresh. Confirm the GitHub repository can be accessed by the judges as well. A private repository can work if the organisers have the necessary access.
4. Native Devin Apps require a Devin sign-in. A browser preview can also require sign-in. Give BuilderBase the external production URL you just tested. The [public Give Bot reference](https://give-bot.nhutritran-97.chatgpt.site/) is available for comparison.

### If a specific step fails

```text
Reproduce this issue on the current branch. Route: [paste the page or URL]. Input: [paste what I entered]. Expected: [one sentence]. Observed: [exact message, number or screenshot]. Fix the underlying issue, add a regression check, rerun the original shopper journey and update this PR. Report the before-and-after result and the preview link.
```

### For full shared fundraising after the judge demo

```text
The judge edition currently stores sample activity on each device. Add a separate hosted multiuser edition. Use trusted sign-in and per-user authorisation, durable database records for pledges, receipts, refunds and spending entries, and object storage for organiser uploads. Preserve the device-only judge demo as a separate build. Test with two users: both can see a shared fundraiser, only the organiser can edit its logo and spending, and each user sees only their own financial history. Implement authenticated, idempotent partner events only for actually configured integrations. Leave checkout clearly labelled as a sample until a real retailer feed is connected. Return staging URLs and the results from both accounts.
```

## 6. Hand in the project by 16:00 UK time

The event deck asks **one team member** to submit four items on [BuilderBase](https://builderbase.com/track-dashboard/oxford-finhack/hand-in) by **16:00 on 29 November 2026**: production demo URL, GitHub repository URL, pitch deck, and a two-to-three-sentence summary. Accept the event invitation using the Gmail address registered on Luma and check the team list. Aim to have a working URL by 15:30 so someone else can test access. The deck allows five minutes to pitch and three for questions.

### Prompt 7 — Prepare the pitch from the tested build

```text
Prepare a four-slide pitch outline and speaker notes for a five-minute presentation, with a live demo of no more than 90 seconds. Slide 1: UK problem, target shopper and one precisely sourced fact from CAF UK Giving 2026. Slide 2: how Give Bot links retailer-funded giving, AI evidence checks and practical action. Name Cerise+SPTF as the publisher of the Universal Standards. Describe the proposed collaboration on outcome measurement and identify Give Bot as the creator of the evidence score. Slide 3: walk through the tested £50 basket, £2 sample allocation, vague sustainability claim and evidence-labelled token. Pick a spending check or cross-country comparison for the live demonstration and keep the other for Q&A. Slide 4: who might pay, proposed affiliate revenue or a future institutional licence, a concrete pilot and the metric that would validate it. Give me a two-to-three-sentence submission summary and a backup demo script. Use team names only if I provide them. Describe partnerships and revenue as proposed unless backed by evidence.
```

**Suggested opening evidence.** CAF’s UK Giving 2026 report says one in five people say they cannot afford to give to charity. This gives the judges a concrete reason to care about a shopper who wants to contribute through an existing purchase or with their time. [CAF UK Giving 2026](https://www.cafonline.org/insights/research/uk-giving-report)

**Suggested submission summary.** Give Bot helps UK shoppers support a cause through everyday purchases and judge the evidence behind its work. Our Oxford FinHack team built a prototype that checks purchase claims, shows how sample cashback is allocated, and creates a shareable record of money, volunteering and environmental contributions.

**Sources for the workflow**

- [Devin Apps, privacy and editing](https://docs.devin.ai/product-guides/devin-apps)
- [Connect GitHub](https://docs.devin.ai/integrations/gh) and [start a Devin Agent session](https://docs.devin.ai/get-started/first-run)
- [Devin browser previews](https://docs.devin.ai/work-with-devin/browser-previews)
- [Netlify deployment from GitHub](https://docs.netlify.com/start/quickstarts/deploy-from-repository/) and [Vite static deployments](https://vite.dev/guide/static-deploy.html)
- Oxford FinHack Event Deck, supplied with the request, especially the agenda, credits, submission and judging pages.
