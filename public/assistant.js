(() => {
  'use strict';

  const model = window.GiveModel;
  const stop = new Set(model.stop);
  const key = 'givebot.actions.v1';
  const causes = () => window.WE_ORGS || [];
  const orgBy = id => causes().find(o => o.id === id);
  const safe = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
  const countries = ['England', 'Wales', 'Scotland', 'Northern Ireland', 'Outside the UK'];
  const coverage = {foodcycle:['England','Wales'], booktrust:['England','Wales','Northern Ireland'], shelter:['England'], woodlandtrust:['England','Wales','Scotland'], youngminds:countries.slice(0,4), catch22:['England']};
  const topics = {foodcycle:'food waste and community meals', booktrust:'early reading and family literacy', woodlandtrust:'woodland and habitat restoration', shelter:'housing and homelessness', youngminds:'young people’s mental health', catch22:'youth mentoring, drop-in support and routes into work'};
  let currentContext, routeKey, activeId, activeMode;
  let draft = {words:'', skills:'', place:'', region:'', minutes:'10', basket:'', focus:'', didMatch:false, didCheck:false, pinned:''};
  let pendingStart = '';
  let ideaMode = 'all';
  const scopedActions = new Map();
  const categoryThemes = {'Food & community':'foodcycle',Education:'booktrust',Environment:'woodlandtrust',Housing:'shelter',Wellbeing:'youngminds'};
  const localResources = {
    foodcycle:{title:'Introduce a local grocer to FoodCycle', body:'Ask a greengrocer whether it regularly has surplus vegetables. Share FoodCycle’s business donation guide so the shop can discuss what the charity can collect.',label:'FoodCycle’s food donation guide',url:'https://foodcycle.org.uk/donate-food/',skills:'food catering shops business cooking'},
    booktrust:{title:'Ask a bookseller about a family story hour',body:'Find an independent bookshop near you. Ask whether it could lend space for a read-aloud session with a local parent group and recommend a book for babies.',label:'Find a bookshop',url:'https://www.booksellers.org.uk/bookshopsearch/',skills:'reading bookshops business teaching organising'},
    woodlandtrust:{title:'Borrow tools for a community planting day',body:'Use the school planting planner to estimate the work. Ask a nearby garden centre or tool library about borrowing spades, then agree who will water the saplings.',label:'Woodland Trust planting planner',url:'https://www.woodlandtrust.org.uk/support-us/act/your-school/plant-trees-with-your-school/',skills:'gardening tools business planting planning'},
    shelter:{title:'Bring a local business into a housing fundraiser',body:'Ask a café, repair shop or hairdresser if it would offer one service for a Shelter fundraiser. Use Shelter’s guidance to plan how donations will reach the charity.',label:'Shelter’s workplace fundraising ideas',url:'https://england.shelter.org.uk/support_us/events/organise_own_event/corporate_fundraising_ideas',skills:'business events local fundraising organising'},
    youngminds:{title:'Plan a wellbeing fundraiser with a workplace',body:'Ask a local employer whether staff would like to run a YoungMinds fundraiser. Agree on a date and use the charity’s guidance to set it up.',label:'YoungMinds’ local business guide',url:'https://www.youngminds.org.uk/support-us/fundraising/corporate-fundraising/',skills:'business teams wellbeing events fundraising'},
    catch22:{title:'Map an opportunity for a Camden school leaver',body:'Ask a local employer about a current paid apprenticeship or entry-level vacancy. Check the application details and offer the listing to The Hive’s employment adviser.',label:'The Hive’s employment support',url:'https://www.catch-22.org.uk/find-services/the-hive/',skills:'business careers jobs employment training mentoring'}
  };
  let memoryActions = [];
  let sessionOnly = false;

  // Mirror feature extraction from src/model/train.py, including the learned
  // IDF values and document normalisation. No text leaves the device.
  function features(text) {
    const words = (String(text).toLowerCase().normalize('NFKD').replace(/[^\x00-\x7F]/g,'').match(/[a-z0-9]+/g) || [])
      .filter(word => word.length > 1 && !stop.has(word));
    const count = new Map();
    const add = (term, value) => count.set(term, (count.get(term) || 0) + value);
    words.forEach((word, index) => {
      add('w:'+word, 3);
      const wrapped = '^'+word+'$';
      for (const size of [3,4]) {
        for (let i=0; i<=wrapped.length-size; i++) add('g:'+wrapped.slice(i,i+size), 0.45);
      }
      if (index) add('p:'+words[index-1]+' '+word, 2);
    });
    return {count, words};
  }

  function infer(text, group) {
    const {count, words} = features(text);
    const fit = model[group], observed = [], known = new Set();
    let norm = 0;
    for (const [token, amount] of count) {
      const values = fit.features[token];
      if (!values) continue;
      const value = amount * values[0];
      norm += value * value;
      observed.push([value, values]);
      if (token.startsWith('w:')) known.add(token.slice(2));
    }
    if (!known.size || !norm) return [];
    const ranked = fit.intercept.slice();
    norm = Math.sqrt(norm);
    for (const [value, weights] of observed) {
      ranked.forEach((_, c) => {ranked[c] += value * weights[c+1] / norm;});
    }
    const max = Math.max(...ranked);
    const sum = ranked.reduce((acc, x) => acc + Math.exp(x - max), 0);
    const sorted = fit.labels.map((id,i) => ({id, score:Math.exp(ranked[i] - max) / sum})).sort((a,b) => b.score-a.score);
    const first = sorted[0];
    if (first.id === 'outside' || first.score < 0.29 || known.size / new Set(words).size < 0.15) return [];
    if (sorted[1].id === 'outside' && first.score - sorted[1].score < 0.065) return [];
    return sorted.filter(x => x.id !== 'outside' && x.score >= Math.max(0.21, first.score * 0.53)).slice(0,2);
  }

  function classify(text) { return infer(String(text).slice(0,1200), 'causes'); }

  // Time refers to the suggested first step; placement length is set by each charity.
  const actions = [
    {id:'foodcycle-meals',org:'foodcycle',title:'Find a community meal to share',body:'Look up a meal and pass the venue and time to someone who would welcome a seat.',url:'https://foodcycle.org.uk/Community-Meals/',minutes:10,skills:'communication outreach listen welcoming hosting organising neighbour',local:true},
    {id:'foodcycle-roles',org:'foodcycle',title:'Explore a kitchen or hosting role',body:'Compare cooking, food collection and hosting roles. Check the shift length and location before signing up.',url:'https://foodcycle.org.uk/volunteer/',minutes:30,skills:'cooking catering chef driver kitchen food serving collection hosting practical volunteering',local:true},
    {id:'foodcycle-online',org:'foodcycle',title:'Pass on the FoodCycle meal finder',body:'Share the official finder with a community group that connects people with meals in England or Wales.',url:'https://foodcycle.org.uk/Community-Meals/',minutes:10,skills:'online communication community outreach design'},
    {id:'booktrust-read',org:'booktrust',title:'Try a story-sharing idea with a family',body:'Choose a reading tip for babies aged 0–12 months. Share it with a parent or use it at your next story time.',url:'https://www.booktrust.org.uk/resources/find-resources/reading-with-your-child-0-12-months/',minutes:10,skills:'reading storytelling teaching language literacy parent education'},
    {id:'booktrust-group',org:'booktrust',title:'Plan a reading fundraiser with your group',body:'Use BookTrust’s fundraising information to sketch a readathon or book-themed event for your college, workplace or club.',url:'https://www.booktrust.org.uk/support-us/donate-or-fundraise-for-us/',minutes:30,skills:'organising organising events fundraising club group students college design'},
    {id:'woodlandtrust-packs',org:'woodlandtrust',title:'Identify a site for a free tree pack',body:'Review the pack options and eligibility with a school or community group before proposing a planting site.',url:'https://www.woodlandtrust.org.uk/plant-trees/schools-and-communities/',minutes:10,skills:'gardening school organising planning creative design planting outdoors',local:true},
    {id:'woodlandtrust-volunteer',org:'woodlandtrust',title:'Find a woodland volunteering opportunity',body:'Use the Woodland Trust’s listings to check current opportunities, locations and the commitment each one needs.',url:'https://volunteer.woodlandtrust.org.uk/opportunities',minutes:30,skills:'practical fieldwork planting volunteering outdoors gardening wildlife',local:true},
    {id:'woodlandtrust-share',org:'woodlandtrust',title:'Share the native tree pack guide',body:'Send the eligibility and aftercare information to a group in Great Britain that can look after a planting site.',url:'https://www.woodlandtrust.org.uk/plant-trees/schools-and-communities/',minutes:10,skills:'communication teaching outreach social writing'},
    {id:'shelter-share',org:'shelter',title:'Share Shelter’s official advice page',body:'Give a community organiser the current England helpline page so they can check availability before passing it on.',url:'https://england.shelter.org.uk/get_help/helpline',minutes:10,skills:'communication writing organising outreach'},
    {id:'shelter-roles',org:'shelter',title:'Look for a Shelter volunteering role',body:'Browse the charity’s current opportunities and check the training and time commitment for a role that interests you.',url:'https://england.shelter.org.uk/support_us/volunteer',minutes:30,skills:'practical volunteering shop retail fundraising housing campaign admin',local:true},
    {id:'shelter-action',org:'shelter',title:'Explore a housing campaign',body:'Read the actions Shelter currently offers and choose one to discuss with a student society or a local group.',url:'https://england.shelter.org.uk/support_us',minutes:30,skills:'advocacy design politics campaigning organising students'},
    {id:'youngminds-parents',org:'youngminds',title:'Share the Parents Helpline resource',body:'Pass the official page to a parent network so carers can check what the service offers and its hours.',url:'https://www.youngminds.org.uk/parents-helpline/',minutes:10,skills:'parent teaching sharing listening communication outreach'},
    {id:'youngminds-campaign',org:'youngminds',title:'Explore a youth mental health campaign',body:'Review YoungMinds’ current campaign and find an action you could take with a student or youth group.',url:'https://www.youngminds.org.uk/support-us/join-the-movement/',minutes:30,skills:'campaigning advocacy policy students communication online writing'},
    {id:'youngminds-fundraise',org:'youngminds',title:'Plan a wellbeing fundraiser',body:'Choose a fundraising resource from YoungMinds and draft an invitation for your school, workplace or community group.',url:'https://www.youngminds.org.uk/support-us/fundraising/resources/',minutes:30,skills:'events fundraising design organising creative arts'},
    {id:'catch22-hub',org:'catch22',title:'Share The Hive’s drop-in guide',body:'Pass the social hub’s activity guide to a youth group in Camden. Young people aged 16–24 with a connection to Camden can drop in, and some workshops need registration.',url:'https://www.catch-22.org.uk/find-services/the-hive/',minutes:10,skills:'communication signposting outreach mentoring youth workshops'},
    {id:'catch22-work',org:'catch22',title:'Introduce a youth worker to The Hive’s employment support',body:'Share the employment adviser’s details with a youth worker or college careers team. The Hive explains who can get help with CVs, interviews and apprenticeships in Camden.',url:'https://www.catch-22.org.uk/find-services/the-hive/',minutes:10,skills:'career careers employment job jobs interview apprenticeship apprenticeships cv coaching'},
    {id:'catch22-review',org:'catch22',title:'Discuss how a youth hub measures progress',body:'Read The Hive’s annual report with your youth group. Choose one measure to discuss, such as visits to the hub or progress towards goals set in mentoring.',url:'https://www.catch-22.org.uk/resources/the-hive-annual-report-2023-2024/',minutes:30,skills:'research mentoring planning evaluation youth data volunteering'}
  ];

  for (const [org, resource] of Object.entries(localResources)) {
    actions.push({...resource, id:org+'-business', org, minutes:10, business:true});
  }
  // These independently run programmes share a theme with a featured cause.
  const similarProgrammes = {
    foodcycle:['hubbub','Hubbub','Find a community fridge near you','Use the Community Fridge Network map. Ask a local fridge if it needs help collecting surplus food or welcoming visitors.','https://www.hubbub.org.uk/community-fridge-network'],
    booktrust:['nationalliteracytrust','National Literacy Trust','Explore becoming a Literacy Champion','Read the volunteer description and ask the National Literacy Trust how you could encourage reading in your community.','https://literacytrust.org.uk/support-us/volunteer-with-the-national-literacy-trust/'],
    woodlandtrust:['tcv','The Conservation Volunteers','Find a Green Gym session','Use the Green Gym finder to locate a conservation group. Check its next outdoor session and what you should bring.','https://www.tcv.org.uk/greengym/find-green-gym/'],
    shelter:['crisis','Crisis','Find a Crisis volunteering opportunity','Look at the charity’s current shop and community roles. Pick one where your skills and availability fit.','https://www.crisis.org.uk/get-involved/volunteer/'],
    youngminds:['place2be','Place2Be','Bring a children’s mental health fundraiser to your club','Choose an idea from Place2Be’s workplace and university guide, then ask your club when it could host it.','https://www.place2be.org.uk/support-us/fundraise-for-us/clubs-university-and-workplace-fundraising/'],
    catch22:['careerready','Career Ready','Explore mentoring with Career Ready','Read how workplace mentoring works, including its time commitment. Ask your employer whether it can support a volunteer mentor.','https://careerready.org.uk/mentoring/']
  };
  for(const [theme, [relatedId,beneficiary,title,body,url]] of Object.entries(similarProgrammes)){
    actions.push({id:theme+'-related',org:theme,relatedId,beneficiary,title,body,url,label:'Visit '+beneficiary,skills:'',minutes:10});
  }
  function savedItem(row) {
    const original = actions.find(a=>a.id === row?.id);
    if (original) return original;
    const item = row?.item;
    if (!item || !/^project-[a-z0-9-]{1,100}$/i.test(row.id) || item.id !== row.id || typeof item.title !== 'string') return null;
    // A project plan can link back to Give Bot or to one of our named public resources.
    const internal = /^#fundraiser\/[a-z0-9-]{1,65}$/i.test(item.url);
    const known = actions.some(a=>a.url===item.url) || Object.values(templateResources).some(a=>a.url===item.url);
    return internal || known ? item : null;
  }
  function getActions() {
    if (sessionOnly) return memoryActions;
    try {
      const raw = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(raw)) return raw.filter(v => savedItem(v));
    } catch { /* Use session memory when storage is unavailable. */ }
    return memoryActions;
  }
  function setActions(rows) {
    memoryActions = rows;
    try { localStorage.setItem(key, JSON.stringify(rows)); } catch { sessionOnly = true; }
  }
  function completedActions() {
    return getActions().filter(x => Number.isFinite(x.completedAt)).map(x => {
      const a = savedItem(x);
      return {id:a.id, title:a.title, orgId:a.relatedId || a.org, completedAt:x.completedAt};
    });
  }
  function formatLink(url, label) { return '<a class="gai-sourcelink" href="'+safe(url)+'" '+(url.startsWith('#')?'':'target="_blank" rel="noopener noreferrer"')+'>'+safe(label)+'</a>'; }
  function bookmarkButton(action) {
    const row = getActions().find(x => x.id === action.id);
    return '<button type="button" class="gai-save" data-gai="'+(row?'remove':'save')+'" data-id="'+safe(action.id)+'">'+(row?'Remove from plan':'Save action')+'</button>';
  }
  function savedPanel() {
    const saved = getActions();
    return '<aside class="gai-panel gai-saved"><h2>Your action plan</h2>' +
      (saved.length ? '<ul>'+saved.map(row => {
        const a = savedItem(row);
        return '<li><small>'+safe(a.projectTitle || a.beneficiary || orgBy(a.org)?.name)+'</small><b>'+formatLink(a.url,a.title)+'</b><div class="gai-saved-buttons"><button type="button" data-gai="complete" data-id="'+a.id+'" aria-pressed="'+Boolean(row.completedAt)+'">'+(row.completedAt?'Completed · Undo':'Mark complete')+'</button><button type="button" data-gai="remove" data-id="'+a.id+'">Remove</button></div></li>';
      }).join('')+'</ul>' : '<p>Save an idea here, then mark it complete when you’ve taken the action.</p>') + '</aside>';
  }
  // The trained topic vocabulary supplies IDF weights for matching related skill
  // terms, including word fragments shared by "cook", "cooking" and "cookery".
  function skillVector(text) {
    const vector=new Map();
    let norm=0;
    for (const [token,count] of features(text).count) {
      const weights=model.causes.features[token];
      if (!weights) continue;
      const value=count*weights[0];
      vector.set(token,value);
      norm+=value*value;
    }
    return {vector,norm:Math.sqrt(norm)};
  }
  const actionSkills=new Map(actions.map(action=>[action.id,skillVector(action.skills+' '+action.title)]));
  function skillFit(query,reference) {
    if(!query.norm || !reference.norm) return 0;
    let dot=0;
    for (const [term,value] of query.vector) dot+=value*(reference.vector.get(term) || 0);
    return dot/(query.norm*reference.norm);
  }
  function prioritise(id) {
    const query=skillVector(draft.skills || draft.words);
    const limit = Number(draft.minutes);
    const regionAllowed = !draft.region || coverage[id]?.includes(draft.region);
    return actions.filter(a => a.org === id && !a.relatedId && a.minutes <= limit && (!a.local || regionAllowed)).map(a => {
      let score = (a.local && regionAllowed ? 0.25 : 0) + (limit > 10 && a.minutes > 10 ? 1 : 0);
      score+=4*skillFit(query,actionSkills.get(a.id));
      return {a,score};
    }).sort((a,b)=>b.score-a.score).map(v=>v.a);
  }
  function exampleButtons(mode) {
    const examples = mode === 'spending'
      ? ['A new wooden desk with no sourcing details','A bulk bag of salad I may not finish']
      : ['I want to tackle food waste near me','I care about trees and wildlife','Help families read with their babies'];
    return '<div class="gai-examples" aria-label="Try an example">'+examples.map(text => '<button type="button" data-gai="example" data-example="'+safe(text)+'">'+safe(text)+'</button>').join('')+'</div>';
  }
  function options(values,selected) {
    return values.map(([k,v])=>'<option value="'+safe(k)+'" '+(String(k)===String(selected)?'selected':'')+'>'+safe(v)+'</option>').join('');
  }
  function actionForm(pinned) {
    return '<form class="gai-panel gai-form" id="gai-match-form"><h2>'+(pinned?'Make a plan for '+safe(pinned.name):'What matters to you?')+'</h2>'+
      '<label for="gai-words">Your interests or goal</label><textarea id="gai-words" name="words" maxlength="480" '+(pinned?'':'required')+' placeholder="I care about reducing food waste and I enjoy cooking for people.">'+safe(draft.words)+'</textarea>'+exampleButtons('action')+
      '<div class="gai-filter-grid"><label>Time for a first step<select name="minutes">'+options([['10','About 10 minutes'],['30','About 30 minutes'],['90','An hour or more']],draft.minutes)+'</select></label>'+
      '<label>Where are you based?<select name="region">'+options([['','Any UK nation'],...countries.map(v=>[v,v])],draft.region)+'</select></label>'+
      '<label>Skills or interests <small>(optional)</small><input name="skills" maxlength="100" value="'+safe(draft.skills)+'" placeholder="Cooking, writing, organising…"></label>'+
      '<label>Town or area <small>(optional)</small><input name="place" maxlength="80" value="'+safe(draft.place)+'" placeholder="e.g. Oxford"></label></div>'+
      '<button class="gai-submit" type="submit">'+(pinned?'Find actions':'Find my match')+'</button></form>';
  }
  function scoreCampaigns() {
    if (!window.GiveFunding?.projects) return [];
    const campaigns = window.GiveFunding.projects();
    if (!Array.isArray(campaigns)) return [];
    const query = (draft.words+' '+draft.skills).trim(), base = features(query);
    const wanted = activeId ? [{id:activeId,score:1}] : classify(query);

    const place = draft.place.trim().toLowerCase();
    return campaigns.map(c => {
      const desc = [c.title,c.category,c.description].join(' ');
      const match = classify(desc);
      const theme = categoryThemes[c.category];
      const tokens = new Set(features(desc).words.filter(w=>w.length>3));
      const overlap = new Set(base.words.filter(w=>w.length>3 && tokens.has(w))).size;
      const topicOverlap = wanted.some(x=>x.id === theme || match.some(m=>m.id===x.id));
      const local = Boolean(place && String(c.location||'').toLowerCase().includes(place));
      return {c,score:topicOverlap?0.65 + 0.05*Math.min(4,overlap) + (local?0.15:0):(overlap>=2?0.6 + (local?0.15:0):0)};
    }).filter(v=>v.score>0).sort((a,b)=>b.score-a.score).slice(0,2);
  }
  function campaignsHtml(){
    const rows=scoreCampaigns();
    if(!rows.length) return '';
    return '<section class="gai-panel gai-community-match"><h2>Related community projects</h2><p>Matched to the organiser’s description.</p>'+rows.map(({c})=>'<a href="#fundraiser/'+encodeURIComponent(c.id)+'"><b>'+safe(c.title)+'</b><small>'+safe([c.groupName,c.location].filter(Boolean).join(' · '))+'</small></a>').join('')+'</section>';
  }
  function resultsHtml() {
    if (!draft.didMatch) return '';
    const matches = activeId ? [{id:activeId}] : classify(draft.words+' '+draft.skills);
    if (!matches.length) return '<section class="gai-panel gai-feedback"><h2>No clear charity match yet</h2><p>Try describing an activity you care about, such as mentoring young people, planting trees or sharing meals.</p><a href="#organizations">Explore charity projects</a></section>';
    return '<section class="gai-panel gai-output"><h2>'+(matches.length>1?'Your project matches':'Your project match')+'</h2>'+matches.map(({id})=>{
      const org = orgBy(id);
      if (!org) return '';
      const candidates=prioritise(id), action=candidates[0];
      const outside=draft.region && !coverage[id].includes(draft.region);
      return '<article class="gai-project"><div class="gai-project-title">'+currentContext.orgMark(org)+'<div><small>'+safe(org.name)+'</small><h3><a href="#org/'+id+'">'+safe(org.project[1])+'</a></h3></div></div>'+
        '<p>'+safe(org.blurb[1])+'</p><p class="gai-fit">'+(activeId?'You selected this project.':'Your interests matched the model’s '+topics[id]+' topic.')+' Programme area: '+safe(org.area[1])+'.</p>'+
        (outside?'<p class="gai-fit">This project operates outside your selected area. The action below can be taken remotely.</p>':'')+
        (action?'<div class="gai-action"><small>'+(action.minutes===10?'10 min':'30 min')+' first step</small><h4>'+safe(action.title)+'</h4><p>'+safe(action.body)+'</p>'+
          (action.local&&draft.place?'<p class="gai-fit">Look for '+safe(draft.place)+' in the charity’s listings to confirm local availability.</p>':'')+
          '<div class="gai-action-foot">'+formatLink(action.url,action.label || 'Visit '+org.name)+' '+bookmarkButton(action)+'</div></div>':'')+'</article>';
    }).join('')+'</section>';
  }

  const basketNotes = {
    timber:{focus:'woodlandtrust',title:'Check the source of the wood or paper',body:'The description suggests new timber or paper. Look for a specific sourcing label on this product, ask the seller about it or compare a second-hand option.',source:'FSC UK product guide',url:'https://uk.fsc.org/choosing-fsc-certified-products'},
    surplus:{focus:'foodcycle',title:'Check how much fresh food you will use',body:'Buying more fresh food than you can eat may work against your food-waste goal. Compare the smaller pack or plan when you will use the extra portions.',source:'Richmond Council food-waste guide',url:'https://www.richmond.gov.uk/services/waste_and_recycling/your_weekly_collections/food_waste_recycling/how_to_reduce_food_waste'},
    budget:{focus:'any',title:'Protect the money you set aside to give',body:'Compare the extra spend needed to earn a reward with the cashback it generates. You can also give time or skills.'},
    alternative:{focus:'any',title:'A potentially supportive choice',body:'The wording resembles a planned purchase, a reuse option or a way to reduce waste or barriers. Check the actual product or service terms before choosing.'},
    greenclaim:{focus:'woodlandtrust',title:'Ask for the evidence behind the green claim',body:'Find the specific material, percentage or comparison behind the wording. A broad environmental promise alone gives little evidence about this item.',source:'CMA guidance on fashion environmental claims',url:'https://www.gov.uk/government/publications/complying-with-consumer-law-when-making-environmental-claims-in-the-fashion-retail-sector/complying-with-consumer-law-when-making-environmental-claims-in-the-fashion-retail-sector'},
    peat:{focus:'woodlandtrust',title:'Check whether the compost contains peat',body:'If the growing medium contains peat, buying it may conflict with protecting natural habitats. Compare a bag explicitly labelled peat-free.',source:'RHS peat-free gardening advice',url:'https://www.rhs.org.uk/advice/peat/for-gardeners'},
    youthprivacy:{focus:'youngminds',title:'Look at the choices a child is being asked to make',body:'Check whether a child can use the service without providing extra personal information for rewards. Compare the settings with the ICO’s guidance before sharing the app with families.',source:'ICO Children’s Code',url:'https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/'},
    housingbarrier:{focus:'shelter',title:'Check who can access this housing offer',body:'If the advert excludes people receiving benefits, it raises an access concern for a housing cause. Review the exact terms and Shelter’s guidance for renters.',source:'Shelter’s guide to renting on benefits',url:'https://england.shelter.org.uk/housing_advice/private_renting/how_to_find_landlords_who_accept_benefits'},
    trainingfee:{focus:'catch22',title:'Check the fee or pay terms before passing on this opportunity',body:'An upfront training charge or unpaid apprenticeship could create a barrier for a young person in England. Compare the listing with the official paid apprenticeship route.',source:'Apprenticeships in England',url:'https://www.apprenticeships.gov.uk/apprentices/is-an-apprenticeship-right-for-you'},
    readingaccess:{focus:'booktrust',title:'Check whether families can keep reading for free',body:'If parents must keep paying to open a book you give, some families may lose access. Check whether a printed copy or a free library copy would suit them.',source:'BookTrust’s Bookstart Baby programme',url:'https://www.booktrust.org.uk/how-we-help/programmes/bookstart-baby/'}
  };
  const cmaSource='https://www.gov.uk/cma-cases/asos-boohoo-and-asda-greenwashing-investigation';
  const retailerNotes = {
    amazon:{focus:'woodlandtrust',kind:'Delivery policy',title:'Compare parcel options',body:'Amazon says eligible UK Prime members can group deliveries with Amazon Day. If reducing packaging is one of your priorities, check whether your basket offers it.',label:'Amazon UK delivery guide',url:'https://www.aboutamazon.co.uk/news/retail/prime-day-delivery'},
    adidas:{focus:'woodlandtrust',kind:'Delivery policy',title:'Check for split deliveries',body:'adidas UK’s terms allow an order to arrive in parts. If you want to limit packaging, check your dispatch options before paying.',label:'adidas UK delivery terms',url:'https://www.adidas.co.uk/terms_and_conditions'},
    asos:{focus:'woodlandtrust',kind:'Regulator record · March 2024',title:'Check the detail of ASOS environmental claims',body:'ASOS gave the UK competition regulator commitments about how it describes environmental benefits. For a purchase today, check the material percentages and the explanation on its product page.',label:'Read the CMA case',url:cmaSource},
    asda:{focus:'woodlandtrust',kind:'Regulator record · March 2024',title:'Check environmental claims on George clothing',body:'The CMA recorded commitments from George at Asda about environmental claims on fashion. For George clothing, look for a specific material or sourcing claim. This record covers the fashion range.',label:'Read the CMA case',url:cmaSource},
    boots:{focus:'woodlandtrust',kind:'Retailer scheme',title:'Check whether Boots takes the empty packaging',body:'Recycle at Boots accepts certain hard-to-recycle health and beauty packaging. Check the scheme’s eligibility list before making a special trip.',label:'Boots scheme terms',url:'https://www.boots.com/boots-recycling-scheme'},
    ebay:{focus:'woodlandtrust',kind:'Marketplace programme',title:'Compare the item’s refurbished condition',body:'eBay UK uses different condition grades in its refurbished programme. If reuse matters to you, compare the listing’s grade and guarantee with your needs.',label:'eBay UK refurbished programme',url:'https://www.ebay.co.uk/sellercentre/refurbished'}
  };

  function projectTheme(project) {
    if (!project) return '';
    const matched=classify([project.title,project.description,project.action].filter(Boolean).join(' '))[0]?.id;
    return matched || (project.category==='Education' ? '' : categoryThemes[project.category]) || '';
  }
  function supportedCause(id) {
    const org=orgBy(id);
    if (org) return {theme:id,name:org.name};
    const project=window.GiveFunding?.getProject?.(id);
    return {theme:projectTheme(project),name:project?.title || ''};
  }
  function causeOptions(id) {
    const optionsList=[['','All featured causes'],...causes().map(o=>[o.id,o.name])];
    const campaign=supportedCause(id);
    if(id && !orgBy(id)) optionsList.push([id,campaign.name || 'Selected community project']);
    return options(optionsList,id);
  }
  function policyNote(merchant, focus) {
    const policy=retailerNotes[merchant?.id];
    if(!policy || (focus && policy.focus!==focus)) {
      return '<p class="gai-business-gap">'+(merchant?'Give Bot has no sourced business record for '+safe(merchant.name)+' and this priority. ':'')+'You can paste a specific company claim below.</p>';
    }
    return '<div class="gai-business-source"><small>'+safe(policy.kind)+'</small><strong>'+safe(policy.title)+'</strong><p>'+safe(policy.body)+'</p>'+formatLink(policy.url,policy.label)+'</div>';
  }
  function spendingForm(){
    const selectedRetailer=draft.merchant || '';
    return '<form class="gai-panel gai-form" id="gai-basket-form"><h2>Check a purchase or a business claim</h2><label for="gai-basket">Planned purchase</label>'+
      '<textarea id="gai-basket" name="basket" maxlength="600" placeholder="e.g. A new desk with no timber sourcing details">'+safe(draft.basket)+'</textarea>'+exampleButtons('spending')+
      '<label for="gai-claim">What does the business say? <small>(optional)</small></label><textarea id="gai-claim" name="claim" maxlength="600" placeholder="Paste wording from a product listing, advert or company policy">'+safe(draft.claim)+'</textarea>'+
      '<div class="gai-filter-grid"><label>Cause to consider<select name="focus">'+causeOptions(draft.focus)+'</select></label>'+
      '<label>Retailer <small>(optional)</small><select name="merchant">'+options([['','Any retailer'],...(currentContext.merchants||[]).map(m=>[m.id,m.name])],selectedRetailer)+'</select></label></div>'+
      '<button class="gai-submit" type="submit">Check for a clash</button></form>';
  }
  function checkText(text, theme, limitToTheme) {
    const results=[];
    const seen=new Set();
    for(const line of String(text || '').split(/\n|;/).filter(x=>x.trim()).slice(0,8)) {
      const classified=infer(line,'baskets')[0];
      const note=basketNotes[classified?.id];
      if(!note || seen.has(classified.id) || (limitToTheme && note.focus!=='any' && note.focus!==theme)) continue;
      seen.add(classified.id);
      results.push({id:classified.id,note,line});
    }
    return results;
  }
  function spendingOutput(input,merchant) {
    const target=supportedCause(input.focus);
    const groups=[['Purchase description',input.basket],['Business claim you entered',input.claim]];
    const results=groups.flatMap(([heading,value])=>checkText(value,target.theme,Boolean(input.focus)).map(r=>({...r,heading})));
    const related=target.name ? ' for '+safe(target.name) : '';
    const notes=results.map(r=>'<article class="gai-basket-note '+(r.id==='alternative'?'gai-supportive':'gai-attention')+'"><small>'+safe(r.heading)+' · '+(r.id==='alternative'?'Possible alignment':'Potential clash')+'</small><h3>'+safe(r.note.title)+'</h3>'+
      '<blockquote>'+safe(r.line)+'</blockquote><p>'+safe(r.note.body)+'</p>'+(r.note.url?formatLink(r.note.url,r.note.source):'<a href="'+routeLink(target.theme,'action')+'">Explore a free action</a>')+'</article>').join('');
    const emptySummary=input.basket || input.claim ? 'No specific clash recognised in the wording you supplied.' : 'Enter a product description or a business claim for a wording check.';
    const noInput=!input.basket && !input.claim;
    return '<section class="gai-output"><h2 tabindex="-1">Cause alignment'+related+'</h2>'+
      (input.focus && !target.theme?'<p>The project has no clear topic match yet. This check covers general spending priorities.</p>':'')+
      (notes || '<p>'+emptySummary+'</p>')+
      (merchant?'<h3 class="gai-record-heading">Business evidence · '+safe(merchant.name)+'</h3>'+policyNote(merchant,input.focus ? (target.theme || 'unmatched') : ''):'')+
      (target.theme?'<p><a class="gai-sourcelink" href="'+routeLink(target.theme,'action')+'">Find a way to support this cause without shopping</a></p>':'')+
      (!noInput?'<p class="gai-fine">Give Bot checks the wording you provide. Company claims need independent evidence, and other concerns may fall outside the model.</p>':'')+'</section>';
  }
  function basketResults(){
    if(!draft.didCheck) return '';
    const merchant=currentContext.merchants?.find(m=>m.id===draft.merchant);
    return '<div class="gai-panel">'+spendingOutput(draft,merchant)+'</div>';
  }

  function routeLink(id, mode) {return '#assistant/'+(id||'all')+(mode==='spending'?'/spending':'');}
  const templateResources={
    'template-pantry':{title:'Ask an Oxford grocer about a surplus collection',body:'Use Oxford Food Hub’s accepted-food list to check what a shop could offer. Ask the pantry organiser what it can store before suggesting a collection.',url:'https://oxfordfoodhub.org/getting-involved/donating-food/',label:'Oxford Food Hub donation guide'},
    'template-garden':{title:'Ask a Leeds nursery about pollinator plants',body:'Choose plants from the RHS list that flower at different times. Ask a local nursery about suitable stock, a tool loan or a small in-kind contribution.',url:'https://www.rhs.org.uk/science/research/plants-for-pollinators',label:'RHS Plants for Pollinators'}
  };
  function ideaCard(action, group) {
    return '<article class="gai-idea"><small>'+safe(group)+' · '+action.minutes+' min first step</small><h3>'+safe(action.title)+'</h3><p>'+safe(action.body)+'</p><div class="gai-action-foot">'+formatLink(action.url,action.label || 'Open charity guide')+bookmarkButton(action)+'</div></article>';
  }
  function ideasControls() {
    return '<label class="gai-ideas-picker">Show ideas for <select data-gai-mode>'+options([['all','Time and local business'],['time','Giving my time'],['skills','Offering my skills'],['business','Involving a business'],['related','Helping a similar cause']],ideaMode)+'</select></label>';
  }
  function charityIdeas(id) {
    const ranked=prioritise(id).filter(a=>!a.business);
    const direct=ranked[0] || actions.find(a=>a.org===id && !a.business && !a.local);
    const skills=actions.filter(a=>a.org===id && !a.business && (!a.local || !draft.region || coverage[id]?.includes(draft.region))).find(a=>a.minutes===30) || direct;
    const business=actions.find(a=>a.org===id && a.business);
    if (ideaMode==='related') return ideaCard(actions.find(a=>a.org===id && a.relatedId),'Related UK programme');
    if (ideaMode==='skills') return ideaCard(skills,'Skills to offer');
    if (ideaMode==='time') return ideaCard(direct,'Give your time');
    return (ideaMode==='all'?ideaCard(direct,'Give your time'):'')+ideaCard(business,'Local business idea');
  }
  function scopedAction(p,name,action) {
    const value={...action,id:'project-'+p.id+'-'+name,projectTitle:p.title,org:p.id};
    scopedActions.set(value.id,value);
    return value;
  }
  function fundraiserIdeas(p) {
    const theme=projectTheme(p);
    if(ideaMode==='related' && theme) return ideaCard(actions.find(a=>a.org===theme && a.relatedId),'Related UK programme');
    const direct=scopedAction(p,'time',{title:'Plan a first step with the organiser',body:p.action || 'Ask the organiser which task needs a volunteer, then agree a time and a point of contact.',minutes:10,url:'#fundraiser/'+p.id,label:'Open project plan'});
    const skills=scopedAction(p,'skills',{title:'Offer a skill for the next milestone',body:'Review the plan for '+p.title+'. Offer one practical task you can finish, such as scheduling volunteers, obtaining a materials quote or recording what the project delivered.',minutes:10,url:'#fundraiser/'+p.id,label:'See the organiser’s plan'});
    let business=templateResources[p.id];
    if(!business) {
      const location=p.location ? ' in '+p.location : ' near the project';
      const contributions={
        foodcycle:['a grocer','surplus ingredients or a collection slot'],
        woodlandtrust:['a garden centre','a tool loan, suitable plants or help with aftercare'],
        booktrust:['a bookshop','story-time space or a selection of age-appropriate titles'],
        catch22:['a local employer','a CV workshop or an introduction to a paid opportunity'],
        shelter:['a local shop','a venue or a service to offer at a housing fundraiser'],
        youngminds:['a local employer','space or staff time for an event agreed with the organiser']
      };
      const [partner,offer]=contributions[theme] || ['a local business','materials, meeting space or a few hours of staff time'];
      const reference=localResources[theme];
      business={title:'Ask '+partner+' about an in-kind contribution',body:'Ask the organiser what is needed, then approach '+partner+location+' about '+offer+'. Agree the quantity or time before announcing it.',
        url:reference?.url || '#fundraiser/'+p.id,label:reference?'Related guidance':'Read the project plan'};
    }
    business=scopedAction(p,'business',{...business,minutes:10});
    if(ideaMode==='skills')return ideaCard(skills,'Skills to offer');
    if(ideaMode==='related') return '<p>Give Bot needs more detail to identify a similar programme. Ask the organiser which local groups work on the same issue.</p>';
    if(ideaMode==='time') return ideaCard(direct,'Give your time');
    return (ideaMode==='all'?ideaCard(direct,'Give your time'):'')+ideaCard(business,'Local business idea');
  }
  let visibleIdeas;
  function ideaPanel(ctx, item, shared) {
    currentContext=ctx;
    visibleIdeas={item,shared};
    const theme=shared?projectTheme(item):item.id;
    const link=theme?'<a class="gai-sourcelink" href="'+routeLink(theme,'action')+'">Match more ideas to my time and skills</a>':'<a class="gai-sourcelink" href="#assistant">Find related causes</a>';
    const intro=shared?'Give Bot uses the organiser’s plan'+(theme?' and its match to '+topics[theme]:'')+' to suggest contributions.':'Ideas for '+safe(item.project[1])+', ranked using your time and interests in Give Bot.';
    return '<section class="panel gai-inline gai-ideas"><h2>AI ideas for getting involved</h2><p>'+intro+'</p>'+ideasControls()+'<div class="gai-idea-list" aria-live="polite">'+(shared?fundraiserIdeas(item):charityIdeas(item.id))+'</div>'+link+'</section>';
  }
  function projectPanel(ctx,id) {
    const org=orgBy(id);
    return org?ideaPanel(ctx,org,false):'';
  }
  function fundraiserPanel(ctx,project) {
    return project?.id?ideaPanel(ctx,project,true):'';
  }
  function appealIdea(appeal) {
    const id=causes().find(o=>o.name===appeal?.organiser)?.id;
    if(!id)return '';
    return '<a class="gai-appeal-idea" href="'+routeLink(id,'action')+'">Find a way to help '+safe(appeal.organiser)+' with your time or skills</a>';
  }
  function spendingPanel(ctx,merchant,dept) {
    currentContext=ctx;
    const id=ctx.org?.id || '';
    const focus=supportedCause(id);
    const title=dept?.name ? dept.name+' at '+merchant.name : merchant.name;
    return '<section class="panel gai-inline gai-shop-check"><h2>AI purchase &amp; business check</h2><p>Check '+safe(title)+' against '+(focus.name?safe(focus.name):'a cause you support')+'.</p>'+
      '<div data-gai-record>'+policyNote(merchant,id?(focus.theme || 'unmatched'):'')+'</div>'+
      '<form class="gai-form gai-inline-form" data-gai-shop="'+safe(merchant.id)+'"><label>Cause to check<select name="focus">'+causeOptions(id)+'</select></label>'+
      '<label>Item, quantity or material<input name="basket" maxlength="600" placeholder="e.g. A wooden desk with no sourcing details"></label>'+
      '<label>Business claim <small>(optional)</small><input name="claim" maxlength="600" placeholder="Paste wording from the seller’s advert or policy"></label>'+
      '<button class="gai-submit" type="submit">Check for a clash</button></form><div data-gai-check-result aria-live="polite"></div></section>';
  }
  function workspace(){
    const spending=activeMode==='spending', selected=orgBy(activeId);
    return '<div class="gai-layout"><div class="gai-work">'+(spending?spendingForm():actionForm(selected))+
      '<div aria-live="polite" id="gai-results">'+(spending?basketResults():resultsHtml()+(draft.didMatch?campaignsHtml():''))+'</div></div>'+
      '<div class="gai-side">'+savedPanel()+
      '<details class="gai-panel gai-method"><summary>How the AI works</summary><p>Two small text classifiers run on this device. They learned from '+model.causes.examples+' labelled examples of interests and '+model.baskets.examples+' shopping descriptions. Project suggestions are ranked by topic, time, skills and programme area.</p><p>The spending model checks purchase descriptions and pasted company claims. Separately, linked retailer and regulator records give context for selected businesses. Check the source for its date and scope.</p></details></div></div>';
  }
  function render(ctx,id,mode) {
    currentContext=ctx;
    const nextMode=mode==='spending'?'spending':'action';
    const requestedId=orgBy(id)?.id || (/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id || '') ? id : '');
    const nextId=nextMode==='spending' ? requestedId : orgBy(id)?.id || '';
    const retailerId=(location.hash.split('/')[3]||'').trim();
    const entering=routeKey!==location.hash;
    if(entering){
      if(nextId!==activeId || nextMode!==activeMode) {
        draft.didCheck=false;
        draft.didMatch=Boolean(nextId);
        if(nextId!==activeId) draft.words='';
      }
      if(nextMode==='spending') {
        draft.focus=nextId;
        const nextMerchant=currentContext.merchants?.find(m=>m.id===retailerId)?.id || '';
        if(nextMerchant!==draft.merchant || nextId!==activeId) draft.didCheck=false;
        draft.merchant=nextMerchant;
      }
    }
    activeId=nextId; activeMode=nextMode; routeKey=location.hash;
    if(pendingStart){draft.words=pendingStart;pendingStart='';draft.didMatch=true;}
    if(window.GiveFunding?.ready) {
      Promise.resolve().then(()=>window.GiveFunding.ready()).then(()=>{
        const block=document.querySelector('#gai-results');
        if(block && activeMode==='action' && draft.didMatch) block.innerHTML=resultsHtml()+campaignsHtml();
        const select=document.querySelector('#gai-basket-form select[name=focus]');
        if(select && nextMode==='spending' && routeKey===location.hash && draft.focus===requestedId && requestedId && !orgBy(requestedId) && supportedCause(requestedId).name) {
          select.innerHTML=causeOptions(requestedId);
          if(draft.didCheck && block) block.innerHTML=basketResults();
        }
      }).catch(()=>{});
    }
    const spending=nextMode==='spending';
    return '<section class="page wrap gai-page"><header class="gai-intro"><h1>Your impact assistant</h1><p>Match your interests to a cause, save a practical next step or check a planned purchase.</p></header>'+
      '<nav class="gai-tabs" aria-label="Assistant tools"><a href="'+routeLink(nextId,'action')+'" '+(!spending?'aria-current="page"':'')+'>Find an action</a><a href="'+routeLink(nextId,'spending')+'" '+(spending?'aria-current="page"':'')+'>Check my spending</a></nav><div id="gai-workspace">'+workspace()+'</div></section>';
  }
  function readForm(form) {
    const data=new FormData(form);
    for(const name of ['words','skills','region','place','minutes','basket','claim','focus','merchant']){
      if(data.has(name)) draft[name]=String(data.get(name)).trim();
    }
  }
  function updateWorkspace(announce=false){
    const el=document.getElementById('gai-workspace');
    if(!el) return;
    el.innerHTML=workspace();
    if(announce){
      const heading=el.querySelector('#gai-results h2');
      if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'nearest'});}
    }
  }
  function start(text){
    pendingStart=String(text||'').trim().slice(0,480);
    if(location.hash==='#assistant' && currentContext) currentContext.refresh();
    else location.hash='assistant';
  }
  document.addEventListener('change', event=>{
    if(event.target.matches('[data-gai-mode]') && visibleIdeas) {
      ideaMode=event.target.value;
      const list=event.target.closest('.gai-ideas').querySelector('.gai-idea-list');
      list.innerHTML=visibleIdeas.shared ? fundraiserIdeas(visibleIdeas.item) : charityIdeas(visibleIdeas.item.id);
    }
    const form=event.target.closest('[data-gai-shop]');
    if(form && event.target.name==='focus'){
      const shop=currentContext.merchants.find(m=>m.id===form.dataset.gaiShop);
      const theme=supportedCause(event.target.value).theme;
      form.closest('.gai-shop-check').querySelector('[data-gai-record]').innerHTML=policyNote(shop,event.target.value ? theme || 'unmatched' : '');
      form.nextElementSibling.innerHTML='';
    }
  });
  document.addEventListener('submit', event=>{
    if(event.target.matches('[data-gai-shop]')) {
      event.preventDefault();
      const form=event.target, input=Object.fromEntries(new FormData(form)), shop=currentContext.merchants.find(m=>m.id===form.dataset.gaiShop);
      const result=form.nextElementSibling;
      result.innerHTML=spendingOutput(input,shop);
      const heading=result.querySelector('h2');heading.focus({preventScroll:true});heading.scrollIntoView({block:'nearest'});
      return;
    }
    if(!['gai-match-form','gai-basket-form'].includes(event.target.id)) return;
    event.preventDefault();readForm(event.target);
    if(activeMode==='spending') draft.didCheck=true; else draft.didMatch=true;
    updateWorkspace(true);
  });
  document.addEventListener('click', event=>{
    const button=event.target.closest('[data-gai]');
    if(!button || !currentContext) return;
    const kind=button.dataset.gai;
    if(kind==='example'){
      const form=button.closest('form');
      const field=form.querySelector('textarea');
      field.value=button.dataset.example||''; field.focus();
      return;
    }
    const actionId=button.dataset.id;
    const item=actions.find(x=>x.id===actionId) || scopedActions.get(actionId) || savedItem(getActions().find(row=>row.id===actionId));
    if(!item) return;
    const form=document.querySelector('#gai-workspace form');
    if(form) readForm(form);
    const rows=getActions();
    const row=rows.find(x=>x.id===item.id);
    if(kind==='save' && !row) rows.unshift({id:item.id,createdAt:Date.now(),completedAt:null,...(item.projectTitle?{item:{id:item.id,title:item.title,url:item.url,org:item.org,projectTitle:item.projectTitle}}:{})});
    if(kind==='remove' && row) rows.splice(rows.indexOf(row),1);
    if(kind==='complete' && row) row.completedAt=row.completedAt?null:Date.now();
    setActions(rows);updateWorkspace();
    if(button.closest('.gai-ideas')){
      const saved=kind==='save';
      button.dataset.gai=saved?'remove':'save';
      button.textContent=saved?'Remove from plan':'Save action';
    }
    const savedButton=Array.from(document.querySelectorAll('#gai-workspace [data-id]')).find(el=>el.dataset.id===item.id);
    (savedButton||document.querySelector('#gai-workspace button[type="submit"]'))?.focus({preventScroll:true});
    currentContext.notify(kind==='save'?'Action saved to your plan.':kind==='remove'?'Action removed.':row?.completedAt?'Action marked complete.':'Action marked open.');
  });
  window.GiveAI = {render,projectPanel,fundraiserPanel,appealIdea,spendingPanel,classify,completedActions,start};
})();
