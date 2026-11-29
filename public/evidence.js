(() => {
  "use strict";
  const reports = {
    foodcycle: {
      pounds: 84831,
      output: ["177,062", "community meals served in 2025", "https://erqmmfyzvm2.exactdn.com/wp-content/uploads/2026/03/18171401/FoodCycle_Impact_Report_2025_FINAL.pdf"],
      outcome: ["73% of guests surveyed said they felt less lonely. This is feedback from people who attended.", "https://foodcycle.org.uk/who-we-are/foodcycles-impact/"],
      finance: ["£84,831", "spent in 2025 from a National Lottery grant for specific community meal projects.", "https://register-of-charities.charitycommission.gov.uk/en/constituency-search?_uk_gov_ccew_onereg_charitydetails_web_portlet_CharityDetailsPortlet_objectiveId=A18697697&_uk_gov_ccew_onereg_charitydetails_web_portlet_CharityDetailsPortlet_priv_r_p_mvcRenderCommandName=%2Ffull-print&_uk_gov_ccew_onereg_charitydetails_web_portlet_CharityDetailsPortlet_priv_r_p_organisationNumber=4049333&p_p_cacheability=cacheLevelPage&p_p_id=uk_gov_ccew_onereg_charitydetails_web_portlet_CharityDetailsPortlet&p_p_lifecycle=2&p_p_mode=view&p_p_resource_id=%2Faccounts-resource&p_p_state=maximized"],
      scope: "Specific project grant", grant: true, gap: "A receipt and allocation record would be needed to trace an individual gift to a particular meal.",
      traits: [["food access","food waste"],["shared meals","food rescue"],["community members"],["local venues","volunteers"]]
    },
    booktrust: {
      pounds: 12530000,
      output: ["568,000", "babies reached by Bookstart Baby in 2025/26", "https://www.booktrust.org.uk/resources/find-resources/bookstart-impact-report/"],
      outcome: ["In the 2024/25 survey of 623 families, 78% agreed that the pack prompted them to share stories more often.", "https://www.booktrust.org.uk/how-we-help/programmes/bookstart-baby/"],
      finance: ["£12.53m", "total expenditure across BookTrust in 2024/25. Its accounts break expenditure down by strategic objective.", "https://register-of-charities.charitycommission.gov.uk/en/charity-search/-/charity-details/313343/accounts-and-annual-returns"],
      scope: "Whole charity", gap: "Bookstart Baby expenditure and the number of packs attributable to one contribution would require separate records.",
      traits: [["early literacy"],["book gifting","reading guidance"],["babies","parents"],["health services","libraries"]]
    },
    woodlandtrust: {
      pounds: 61300000,
      output: ["1,046,790", "free trees distributed to schools and community groups in 2024/25", "https://www.woodlandtrust.org.uk/media/bvdedeju/woodland-trust-report-and-accounts-2024-2025.pdf"],
      finance: ["£61.3m", "spent on all charitable activities in 2024/25, including work well beyond the free tree scheme.", "https://www.woodlandtrust.org.uk/media/bvdedeju/woodland-trust-report-and-accounts-2024-2025.pdf"],
      scope: "Whole charity", gap: "A delivery count answers how many saplings were distributed. Survival rates, site conditions and monitoring periods would be needed to estimate carbon stored.",
      traits: [["woodland","biodiversity"],["sapling distribution","tree planting"],["schools","community groups"],["school grounds","community spaces"]]
    },
    shelter: {
      pounds: 6276000,
      output: ["16,721", "households supported by the emergency helpline in England in 2024/25", "https://assets.ctfassets.net/6sqqfrl11sfj/r1JtyOWaucM7aag7zxQeB/5d4fd85719801d933f781927632fe29f/Shelter_Annual_Report_2425.pdf"],
      finance: ["£6.276m", "spent on telephone and online advice services in 2024/25. The category includes services beyond the England emergency line.", "https://assets.ctfassets.net/6sqqfrl11sfj/r1JtyOWaucM7aag7zxQeB/5d4fd85719801d933f781927632fe29f/Shelter_Annual_Report_2425.pdf"],
      scope: "Service category", gap: "The helpline count records advice given. Housing stability after the call would need a separate follow-up measure.",
      traits: [["housing security"],["advice","homelessness prevention"],["tenants","people without housing"],["telephone"]]
    },
    youngminds: {
      pounds: 1700000,
      output: ["11,913", "parents and carers supported through the helpline in 2024/25, as reported by YoungMinds", "https://www.youngminds.org.uk/media/brbbrwqe/annual-reports-and-accounts-2024-25.pdf"],
      outcome: ["In monthly surveys, 85% of respondents said they felt more confident supporting their child after helpline contact.", "https://www.youngminds.org.uk/media/brbbrwqe/annual-reports-and-accounts-2024-25.pdf"],
      finance: ["£1.7m", "allocated to parents’ services in 2024/25. This covers a wider set of activities than helpline calls.", "https://www.youngminds.org.uk/media/brbbrwqe/annual-reports-and-accounts-2024-25.pdf"],
      scope: "Service category", gap: "Carer feedback gives one perspective. Sustained benefits for young people need separate follow-up.",
      traits: [["youth mental health"],["advice","signposting"],["parents","carers"],["telephone","online contact"]]
    },
    catch22: {
      pounds: 15179000,
      output: ["1,173", "individual young people who made 5,921 visits to The Hive in 2024/25, according to Camden Council", "https://www.camden.gov.uk/documents/d/guest/camden-children-and-young-people-health-needs-assessment-24-25"],
      outcome: ["In 2023/24, Catch22 recorded progress towards personal goals for 67% of the young people receiving one-to-one support at The Hive.", "https://www.catch-22.org.uk/resources/young-people-and-families-annual-report-2023-2024/"],
      finance: ["£15.179m", "spent across Catch22’s young people, families and communities services in the year to 31 August 2025. Its accounts list this service category on page 43.", "https://find-and-update.company-information.service.gov.uk/company/06577534/filing-history/MzUyNDk0OTE5MWFkaXF6a2N4/document"],
      scope: "Service category", gap: "The published spending covers several programmes. A budget for The Hive and follow-up with its participants would help explain the cost and lasting effect of mentoring.",
      traits: [["youth mental health","youth employment"],["one-to-one support","employment guidance","group workshops"],["young people"],["youth centres"]]
    }
  };
  const peers = [
    {id:"ozharvest", name:"Refettorio OzHarvest Sydney", country:"Australia", text:"OzHarvest chefs cook vegetarian lunches from rescued food and volunteers welcome guests in a Sydney restaurant.", url:"https://www.ozharvest.org/refettorio-ozharvest-sydney/", traits:[["food access","food waste"],["shared meals","food rescue"],["community members"],["local venues","volunteers","professional chefs"]]},
    {id:"reachoutandread", name:"Reach Out and Read", country:"United States", text:"Clinicians give books and demonstrate shared reading at regular health visits from birth to age five.", url:"https://reachoutandread.org/books/", traits:[["early literacy"],["book gifting","reading guidance"],["babies","parents","preschool children"],["health services"]]},
    {id:"treeday", name:"National Tree Day", country:"Ireland", text:"The Tree Council of Ireland offers native saplings to primary schools as part of its annual tree education programme.", url:"https://www.treecouncil.ie/national-tree-day", traits:[["woodland","biodiversity"],["sapling distribution","tree planting"],["schools"],["school grounds"]]},
    {id:"threshold", name:"Threshold tenancy advice", country:"Ireland", text:"Threshold offers free, confidential advice to renters at risk of losing their homes through its national helpline.", url:"https://threshold.ie/-get-help/", traits:[["housing security"],["advice","homelessness prevention"],["tenants"],["telephone","online contact"]]},
    {id:"reachout", name:"ReachOut one-on-one support", country:"Australia", text:"Professional family coaches offer parents and carers of teenagers individual support to plan their next steps.", url:"https://www.medicarementalhealth.gov.au/service/parents-one-on-one-support-15607", traits:[["youth mental health"],["advice","coaching"],["parents","carers"],["telephone","online contact"]]},
    {id:"foundrybc", name:"Foundry BC", country:"Canada", text:"Young people aged 12–24 in British Columbia can drop in at a Foundry centre for wellbeing support. Its work and education programme also offers individual employment guidance to eligible young people.", url:"https://foundrybc.ca/about-foundry-services/", traits:[["youth mental health","youth employment"],["one-to-one support","employment guidance"],["young people","families"],["youth centres","online contact"]]}
  ];
  const facets = [["Purpose",35],["Activity",25],["People reached",20],["Delivery setting",10]];
  const standardsURL = "https://cerise-sptf.org/universal-standards/";
  const money = pence => new Intl.NumberFormat("en-GB", {style:"currency",currency:"GBP"}).format(pence / 100);
  const topicOf = text => window.GiveAI?.classify?.(text)?.[0]?.id;
  const bestPeers = new Map();
  const standardsLogo = '<img class="ev-standards-logo" src="assets/uk/methodology/cerise-sptf.png" alt="Cerise+SPTF" width="2609" height="543">';
  function methodologyCard() {
    return `<aside class="ev-method-card" aria-label="Impact methodology">
      <div class="ev-method-mark">${standardsLogo}</div><div>
      <strong class="ev-method-title">How Cerise+SPTF informs our approach</strong>
      <p>Give Bot refers to Cerise+SPTF’s Universal Standards when asking what changed for the people a project serves. Give Bot calculates its own evidence scores.</p>
      <a class="ev-source" href="#insights/methodology">Scoring method and proposed Cerise+SPTF collaboration</a></div></aside>`;
  }
  function methodologyPage(ctx) {
    return `<div class="wrap page ev-page ev-method-page">
      <a href="#insights" class="back">${ctx.icon("back")}All AI impact analyses</a>
      <div class="page-title"><h1>How Give Bot scores impact evidence</h1><p>Find out how Give Bot uses Cerise+SPTF’s published work and how to interpret a project’s score.</p></div>
      <section class="ev-method-intro"><div class="ev-method-mark">${standardsLogo}</div><div>
        <h2>Cerise+SPTF’s Universal Standards</h2>
        <p>Cerise+SPTF publishes the <em>Universal Standards for Social and Environmental Performance Management</em> for financial service providers working in inclusive finance. The standards cover areas including client protection and environmental performance.</p>
        ${ext(standardsURL,"Read the Universal Standards on the Cerise+SPTF website")}</div></section>
      <div class="ev-method-body">
        <section><h2>What does this mean for a charity project?</h2>
        <p>Give Bot draws on the idea of measuring what changes for the people a service reaches. For Catch22’s youth service The Hive, a count of visits shows how often young people used the centre. Progress towards goals set by those young people tells us something different about their experience.</p>
        <a class="ev-source" href="#insights/catch22">See the evidence for The Hive</a></section>
        <section><h2>Who calculates the score?</h2>
        <p>Give Bot designed the 100-point charity evidence score. It awards up to 15 points for a clearly described activity, 25 for measured delivery, 25 for reported outcomes and 25 for spending records. An AI check can add 10 points when the subject of the evidence matches the cause.</p>
        <p>A high score means the published records answer more of these questions. Establishing how much change a project caused requires a separate evaluation.</p></section>
        <section><h2>Who checks the spending?</h2>
        <p>Give Bot compares a claim with a published amount, date, subject and source link. Confirming that a particular payment reached its intended recipient requires a person to examine the original records.</p></section>
        <section><h2>Proposed collaboration</h2>
        <p>Give Bot would like to work with Cerise+SPTF on choosing outcome measures and explaining the strength of the evidence. This is a proposal from Give Bot. Give Bot is responsible for the scores and spending checks shown here.</p></section>
      </div></div>`;
  }
  const escape = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
  const ext = (url,label) => '<a class="ev-source" target="_blank" rel="noopener noreferrer" href="'+escape(url)+'">'+escape(label)+'</a>';
  const title = org => org.project[1];
  const logo = org => '<img class="ev-logo" alt="'+escape(org.name)+'" src="assets/uk/causes/'+org.id+'-logo.webp">';
  const metric = (label, val, desc) => '<div class="ev-metric"><small>'+escape(label)+'</small><strong>'+escape(val)+'</strong><p>'+escape(desc)+'</p></div>';
  function evidenceCriteria(org) {
    const r=reports[org.id];
    const ranks=window.GiveAI?.classify?.(org.blurb[1]+" "+r.output[1]) || [];
    return [
      {name:"Named intervention",point:15,max:15,detail:"The charity describes the activity and who can take part."},
      {name:"Measured delivery",point:25,max:25,detail:"A dated count covers this project or service."},
      {name:"Participant outcome",point:r.outcome?25:0,max:25,detail:r.outcome?"The sources report a change for participants.":"The sources here report activity. A participant or environmental follow-up measure is still needed."},
      {name:"Spending detail",point:r.grant?25:r.scope==="Service category"?15:5,max:25,detail:r.scope+". Whole-charity figures earn 5, a related service category 15, and a named project grant 25."},
      {name:"AI topic check",point:ranks[0]?.id===org.id?10:0,max:10,detail:ranks[0]?.id===org.id?"The local topic model assigned the published activity summary to this cause.":"The topic model did not establish a confident match for this source summary."}
    ];
  }
  const sum = rows => rows.reduce((n,r)=>n+r.point,0);
  function matchDetails(left,right) {
    return facets.map(([name,weight],i) => {
      const shared=left[i].filter(tag=>right[i].includes(tag));
      const union=new Set([...left[i],...right[i]]);
      return {name, weight, shared, value:weight * shared.length / union.size};
    });
  }
  function matchingPeers(id) {
    if (bestPeers.has(id)) return bestPeers.get(id);
    const ranked = peers.map(peer => {
      const details = matchDetails(reports[id].traits, peer.traits);
      const topic = topicOf(peer.text);
      const shared = topic === id ? ["Overseas description matches this cause’s topic"] : [];
      details.push({name:"AI topic match", weight:10, shared, value:shared.length ? 10 : 0});
      return {peer, details, score:Math.round(details.reduce((n,f) => n + f.value, 0))};
    }).sort((a,b) => b.score - a.score);
    bestPeers.set(id, ranked);
    return ranked;
  }
  function projectMetrics(id) {
    const org = window.WE_ORGS?.find(o => o.id === id);
    if (!org || !reports[id]) return null;
    const best = matchingPeers(id)[0];
    return {score:sum(evidenceCriteria(org)), peerName:best.peer.name, peerCountry:best.peer.country, similarity:best.score, scope:reports[id].scope};
  }
  function keyMeasures(id) {
    const r = reports[id], m = projectMetrics(id);
    return `<dl class="ev-measures"><div><dt>Impact evidence score</dt><dd>${m.score}<small>/100</small></dd><dd class="ev-context">Coverage of published evidence</dd></div>
      <div><dt>International similarity</dt><dd>${m.similarity}<small>%</small></dd><dd class="ev-context">${escape(m.peerName)} · ${escape(m.peerCountry)}</dd></div>
      <div><dt>Reported spending</dt><dd>${escape(r.finance[0])}</dd><dd class="ev-context">${escape(r.scope)}</dd></div></dl>`;
  }
  function projectPanel(ctx,id) {
    const org=ctx.orgs.find(o=>o.id===id);
    if(!org||!reports[id])return "";
    const r=reports[id];
    return `<section class="panel ev-teaser"><h2>AI impact analysis</h2>${keyMeasures(id)}
      <p><b>${escape(r.output[0])}</b> ${escape(r.output[1])}.</p>
      <div class="ev-panel-actions"><a class="textbtn" href="#insights/${id}">Explore scores and check spending</a>${ext(r.output[2],"Read the delivery figures")}</div>${methodologyCard()}</section>`;
  }
  function reviewPanel(ctx,id) {
    const inputId=reports[id]?id:"foodcycle";
    return `<section class="panel ev-review" id="ev-verify" tabindex="-1"><h2>AI spending check</h2><p>Check a claim against the charity’s financial record. Give Bot compares the topic, amount, year and source link on your device.</p>
      <form data-ev-review><label>Project<select name="cause">${ctx.orgs.filter(o=>reports[o.id]).map(o=>'<option value="'+o.id+'"'+(o.id===inputId?' selected':'')+'>'+escape(o.name+' · '+title(o))+'</option>').join("")}</select></label>
      <label>Claim to check<textarea name="claim" required minlength="8" maxlength="1600" rows="3" placeholder="What was spent, on which activity, and when?"></textarea></label>
      <label>Evidence link <span class="ev-opt">(optional)</span><input name="source" type="url" maxlength="2000" placeholder="https://"></label>
      <div class="action-row"><button type="submit" class="primary">Check claim</button><button class="textbtn" type="button" data-ev-example>Try a published figure</button></div></form>
      <div class="ev-result" role="status" aria-live="polite"></div></section>`;
  }
  function overview(ctx) {
    return `<div class="wrap page ev-page"><div class="page-title"><h1>AI impact analysis</h1><p>See what charities report, compare their work across countries and check the evidence behind spending claims.</p></div>
      ${methodologyCard()}<div class="ev-grid">${ctx.orgs.filter(o=>reports[o.id]).map(o=>{
        const r=reports[o.id];
        return `<a class="ev-card" href="#insights/${o.id}"><div class="ev-card-top">${logo(o)}<span>Impact evidence <b>${sum(evidenceCriteria(o))}/100</b></span></div><h2>${escape(title(o))}</h2><strong class="ev-figure">${escape(r.output[0])}</strong><p>${escape(r.output[1])}.</p><span class="ev-card-match">${matchingPeers(o.id)[0].score}% project similarity · ${escape(matchingPeers(o.id)[0].peer.country)}</span><span class="ev-card-link">View analysis</span></a>`;
      }).join("")}</div>${reviewPanel(ctx)}</div>`;
  }
  function peerComparison(org,chosen) {
    const candidates=matchingPeers(org.id);
    const entry=candidates.find(x=>x.peer.id===chosen)||candidates[0];
    const p=entry.peer;
    return `<div class="ev-peer"><label>Compare with an overseas project<select data-ev-peer data-org="${org.id}">${candidates.map(x=>'<option value="'+x.peer.id+'"'+(x.peer===p?' selected':'')+'>'+escape(x.peer.name+' · '+x.peer.country)+'</option>').join("")}</select></label>
      <div class="ev-peer-head"><div><span class="ev-caption">${escape(p.country)}</span><h3>${escape(p.name)}</h3></div><span class="ev-chip">${entry.score}% similarity</span></div>
      <p>${escape(p.text)}</p>${ext(p.url,"Overseas programme source")}
      <details><summary>How the comparison works</summary><p>Four dimensions score the overlap between the programmes’ documented characteristics. Each earns its weight multiplied by the number of shared tags divided by all distinct tags. A match from the AI topic model can add 10 points. The percentage describes similarities in programme design and delivery.</p>
      <dl class="ev-facets">${entry.details.map(f=>'<div><dt>'+f.name+' · '+f.weight+'%</dt><dd>'+Math.round(f.value*10)/10+' points · '+escape(f.shared.length?f.shared.join(', '):'No match')+'</dd></div>').join("")}</dl></details></div>`;
  }
  function detail(ctx,org) {
    const r=reports[org.id], rows=evidenceCriteria(org);
    return `<div class="wrap page ev-page"><a href="#insights" class="back">${ctx.icon("back")}All AI impact analyses</a>
      <div class="page-title"><div class="ev-byline">${logo(org)}<span>${escape(org.name)} · ${escape(org.area[1])}</span></div>
      <h1>${escape(title(org))}</h1><p>${escape(org.blurb[1])}</p></div>${keyMeasures(org.id)}${methodologyCard()}
      <div class="ev-columns"><div class="ev-stack"><section class="panel"><h2>Reach and outcomes</h2>
      ${metric("Reported output",r.output[0],r.output[1]+".")}${ext(r.output[2],"Read the published figures")}
      ${r.outcome?'<h3>Participant outcomes</h3><p>'+escape(r.outcome[0])+'</p>'+ext(r.outcome[1],"Read the outcome evidence"):''}
      <h3>Confidence in the evidence</h3><p>${r.outcome ? "Published records describe both activity and participant outcomes. Follow-up and comparison data would help establish how much change the project caused." : "The published figures establish the scale of delivery. Longer-term outcomes still need follow-up."}</p><p>${escape(r.gap)}</p></section>
      <section class="panel"><h2>Where the money went</h2>${metric(r.scope, r.finance[0],r.finance[1])}${ext(r.finance[2],"Read the financial disclosure")}<p class="ev-fine">These published accounts describe the charity’s work. Give Bot sample orders add no money to these figures.</p></section>
      <section class="panel" id="ev-compare" tabindex="-1"><h2>International project similarity</h2>${peerComparison(org)}</section></div>
      <aside class="ev-stack"><section class="panel ev-score"><span class="ev-caption">AI-assisted analysis</span><h2>Impact evidence score</h2>
      <strong class="ev-score-number">${sum(rows)}<small>/100</small></strong><p>How much the sources here document about this project. A higher number means more evidence is visible.</p>
      <details><summary>See the five checks</summary><ol>${rows.map(row=>'<li><b>'+row.name+' · '+row.point+'/'+row.max+'</b><span>'+escape(row.detail)+'</span></li>').join("")}</ol>
      <p class="ev-fine">Give Bot designed this rubric. It measures evidence coverage. Causal impact and independent audit require further review.</p></details>
      ${ext(org.url,"Open the UK programme source")}</section>${reviewPanel(ctx,org.id)}</aside></div>
      <div class="action-row"><a class="secondary" href="#org/${org.id}">Visit project</a></div></div>`;
  }
  function render(ctx,id) {
    if (id === "methodology") return methodologyPage(ctx);
    const org=ctx.orgs.find(o=>o.id===id);
    return org&&reports[id]?detail(ctx,org):overview(ctx);
  }
  function normalURL(raw) {
    if (!raw) return null;
    try {
      const u=new URL(raw);
      if(u.protocol!=="https:"||u.username||u.password)return null;
      u.hash=""; u.hostname=u.hostname.toLowerCase();
      u.pathname=u.pathname.replace(/\/+$/,"")||"/";
      u.searchParams.sort();
      return u;
    } catch {return null;}
  }
  function amountsInPounds(claim) {
    const found=[];
    const parse=(value,scale,index)=>{
      const mult={k:1e3,thousand:1e3,m:1e6,million:1e6,bn:1e9,billion:1e9};
      const pounds=Math.round(Number(value.replaceAll(",",""))*(mult[(scale||"").toLowerCase()]||1)*100)/100;
      if(Number.isFinite(pounds))found.push({pounds,index});
    };
    const prefix=/(?:£|GBP)\s*(\d[\d,]*(?:\.\d+)?)\s*(thousand|million|billion|bn|k|m)?\b/gi;
    const suffix=/\b(\d[\d,]*(?:\.\d+)?)\s*(thousand|million|billion|bn|k|m)?\s*(?:pounds|GBP)\b/gi;
    for(const match of claim.matchAll(prefix))parse(match[1],match[2],match.index);
    for(const match of claim.matchAll(suffix))parse(match[1],match[2],match.index);
    return found;
  }
  function reportingPeriods(text) {
    const result = [];
    for (const match of String(text).matchAll(/\b((?:19|20)\d{2})(?:\s*[/–-]\s*((?:19|20)\d{2}|\d{2}))?\b/g)) {
      const start = Number(match[1]);
      const end = match[2] ? Number(match[2].length === 2 ? String(start).slice(0,2) + match[2] : match[2]) : start;
      result.push([start,end,match.index]);
    }
    return result;
  }
  // A claim can list several figures; each amount belongs to the year written closest to it.
  function periodNearest(periods,index) {
    return periods.reduce((best,period)=>!best||Math.abs(period[2]-index)<Math.abs(best[2]-index)?period:best,null);
  }
  // "not just on X" or "not only on X" describes wider spending, so negated wording does not count.
  const exclusiveWording = claim => /(?<!\bnot\s)(?<!n['’]t\s)\b(?:alone|solely|exclusively|only on|just on|entirely on)\b/i.test(claim);
  function namesProjectScope(claim,projectTitle) {
    const text=claim.toLocaleLowerCase("en-GB");
    if(text.includes(projectTitle.toLocaleLowerCase("en-GB")))return true;
    if(exclusiveWording(text))return true;
    const skip=new Set(["for","and","the","with","from","of","to","in","on","a","an"]);
    const stem=word=>word.replace(/(?:ies|es|s)$/,"");
    const words=projectTitle.toLocaleLowerCase("en-GB").split(/[^\p{L}\p{N}]+/u).filter(word=>word.length>2&&!skip.has(word)).map(stem);
    const claimWords=new Set(text.split(/[^\p{L}\p{N}]+/u).map(stem));
    const hits=words.filter(word=>claimWords.has(word)).length;
    return words.length>0&&hits>=Math.min(2,words.length);
  }
  function reviewClaim(org,claim,url) {
    const r=reports[org.id];
    const ranked=window.GiveAI?.classify?.(claim)||[];
    const topic=window.WE_ORGS.find(o=>o.id===ranked[0]?.id);
    const cited=normalURL(url);
    const sources=[org.url,r.output[2],r.finance[2],r.outcome?.[1]].filter(Boolean).map(normalURL).filter(Boolean);
    let sourceMessage="No evidence link entered. Add the report page or grant record supporting the statement.";
    if(url&&!cited)sourceMessage="Enter a valid HTTPS source link without sign-in details.";
    if(cited) {
      if(sources.some(s=>s.href===cited.href))sourceMessage="Exact match to a reviewed source for this project. Open it and check whether the wording and scope support this claim.";
      else if(sources.some(s=>s.hostname===cited.hostname))sourceMessage="The website appears in this project’s source list. This specific page has not been reviewed.";
      else sourceMessage="This link is outside the project’s reviewed source list. Give Bot has not read or authenticated it.";
    }
    const amountEntries=amountsInPounds(claim);
    const amounts=[...new Set(amountEntries.map(entry=>entry.pounds))];
    const hasAmount=amounts.length>0;
    const claimPeriods = reportingPeriods(claim), reportPeriods = reportingPeriods(r.finance[1]);
    const hasPeriod = claimPeriods.length > 0;
    const inReport = period => Boolean(period) && reportPeriods.some(([c,d]) => period[0]===c && period[1]===d);
    const matchedEntries = amountEntries.filter(entry => entry.pounds===r.pounds);
    // The published amount must sit beside the published period, not beside another figure's year.
    const samePeriod = matchedEntries.length
      ? matchedEntries.some(entry => inReport(periodNearest(claimPeriods,entry.index)))
      : claimPeriods.some(inReport);
    const financialSource = Boolean(cited && cited.href===normalURL(r.finance[2])?.href);
    const matchedAmount = amounts.includes(r.pounds);
    const namesProject = namesProjectScope(claim,title(org));
    const broaderScope = /\b(?:across|wider|broader|all charitable|whole charity|whole organisation|includes other|including other|several programmes|multiple programmes)\b/i.test(claim);
    const exclusive = exclusiveWording(claim);
    const scopeQuestion = matchedAmount && !r.grant && namesProject && (exclusive || !broaderScope);
    // Names are matched as whole words starting with a capital, in any other casing, so "people without shelter" is not read as Shelter.
    const namesOrg = name => [...claim.matchAll(new RegExp("(?<![\\p{L}\\p{N}])"+name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![\\p{L}\\p{N}])","giu"))].some(match=>/^\p{Lu}/u.test(match[0]));
    const otherOrg = !claim.toLocaleLowerCase("en-GB").includes(org.name.toLocaleLowerCase("en-GB")) && window.WE_ORGS.find(o => o.id!==org.id && namesOrg(o.name));
    const headline = otherOrg ? "The claim names a different organisation"
      : scopeQuestion ? "Check whether the amount belongs to this project"
      : hasAmount && !matchedAmount ? "Amount differs from the selected record"
      : hasPeriod && !samePeriod ? "Check the reporting period"
      : matchedAmount && samePeriod && financialSource ? "Amount, period and financial source match"
      : "More evidence needed to trace this claim";
    const messages=[
      ["Topic model",topic?("The local model associated the text most closely with "+topic.name+(topic.id===org.id?".":". The selected project covers a different topic.")):"The model could not identify a supported topic with enough confidence."],
      ["Source link",sourceMessage],
      ["Spending details",hasAmount&&hasPeriod?"A GBP amount and a year are present. Check both against the accounts line and the stated funding scope.":("Add "+(!hasAmount&&!hasPeriod?"a GBP amount and a reporting year":!hasAmount?"a GBP amount":"a reporting year")+" to make the claim easier to trace.")]
    ];
    if (otherOrg) messages.push(["Organisation", "The claim names "+otherOrg.name+". The financial reference belongs to "+org.name+". Select the matching project or correct the claim."]);
    messages.push(["Spending scope", scopeQuestion
      ? "The claim names this specific project. The reference covers a broader "+r.scope.toLowerCase()+" total. A project breakdown is needed to support that allocation."
      : "The financial source covers "+r.scope.toLowerCase()+" spending. Check which activities and people it includes."]);
    if (hasPeriod) {
      const periodLabels=reportPeriods.map(([a,b]) => a===b ? String(a) : a+"/"+String(b).slice(-2));
      messages.push(["Reporting period", samePeriod ? "The claim names the reporting period in the financial reference." : "The period entered differs from the financial reference ("+periodLabels.join(", ")+"). Check the year or supply the relevant accounts."]);
    }
    if(hasAmount) {
      const matches=amounts.includes(r.pounds);
      const note=matches
        ? "One amount matches the published figure of "+r.finance[0]+". Its scope is "+r.scope.toLowerCase()+". Check that the claim describes the same expenditure and reporting period."
        : "The amount you entered differs from the selected reference of "+r.finance[0]+". A different amount may relate to another period, cost or grant. It needs its own supporting record.";
      messages.push(["Amount comparison",note]);
    }
    return `<h3>${escape(headline)}</h3><ul>${messages.map(([label,description])=>'<li><b>'+escape(label)+'</b><span>'+escape(description)+'</span></li>').join("")}</ul>
      <div class="ev-reference"><b>Financial reference for ${escape(org.name)}</b><p>${escape(r.finance[0]+' '+r.finance[1])}</p>${ext(r.finance[2],"Compare with the accounts")}</div>
      <p class="ev-fine">This local review checks topic, source identity and basic details. Confirm spending with an authorised receipt, ledger entry or grant statement.</p>`;
  }
  function communityReview(ctx,project,entry) {
    if(!project || entry?.kind!=="spending")return "";
    const amount=Number.isSafeInteger(entry.amountPence) && entry.amountPence>0;
    const date=new Date(entry.created);
    const dateUsable=Boolean(entry.created) && Number.isFinite(date.getTime());
    const source=normalURL(entry.source);
    const ranked=window.GiveAI?.classify?.(entry.note || "")||[];
    const projectRanked=window.GiveAI?.classify?.((project.title||"")+" "+(project.description||""))||[];
    const matchedName=ctx?.orgs?.find(o=>o.id===ranked[0]?.id)?.name;
    let textTopic="The model could not confidently compare the topics of the campaign and note.";
    if(matchedName && projectRanked.length) {
      textTopic=projectRanked[0].id===ranked[0].id
        ? "The note and campaign both match the "+matchedName+" topic in the local model."
        : "The note and campaign match different topics in the local model. An organiser can explain how the purchase relates to the campaign.";
    }
    const rows=[
      ["Amount", amount ? "The entry records "+new Intl.NumberFormat("en-GB",{style:"currency",currency:"GBP"}).format(entry.amountPence/100)+"." : "A positive, itemised amount is missing."],
      ["Record date", dateUsable ? "Entry created on "+new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"Europe/London"}).format(date)+". A receipt may have a different purchase date." : "The entry has no usable creation date."],
      ["Supporting source", source ? "The organiser supplied an HTTPS link to "+source.hostname+". Open the document to check the supplier, amount and purpose." : "No usable HTTPS evidence link supplied."],
      ["AI topic check",textTopic]
    ];
    if(Number.isSafeInteger(project.raisedPence)&&Number.isSafeInteger(project.spentPence)) {
      const funding = project.raisedPence + (Number.isSafeInteger(project.cashbackPence) ? project.cashbackPence : 0);
      rows.push(["Campaign totals",project.spentPence > funding ? "Reported spending exceeds the sample pledges and cashback recorded here. Ask which other funds covered it." : "Reported spending is within the sample pledges and cashback recorded here."]);
    }
    return '<details class="ev-community"><summary>AI check for this spending entry</summary><dl>'+rows.map(([label,body])=>'<div><dt>'+label+'</dt><dd>'+escape(body)+'</dd></div>').join("")+'</dl><small>Organiser-reported information. Source contents and actual payment require independent confirmation.</small></details>';
  }
  function campaignPeer(project) {
    const describe = text => window.GiveAI?.classify?.(text) || [];
    const profile = describe([project.title, project.description, project.action].filter(Boolean).join(" "));
    if (!profile.length) return null;
    const best = peers.map(peer => {
      const vector = describe(peer.text);
      const topics = new Set([...profile,...vector].map(item => item.id));
      let shared = 0, total = 0;
      for (const id of topics) {
        const left = profile.find(item => item.id===id)?.score || 0;
        const right = vector.find(item => item.id===id)?.score || 0;
        shared += Math.min(left, right);
        total += Math.max(left, right);
      }
      return {peer, score:total ? Math.round(100 * shared / total) : 0};
    }).sort((a,b) => b.score-a.score)[0];
    return best?.score > 0 ? best : null;
  }
  function fundraiserPanel(ctx,project,entries) {
    if (!project || !Array.isArray(entries)) return "";
    const spending = entries.filter(entry => entry.kind === "spending");
    const updates = entries.filter(entry => entry.kind === "updates");
    const amounts = spending.filter(entry => Number.isSafeInteger(entry.amountPence) && entry.amountPence > 0);
    const linked = spending.filter(entry => normalURL(entry.source));
    const itemTotal = amounts.reduce((n,entry) => n + entry.amountPence, 0);
    const agreed = spending.length > 0 && amounts.length===spending.length && itemTotal===project.spentPence;
    const plan = Boolean(project.description?.trim() && project.action?.trim() && Number.isSafeInteger(project.goalPence) && project.goalPence>0);
    const recordedUpdate = updates.some(entry => entry.note?.trim());
    const projectTopic = topicOf([project.title,project.description,project.action].join(" "));
    const similarNotes = projectTopic ? entries.filter(entry => entry.note && topicOf(entry.note)===projectTopic).length : 0;
    const checks = [
      ["Plan and funding goal",plan ? 15 : 0,15],
      ["Organiser progress update",recordedUpdate ? 20 : 0,20],
      ["Source links on spending entries",spending.length ? Math.round(30 * linked.length/spending.length) : 0,30],
      ["Itemised amounts add up to reported spending",agreed ? 25 : 0,25],
      ["AI topic agreement between plan and an entry",similarNotes ? 10 : 0,10]
    ];
    const score = checks.reduce((n,row) => n + row[1], 0);
    const peer = campaignPeer(project);
    return `<section class="gf-surface ev-fundraiser"><h2>AI project evidence check</h2>
      <dl class="ev-measures"><div><dt>Reporting coverage</dt><dd>${score}<small>/100</small></dd><dd class="ev-context">Based on this organiser’s records</dd></div>
      <div><dt>Spending records with a link</dt><dd>${linked.length}<small> / ${spending.length}</small></dd><dd class="ev-context">${spending.length ? "Open each entry to inspect its source" : "No spending entries yet"}</dd></div></dl>
      <p>${spending.length ? (agreed ? "The itemised entries add up to the reported total of "+escape(money(itemTotal))+"." : "The itemised entries and reported total need reconciliation.") : "Spending can be checked once the organiser adds an itemised entry."} Receipt contents, payment and outcomes require independent confirmation.</p>
      ${methodologyCard()}
      <details><summary>How the coverage score is calculated</summary><dl class="ev-facets">${checks.map(([name,points,max]) => '<div><dt>'+escape(name)+'</dt><dd>'+points+' / '+max+'</dd></div>').join("")}</dl><p>Source links earn points for traceability. Add a dated update or a supporting spending record to strengthen the evidence.</p></details>
      ${peer ? '<div class="ev-campaign-peer"><h3>International topic match</h3><strong>'+peer.score+'% · '+escape(peer.peer.name)+'</strong><p>'+escape(peer.peer.country)+' · '+escape(peer.peer.text)+'</p>'+ext(peer.peer.url,"View the overseas project")+'<details><summary>How topic similarity works</summary><p>The on-device model scores the topics in each description. Give Bot divides the sum of the lower score for each topic by the sum of the higher scores, then shows the result as a percentage. A shared theme alone cannot establish comparable outcomes.</p></details></div>' : '<p>The project description has too little thematic overlap with the overseas projects in Give Bot to assign a similarity score.</p>'}</section>`;
  }
  document.addEventListener("click",event=>{
    const control=event.target.closest("[data-ev-example]");
    if(!control)return;
    const form=control.closest("[data-ev-review]");
    const org=window.WE_ORGS.find(o=>o.id===form.elements.cause.value);
    if(!org)return;
    const r=reports[org.id];
    form.elements.claim.value=org.name+" reported "+r.finance[0]+" "+r.finance[1];
    form.elements.source.value=r.finance[2];
    form.requestSubmit();
  });
  document.addEventListener("change",event=>{
    const select=event.target.closest("[data-ev-peer]");
    if(!select)return;
    const org=window.WE_ORGS.find(o=>o.id===select.dataset.org);
    if(org) {const panel=select.closest(".ev-peer");panel.outerHTML=peerComparison(org,select.value);document.querySelector('[data-ev-peer][data-org="'+org.id+'"]')?.focus({preventScroll:true});}
  });
  document.addEventListener("submit",event=>{
    const form=event.target.closest("[data-ev-review]");
    if(!form)return;
    event.preventDefault();
    const data=new FormData(form);
    const org=window.WE_ORGS.find(item=>item.id===data.get("cause"));
    if(!org)return;
    const out=form.parentElement.querySelector(".ev-result");
    const claim=String(data.get("claim")||"").trim().slice(0,1600);
    if(claim.length<8){out.textContent="Enter a claim with at least eight characters.";return;}
    out.innerHTML=reviewClaim(org,claim,String(data.get("source")||"").trim());
  });
  window.GiveEvidence={render,methodologyCard,projectPanel,projectMetrics,reviewPanel,communityReview,fundraiserPanel};
})();
