(() => {
  "use strict";
  const categories = ["Food & community","Education","Environment","Housing","Wellbeing","Other"];
  const icons = {"Food & community":"food",Education:"book",Environment:"outdoor",Housing:"home",Wellbeing:"heart",Other:"users"};
  const examples = [
    {id:"template-pantry", title:"Oxford student pantry", groupName:"Student pantry group", location:"Oxford", category:"Food & community",goalPence:35000,
      description:"Set up a student-run pantry shelf for anyone who needs a meal between classes. The first round would cover cupboard staples, reusable storage tubs and labels.",action:"Offer a weekly collection slot or help run a pantry shift."},
    {id:"template-garden", title:"A pollinator patch for the neighbourhood", groupName:"Neighbourhood growing group",location:"Leeds",category:"Environment",goalPence:24000,
      description:"Turn a shared corner into a pollinator garden. The group would buy native seed, peat-free compost and basic hand tools, then look after the patch together.",action:"Bring a spare hand trowel or join the planting morning."}
  ];
  const preview = document.querySelector('meta[name="give-runtime"]')?.content === "demo";
  const storageKey = "givebot.funding.preview.v1";
  const escape = value => String(value ?? "").replace(/[&<>"']/g,ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
  const money = p => new Intl.NumberFormat("en-GB",{style:"currency",currency:"GBP",minimumFractionDigits:p%100 ? 2:0,maximumFractionDigits:2}).format((Number(p)||0)/100);
  const date = value => new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric"}).format(new Date(value));
  const formatNumber = amount => (amount/100).toFixed(2).replace(/\.00$/,"");
  const mode = preview ? "device preview" : "shared";
  let projects=[], pledges=[], loaded=false, loading=null, error="", currentCtx=null;
  let activeFilter="All", listVersion=0, fetchedAt=0;
  const detailCache=new Map(), detailRequests=new Map();
  const fileCache=new WeakMap(), formRequests=new WeakMap();
  function readLocal() {
    const raw=localStorage.getItem(storageKey);
    const data=raw ? JSON.parse(raw) : {};
    return {projects:Array.isArray(data.projects)?data.projects:[],pledges:Array.isArray(data.pledges)?data.pledges:[],entries:Array.isArray(data.entries)?data.entries:[]};
  }
  function localListing(data) {
    return {projects:data.projects.map(project=>{
      const gifts=data.pledges.filter(p=>p.projectId===project.id);
      const spending=data.entries.filter(e=>e.projectId===project.id&&e.kind==="spending");
      return {...project,mine:true,cashbackPence:window.WeAccount?.projectTotals?.()[project.id]?.pence || 0,raisedPence:gifts.reduce((sum,p)=>sum+p.amountPence,0),supporters:gifts.length?1:0,spentPence:spending.reduce((sum,e)=>sum+e.amountPence,0)};
    }),pledges:data.pledges};
  }
  async function request(path="", input) {
    const options=input ? {method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)} : {credentials:"same-origin",cache:"no-store"};
    const response=await fetch("/api/funding"+path,options);
    let data;
    try { data=await response.json(); } catch { throw Error("The project service is unavailable. Please try again."); }
    if(!response.ok) throw Error(data.error || "Project activity could not be loaded.");
    return data;
  }
  async function load(force=false) {
    if(loading) return loading;
    if(!force && (error || (loaded && Date.now()-fetchedAt<60000))) return;
    const initial=!loaded&&!error, oldError=error;
    const version=++listVersion;
    loading=(async()=>{
      try {
        const data=preview ? localListing(readLocal()) : await request();
        if(version!==listVersion) return;
        const changed=JSON.stringify(pledges)!==JSON.stringify(data.pledges);
        projects=data.projects;pledges=data.pledges;loaded=true;error="";fetchedAt=Date.now();
        if(changed||initial||oldError) window.dispatchEvent(new Event("give-activity-changed"));
      } catch(err) {error=preview?"Device preview storage is unavailable.":(err.message||"Could not load project activity.");if(initial||error!==oldError)window.dispatchEvent(new Event("give-activity-changed"));}
    })();
    try {await loading;} finally {loading=null;}
  }
  async function reload() {
    if (loading) await loading;
    await load(true);
  }
  function toPence(input,limit) {
    if(!/^\d+(?:\.\d{1,2})?$/.test(String(input))) throw Error("Enter a positive amount with up to two decimal places.");
    const [major,minor=""]=String(input).split(".");
    const result=Number(major)*100+Number(minor.padEnd(2,"0"));
    if(!Number.isSafeInteger(result)||result<1||result>limit) throw Error("Use a positive amount within the displayed limit.");
    return result;
  }
  function normalSource(source,required) {
    if(!source&&!required)return "";
    try{const url=new URL(source);if(url.protocol==="https:"&&!url.username&&!url.password)return url.href;}catch{}
    throw Error("Enter an HTTPS evidence link.");
  }
  async function mutate(path, input) {
    if(!preview) return request(path,input);
    // Separate tabs use a browser lock when available, just as D1 serialises hosted writes.
    const write=() => {
      const data=readLocal(), now=Date.now();
      if(!path){
        if(!data.projects.some(p=>p.id===input.id))data.projects.unshift({...input,mine:true,created:now});
      }else{
        const [,projectId,kind]=path.split("/"), project=data.projects.find(p=>p.id===projectId);
        if(!project)throw Error("Project not found.");
        if(kind==="logo"){
          if(input.logo!==project.logo && (input.previousRevision || null)!==(project.logoRevision || null))throw Error("The logo has changed. Refresh the project before updating it again.");
          project.logo=input.logo || "";
          project.logoRevision=input.logo ? input.id : null;
        }else if(kind==="pledges"){
          if(!data.pledges.some(p=>p.id===input.id))data.pledges.unshift({id:input.id,amountPence:input.amountPence,projectId,projectName:project.title,created:now});
        }else{
          if(!data.entries.some(e=>e.id===input.id))data.entries.unshift({...input,projectId,kind,created:now});
        }
      }
      try { localStorage.setItem(storageKey,JSON.stringify(data)); }
      catch { throw Error("This browser could not save the project. Check your available device storage and try again."); }
      return {id:input.id};
    };
    return navigator.locks ? navigator.locks.request(storageKey,write) : write();
  }
  function modeNote() { return preview ? '<p class="gf-preview">Device preview · Projects and pledges here are saved in this browser.</p>' : ""; }
  function badge(category) {return '<span class="gf-cat">'+escape(category)+'</span>';}
  function progress(p) {
    return '<progress aria-label="Sample pledges towards the goal" value="'+Math.min(p.raisedPence,p.goalPence)+'" max="'+p.goalPence+'"></progress>';
  }
  function organiserLogo(logo, name, iconName="users") {
    if (logo) return `<span class="gf-logo"><img src="${escape(logo)}" alt="${escape(name)} logo"></span>`;
    return `<span class="gf-logo gf-logo-empty" aria-hidden="true">${currentCtx.icon(iconName)}</span>`;
  }
  function officialAppeals() {
    const appeals=window.GiveOfficialAppeals || [];
    if(!appeals.length) return "";
    const cards=appeals.map(a=>`<article class="gf-card gf-appeal">
      <div class="gf-appeal-org">${organiserLogo(a.logo,a.organiser)}<small>${escape(a.organiser)}</small></div>
      <h3>${escape(a.title)}</h3><p>${escape(a.description)}</p>${window.GiveAI.appealIdea?.(a) || ""}
      <a class="gf-official-link" href="${escape(a.url)}" target="_blank" rel="noopener noreferrer">Visit official appeal</a></article>`).join("");
    return '<section class="gf-section"><h2>Official charity appeals</h2><p class="gf-muted">Visit the charity’s own appeal to give directly.</p><div class="gf-grid gf-appeals">'+cards+'</div></section>';
  }
  function card(p) {
    return `<a class="gf-card" href="#fundraiser/${escape(p.id)}">${organiserLogo(p.logo,p.groupName,icons[p.category])}${badge(p.category)}<h3>${escape(p.title)}</h3><small>${escape(p.groupName)} · ${escape(p.location)}</small><p>${escape(p.description)}</p>${progress(p)}<span class="gf-metric"><b>${money(p.raisedPence)}</b> of ${money(p.goalPence)} pledged</span></a>`;
  }
  function templateCard(p) {
    const media=window.GiveCollectionMedia.templates[p.id];
    return `<a class="gf-template gb-template-card" href="#fundraiser/${p.id}"><img src="${escape(media.photo)}" alt="" loading="lazy"><span><b>${escape(p.title)}</b><small>${escape(p.category)} · ${money(p.goalPence)} example goal</small></span></a>`;
  }
  function sectionHeader() {
    return '<div class="gf-intro"><div><h1>Fundraisers</h1><p>Give directly to a UK charity appeal or start a community project with a shared goal and sample pledges.</p></div><a class="primary" href="#fundraiser/new">Create a project</a></div>';
  }
  const refreshButton = '<button type="button" class="textbtn" data-gf-refresh>Refresh activity</button>';
  function list() {
    const choices=["All",...categories.filter(c=>projects.some(p=>p.category===c))];
    if(!choices.includes(activeFilter))activeFilter="All";
    const shown=projects.filter(p=>activeFilter==="All"||p.category===activeFilter);
    const pickers=choices.length>1 ? '<div class="gf-filters" aria-label="Filter projects">'+choices.map(c=>`<button type="button" data-gf-filter="${escape(c)}" aria-pressed="${c===activeFilter}">${escape(c)}</button>`).join("")+'</div>' : "";
    return sectionHeader()+modeNote()+officialAppeals()+
      '<section class="gf-section"><div class="gf-section-head"><h2>Open projects</h2>'+refreshButton+'</div>'+pickers+
      (shown.length ? '<div class="gf-grid">'+shown.map(card).join("")+'</div>' : '<div class="gf-empty"><h3>Start the first project</h3><p>Tell your community what you want to do, what it will cost and how people can help.</p><a class="textbtn" href="#fundraiser/new">Set up a project</a></div>')+
      '</section><section class="gf-section"><h2>Start with a template</h2><p class="gf-muted">Two example plans you can adapt for your own group.</p><div class="gf-template-grid">'+examples.map(templateCard).join("")+'</div></section>';
  }
  const back = '<a class="back" href="#fundraisers">All community projects</a>';
  function field(name,label,attrs="",value="") {return `<label class="gf-field"><span>${label}</span><input name="${name}" ${attrs} value="${escape(value)}"></label>`;}
  function area(name,label,min,max,value=""){return `<label class="gf-field"><span>${label}</span><textarea name="${name}" minlength="${min}" maxlength="${max}" rows="4" required>${escape(value)}</textarea></label>`;}
  const msg='<p class="gf-error" role="alert"></p>';
  function logoPicker(current="",name="") {
    return `<div class="gf-logo-picker"><label class="gf-field"><span>Organiser logo (optional)</span>
      <input type="file" name="logo" accept="image/png,image/jpeg,image/webp" data-gf-logo></label>
      <small>Choose a PNG, JPEG or WebP image of your group’s logo.</small>
      <div class="gf-logo-preview" data-gf-logo-preview aria-live="polite">${current ? organiserLogo(current,name) : ""}</div>
      ${current ? '<label class="gf-remove"><input type="checkbox" name="removeLogo" data-gf-remove> Remove current logo</label>' : ""}</div>`;
  }
  function prepareFile(file) {
    if(!fileCache.has(file))fileCache.set(file,Promise.resolve().then(()=>window.GiveLogos.prepare(file)));
    return fileCache.get(file);
  }
  function newProject(template) {
    const p=template||{};
    const media=template && window.GiveCollectionMedia.templates[p.id];
    const photo=media ? `<figure class="gb-template-figure"><img src="${escape(media.photo)}" alt="${escape(media.alt)}"><figcaption>Illustrative photograph · <a href="${escape(media.source)}" target="_blank" rel="noopener noreferrer">${escape(media.credit)}</a></figcaption></figure>` : "";
    return back+`<div class="page-title"><h1>${template?escape(p.title):"Create a community project"}</h1><p>${template?"Adapt this example for your own group. Its sample goal is "+money(p.goalPence)+".":"Your group can share a funding goal and invite sample pledges."}</p></div>`+photo+modeNote()+
    `<form class="gf-form gf-surface" data-gf-form="create">
      ${field("title","Project title",'required minlength="3" maxlength="80" autocomplete="off"',p.title)}
      <div class="gf-two">${field("groupName","Organising group",'required minlength="2" maxlength="80" placeholder="College, society or community group"',p.groupName)}${field("location","Town or neighbourhood",'required minlength="2" maxlength="80" placeholder="e.g. Oxford"',p.location)}</div>
      ${logoPicker()}
      <div class="gf-two"><label class="gf-field"><span>Project theme</span><select required name="category"><option value="">Choose a theme</option>${categories.map(c=>`<option${c===p.category?" selected":""}>${escape(c)}</option>`).join("")}</select></label>
      ${field("goal","Funding goal (£)",'type="number" inputmode="decimal" step="0.01" min="0.01" max="1000000" required placeholder="e.g. 350"',p.goalPence?formatNumber(p.goalPence):"")}</div>
      ${area("description","What will the group do with the funding?",15,1600,p.description)}
      ${field("action","How can people help beyond money?",'required minlength="3" maxlength="240" placeholder="e.g. Collect supplies on a Saturday"',p.action)}
      <p class="gf-note">${preview?"This is a device preview. Your project is saved only in this browser, so its link will not open for other people or on another device.":"Your project and organiser name will be visible to other people with access to Give Bot."} Pledges are illustrative and no payments are collected.</p>
      ${msg}<div class="action-row"><button type="submit" class="primary">Create project</button><a href="#fundraisers" class="secondary">Cancel</a></div></form>`+
      (template ? window.GiveAI.fundraiserPanel(currentCtx,p) : "");
  }
  function ownerForms(p) {
    return `<div class="gf-owner"><h2>Organiser tools</h2><details><summary>Manage organiser logo</summary>
      <form class="gf-form" data-gf-form="logo" data-project="${escape(p.id)}" data-revision="${escape(p.logoRevision || "")}">
      ${logoPicker(p.logo,p.groupName)}${msg}<button type="submit" class="secondary">Save logo</button></form></details>
      <details><summary>Post a progress update</summary><form class="gf-form" data-gf-form="updates" data-project="${escape(p.id)}">
      ${area("note","What has changed?",5,1400)}${field("source","Source link (optional)",'type="url" maxlength="1000" placeholder="https://"')}${msg}<button type="submit" class="secondary">Post update</button></form></details>
      <details><summary>Add sample spending</summary><form class="gf-form" data-gf-form="spending" data-project="${escape(p.id)}">
      ${field("amount","Amount (£)",'type="number" inputmode="decimal" min="0.01" max="1000000" step="0.01" required')}${area("note","What was the money used for?",5,1400)}
      ${field("source","Supporting evidence link",'type="url" maxlength="1000" required placeholder="https://"')}<small>Use an HTTPS link suitable for other visitors to view.</small>${msg}<button type="submit" class="secondary">Add spending entry</button></form></details></div>`;
  }
  function detailPage(p, entries) {
    const updates=entries.map(e=>`<article class="gf-entry"><div><b>${e.kind==="spending"?"Sample spending · "+money(e.amountPence):"Progress update"}</b><small>${date(e.created)}</small></div><p>${escape(e.note)}</p>${e.source ? `<a href="${escape(e.source)}" rel="noopener noreferrer" target="_blank" class="textbtn">View supporting source</a>`:""}${e.kind==="spending" && window.GiveEvidence?.communityReview ? window.GiveEvidence.communityReview(currentCtx,p,e) : ""}</article>`).join("");
    return back+`<div class="page-title gf-detail-heading">${organiserLogo(p.logo,p.groupName,icons[p.category])}<div>${badge(p.category)}<h1>${escape(p.title)}</h1><p>${escape(p.groupName)} · ${escape(p.location)}</p></div></div>`+modeNote()+
      `<div class="gf-detail"><div><section class="gf-surface"><h2>The project</h2><p class="gf-prose">${escape(p.description)}</p><h3>Another way to help</h3><p class="gf-prose">${escape(p.action)}</p>
      <button type="button" class="textbtn" data-gf-copy>${preview&&!p.template?"Copy link for this browser":"Copy project link"}</button><div class="action-row"><button type="button" class="secondary" data-give-campaign="${escape(p.id)}">Choose for cashback</button></div></section>
      ${window.GiveAI.fundraiserPanel(currentCtx,p)}
      ${window.GiveEvidence.fundraiserPanel(currentCtx,p,entries)}
      <section class="gf-surface"><div class="gf-section-head"><h2>Updates and spending</h2>${refreshButton}</div><p class="gf-muted">Entries come from the organising group. Open the supporting sources to review them.</p>
      ${updates || '<p class="gf-empty-note">The organiser has not added any entries yet.</p>'}${p.mine?ownerForms(p):""}</section></div>
      <aside class="gf-surface gf-pledge"><h2>Group funding goal</h2><div class="gf-total">${money(p.raisedPence)}</div><p>pledged towards ${money(p.goalPence)}</p>${progress(p)}
      <div class="gf-pair"><span>Supporters</span><b>${p.supporters}</b></div><div class="gf-pair"><span>Sample cashback allocated</span><b>${money(p.cashbackPence || 0)}</b></div><div class="gf-pair"><span>Reported sample spend</span><b>${money(p.spentPence)}</b></div>
      <form class="gf-form" data-gf-form="pledges" data-project="${escape(p.id)}">${field("amount","Your sample pledge (£)",'type="number" min="0.01" max="100000" step="0.01" inputmode="decimal" required',5)}<small>No money will be taken.</small>${msg}
      <button type="submit" class="primary">Record sample pledge</button></form></aside></div>`;
  }
  function unavailable(message) {return `<div class="gf-surface" role="alert"><h2>Project activity unavailable</h2><p>${escape(message)}</p><button class="secondary" data-gf-retry>Try again</button></div>`;}
  function detailLoad(id) {
    if(!detailRequests.has(id)){
      const job=(async()=>{
        if(preview){const data=readLocal(); const project=localListing(data).projects.find(p=>p.id===id);
          if(!project)throw Error("This project could not be found on this device.");return {project,entries:data.entries.filter(e=>e.projectId===id)};}
        return request("/"+encodeURIComponent(id));
      })().then(result=>detailCache.set(id,result),e=>detailCache.set(id,{error:e.message})).finally(()=>detailRequests.delete(id));
      detailRequests.set(id,job);
    }
    return detailRequests.get(id);
  }
  function render(ctx,id="") {
    currentCtx=ctx;
    let html;
    if(id==="new" || examples.some(p=>p.id===id)) html=newProject(examples.find(p=>p.id===id));
    else if(!loaded && !error) {
      html=(id ? "" : sectionHeader()+officialAppeals())+'<div role="status" class="gf-empty">Loading community projects…</div>';
      load().then(()=>refresh(id));
    }else if(error)html=(id ? "" : sectionHeader()+officialAppeals())+unavailable(error);
    else if(!id)html=list();
    else if(!detailCache.has(id)) {
      html='<div role="status" class="gf-empty">Loading project…</div>';
      detailLoad(id).then(()=>refresh(id));
    }else {
      const detail=detailCache.get(id); html=detail.error?back+unavailable(detail.error):detailPage(detail.project,detail.entries);
    }
    return `<section class="wrap page gf-page" data-gf-route="${escape(id)}">${html}</section>`;
  }
  function refresh(id) {
    const root=document.querySelector("[data-gf-route]");
    if(root && root.dataset.gfRoute === id && currentCtx) currentCtx.refresh();
  }
  document.addEventListener("click",async event=>{
    const button=event.target.closest("[data-gf-filter],[data-gf-retry],[data-gf-copy],[data-gf-refresh]");
    if(!button)return;
    const id=button.closest("[data-gf-route]")?.dataset.gfRoute || "";
    if(button.hasAttribute("data-gf-filter")){activeFilter=button.dataset.gfFilter;refresh(id);}
    else if(button.hasAttribute("data-gf-retry")){error="";detailCache.delete(id);loaded=false;currentCtx.refresh();}
    else if(button.hasAttribute("data-gf-refresh")){
      button.disabled=true;button.textContent="Refreshing…";
      await load(true);
      if(id){detailCache.delete(id);await detailLoad(id);}
      refresh(id);
    }
    else if(button.hasAttribute("data-gf-copy")){
      try{await navigator.clipboard.writeText(location.href);currentCtx.notify(preview&&!String(location.hash).includes("template-")?"Link copied. It opens this project only in this browser.":"Project link copied.");}
      catch{currentCtx.modal('<div class="dialog-body"><h2>Project link</h2>'+field("link","Copy this address","readonly",location.href)+'</div>');}
    }
  });
  document.addEventListener("change",async event=>{
    const picker=event.target.closest("[data-gf-logo],[data-gf-remove]");
    if(!picker)return;
    const form=picker.form, image=form.querySelector("[data-gf-logo]"), remove=form.querySelector("[data-gf-remove]");
    const slot=form.querySelector("[data-gf-logo-preview]"), box=form.querySelector(".gf-error");
    const existing=detailCache.get(form.dataset.project)?.project;
    if(picker===remove && remove.checked)image.value="";
    else if(picker===image && remove)remove.checked=false;
    const file=image.files?.[0];
    box.textContent="";
    slot.innerHTML="";
    if(!file){if(existing?.logo && !remove?.checked)slot.innerHTML=organiserLogo(existing.logo,existing.groupName);return;}
    try{
      const logo=await prepareFile(file);
      if(image.files[0]===file)slot.innerHTML=organiserLogo(logo,existing?.groupName||"Selected organiser");
    }catch(err){if(image.files[0]===file)box.textContent=err.message||"Choose a PNG, JPEG or WebP logo.";}
  });
  document.addEventListener("submit",async event=>{
    const form=event.target.closest("form[data-gf-form]");
    if(!form)return;
    event.preventDefault();
    const submit=form.querySelector('[type="submit"]');
    if(submit.disabled)return;
    const box=form.querySelector(".gf-error");box.textContent="";
    const fields=new FormData(form), get=k=>String(fields.get(k)||"").trim();
    const kind=form.dataset.gfForm, projectId=form.dataset.project || "";
    submit.disabled=true;
    try{
      let input;
      if(kind==="create")input={title:get("title"),groupName:get("groupName"),category:get("category"),location:get("location"),description:get("description"),action:get("action"),goalPence:toPence(get("goal"),100000000)};
      else if(kind==="logo")input={previousRevision:form.dataset.revision || null};
      else if(kind==="pledges")input={amountPence:toPence(get("amount"),10000000)};
      else input={note:get("note"),source:normalSource(get("source"),kind==="spending"),amountPence:kind==="spending"?toPence(get("amount"),100000000):0};
      // Browser constraints run before trimming, so a field of spaces can pass them.
      const needs=(key,min,label)=>{if(input[key].length<min)throw Error(label+" needs at least "+min+" characters.");};
      if(kind==="create"){needs("title",3,"Project title");needs("groupName",2,"Organising group");needs("location",2,"Town or neighbourhood");needs("description",15,"The funding description");needs("action",3,"The way people can help");if(!input.category)throw Error("Choose a project theme.");}
      else if(kind!=="logo" && kind!=="pledges")needs("note",5,kind==="spending"?"The spending description":"The update");
      if(kind==="logo" || kind==="create"){
        const file=form.querySelector("[data-gf-logo]").files?.[0];
        if(file)input.logo=await prepareFile(file);
        else if(kind==="logo" && fields.get("removeLogo"))input.logo=null;
        else if(kind==="logo")throw Error("Choose a logo image to save.");
      }
      const signature=JSON.stringify(input), previous=formRequests.get(form);
      const id=previous?.signature===signature ? previous.id : crypto.randomUUID();
      formRequests.set(form,{signature,id});
      input.id=id;
      const result=await mutate(kind==="create"?"":"/"+projectId+"/"+kind,input);
      const nextId=kind==="create"?result.id:projectId;
      detailCache.delete(nextId); await reload();
      if(kind==="create")currentCtx.go("fundraiser/"+nextId);
      else {await detailLoad(nextId);refresh(nextId);}
      currentCtx.notify(kind==="create"?"Project created.":kind==="pledges"?"Sample pledge recorded.":kind==="logo"?"Organiser logo updated.":"Project entry added.");
    }catch(err){box.textContent=err.message||"Could not save. Please retry.";}
    finally{submit.disabled=false;}
  });
  window.addEventListener("storage",async event=>{
    if(preview&&event.key===storageKey){detailCache.clear();await reload();const root=document.querySelector("[data-gf-route]");if(root)refresh(root.dataset.gfRoute);}
  });
  window.addEventListener("givebot:cashback",async()=>{
    if(!loaded)return;
    const root=document.querySelector("[data-gf-route]");
    detailCache.clear();await reload();if(root?.isConnected)refresh(root.dataset.gfRoute);
  });
  window.GiveFunding={render,ready:load,projects:()=>projects.map(p=>({...p})),getProject:id=>{const p=projects.find(item=>item.id===id);return p?{...p}:null;},tokenData:()=>pledges.map(p=>({...p})),state:()=>({mode,error,loaded,status:error?"error":loaded?"ready":"loading"})};
})();
