(() => {
  "use strict";

  const logPrefix = "givebot.impact.action.v1.";
  const dayLength = 86400000;
  const localCalendar = new Intl.DateTimeFormat("en-GB", {timeZone:"Europe/London", year:"numeric", month:"2-digit", day:"2-digit"});
  const weekDate = new Intl.DateTimeFormat("en-GB", {timeZone:"UTC", day:"numeric", month:"short", year:"numeric"});
  const monthDate = new Intl.DateTimeFormat("en-GB", {timeZone:"UTC", month:"long", year:"numeric"});
  const money = n => new Intl.NumberFormat("en-GB", {style:"currency", currency:"GBP"}).format(n / 100);
  const number = n => new Intl.NumberFormat("en-GB", {maximumFractionDigits:2}).format(n);
  const labels = {
    donated: {label:"Personal donation", unit:"Amount you donated (£)", singular:"GBP donated", plural:"GBP donated", step:0.01},
    hours: {label:"Volunteering", unit:"Hours volunteered", singular:"hour", plural:"hours", step:0.01},
    trees: {label:"Tree planting", unit:"Trees planted", singular:"tree planted", plural:"trees planted", step:1},
    protected: {label:"Tree protection", unit:"Trees protected", singular:"tree protected", plural:"trees protected", step:1},
    reduced: {label:"Emissions reduced", unit:"Kilograms of CO₂e reduced", singular:"kg CO₂e reduced", plural:"kg CO₂e reduced", step:0.01},
    co2Kg: {label:"Emissions avoided", unit:"Kilograms of CO₂e avoided", singular:"kg CO₂e avoided", plural:"kg CO₂e avoided", step:0.01}
  };
  let cadence = "week", selected = "", causeFilter = "", lastSeenDay = "", ctx, loadingData = false;
  let fundingUnavailable = false, cashbackUnavailable = false;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
  const iso = d => d.toISOString().slice(0,10);
  const asUTC = date => new Date(date + "T00:00:00.000Z");

  function calendarDate(timestamp = Date.now()) {
    if (!Number.isFinite(timestamp) || !Number.isFinite(new Date(timestamp).valueOf())) return "";
    const parts = Object.fromEntries(localCalendar.formatToParts(timestamp).map(p => [p.type, p.value]));
    return parts.year + "-" + parts.month + "-" + parts.day;
  }

  function isDay(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const time = asUTC(value);
    return Number.isFinite(time.valueOf()) && iso(time) === value;
  }

  function periodOf(day, unit) {
    if (unit === "month") return day.slice(0,7) + "-01";
    const date = asUTC(day);
    return iso(new Date(date.valueOf() - ((date.getUTCDay() + 6) % 7) * dayLength));
  }

  function periodLabel(start, unit) {
    const first = asUTC(start);
    return unit === "month" ? monthDate.format(first) : weekDate.formatRange(first, new Date(first.valueOf() + 6 * dayLength));
  }

  function actionLogs() {
    const records = [];
    try {
      for (let n = 0; n < localStorage.length; n++) {
        const key = localStorage.key(n);
        if (!key?.startsWith(logPrefix)) continue;
        try {
          const r = JSON.parse(localStorage.getItem(key));
          if (r && key === logPrefix+r.id && Object.hasOwn(labels, r.type) && isDay(r.date) && Number.isFinite(r.quantity) && r.quantity > 0)
            records.push({...r, basis:r.basis === "estimate" ? "estimate" : r.basis === "record" ? "record" : "reported"});
        } catch { /* Skip an unreadable entry without hiding the remaining log. */ }
      }
    } catch { /* A disabled local store has no persistent activity log. */ }
    return records;
  }

  function activity() {
    const events = actionLogs().map(r => ({...r, local:true}));
    const cashback = window.WeAccount?.tokenEvents?.() || [];
    for (const r of cashback) {
      if (r.status === "refunded" || !Number.isSafeInteger(r.pence) || r.pence < 0) continue;
      events.push({id:"shop:"+r.id, date:calendarDate(r.at), type:r.sample===false?"partnerPence":"givingPence", quantity:r.pence, title:r.merchant, causeId:r.orgId, causeName:r.orgEn || r.orgName || ""});
    }
    for (const r of window.GiveFunding?.tokenData?.() || []) {
      if (!Number.isSafeInteger(r.amountPence) || r.amountPence <= 0) continue;
      events.push({id:"pledge:"+r.id, date:calendarDate(r.created), type:"pledgePence", quantity:r.amountPence, title:r.projectName || "Community project", causeId:r.projectId, causeName:r.projectName});
    }
    for (const r of window.GiveAI?.completedActions?.() || []) {
      events.push({id:"plan:"+r.id, date:calendarDate(r.completedAt), type:"completed", quantity:1, title:r.title || "Completed action", causeId:r.orgId});
    }
    const today = calendarDate();
    const byId = new Map(events.filter(r => r.date && r.date <= today).map(r=>[r.id,r]));
    return [...byId.values()].sort((a,b) => b.date.localeCompare(a.date) || String(a.id).localeCompare(String(b.id)));
  }

  function totals(events) {
    const result = {givingPence:0, partnerPence:0, pledgePence:0, hours:0, trees:0, protected:0, reduced:0, co2Kg:0, donated:0, completed:0, count:events.length, estimates:{}, counts:{}};
    for (const event of events) {
      const units = Math.round(event.quantity * 100);
      result[event.type] = (Math.round(result[event.type] * 100) + units) / 100;
      result.counts[event.type] = (result.counts[event.type] || 0) + 1;
      if (event.basis === "estimate") result.estimates[event.type] = (Math.round((result.estimates[event.type] || 0)*100)+units)/100;
    }
    return result;
  }

  function summary(unit = "month", day = calendarDate()) {
    const first = periodOf(day,unit);
    return totals(activity().filter(e => periodOf(e.date,unit) === first));
  }

  function causes(events) {
    const options = new Map((window.WE_ORGS || []).map(org=>[org.id,org.name]));
    for (const p of window.GiveFunding?.projects?.() || []) options.set(p.id,p.title);
    for (const event of events) {
      if (event.causeId && event.causeName && !options.has(event.causeId)) options.set(event.causeId,event.causeName);
    }
    return options;
  }

  function viewData() {
    const today = calendarDate(), current = periodOf(today,cadence), events=activity();
    if (lastSeenDay && lastSeenDay!==today && selected===periodOf(lastSeenDay,cadence)) selected=current;
    lastSeenDay=today;
    const known = new Set(events.map(e => periodOf(e.date,cadence)));
    const cursor = asUTC(current);
    for (let n=0; n<12; n++) {
      known.add(iso(cursor));
      if (cadence === "week") cursor.setUTCDate(cursor.getUTCDate()-7);
      else cursor.setUTCMonth(cursor.getUTCMonth()-1);
    }
    if (!known.has(selected)) selected = current;
    const causeOptions = causes(events);
    if (causeFilter && !causeOptions.has(causeFilter)) causeFilter = "";
    const rows = events.filter(e => periodOf(e.date,cadence) === selected && (!causeFilter || e.causeId === causeFilter));
    return {options:[...known].sort().reverse(), rows, facts:totals(rows), causeOptions, scope:causeOptions.get(causeFilter) || "All causes", label:periodLabel(selected,cadence)};
  }

  function pledgeText(f) {
    if (loadingData) return "Loading";
    if (fundingUnavailable || window.GiveFunding?.state?.()?.error) return "Unavailable";
    return money(f.pledgePence);
  }

  function cashbackText(f) {
    if (loadingData) return "Loading";
    if (cashbackUnavailable || window.WeAccount?.state?.()?.error) return "Unavailable";
    return money(f.givingPence);
  }

  function basisText(f, key) {
    if (!f.counts[key]) return "No entry";
    const estimate = f.estimates[key];
    if (!estimate) return "Reported";
    return estimate === f[key] ? "Estimated" : number(estimate) + " estimated";
  }

  function shareText(f, label, scope) {
    const value = (key, unit) => f.counts[key]
      ? number(f[key]) + " " + unit + " (" + basisText(f,key).toLowerCase() + ")"
      : unit + " · no entry";
    return ["Give Bot · " + (cadence === "week" ? "Weekly" : "Monthly") + " impact token", label + " · " + scope,
      "Personal donations reported: " + money(Math.round(f.donated*100)),
      "Sample cashback: " + cashbackText(f) + " · Sample pledges: " + pledgeText(f),
      ...(f.counts.partnerPence ? ["Retailer-confirmed cashback allocated: " + money(f.partnerPence) + " · payment to the cause unconfirmed"] : []),
      value("hours","hours volunteered"), value("trees","trees planted"), value("protected","trees protected"),
      value("reduced","kg CO₂e reduced"), value("co2Kg","kg CO₂e avoided"),
      f.completed + " action plan items marked complete.",
      "People log their own outcomes. Demo amounts represent no transfer of funds."].join("\n");
  }

  function tokenSVG(f, label, scope) {
    const period = cadence === "week" ? "Weekly" : "Monthly";
    const scopeLine = [...scope].length > 47 ? [...scope].slice(0,46).join("") + "…" : scope;
    const tile = (x,y,value,name,note) => {
      const size = Math.min(34,Math.round(180/Math.max(1,[...value].length*.62)));
      return `<text x="${x}" y="${y}" fill="#e1ecdf" font-size="16">${esc(name)}</text>
        <text x="${x}" y="${y+39}" font-size="${size}" font-weight="700">${esc(value)}</text>
        <text x="${x}" y="${y+62}" fill="#c2d9c7" font-size="14">${esc(note)}</text>`;
    };
    const outcome = (x,y,key,name) => tile(x,y,f.counts[key] ? number(f[key]) : "—",name,basisText(f,key));
    const height=f.counts.partnerPence ? 612 : 570;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="660" height="${height}" viewBox="0 0 660 ${height}" role="img" aria-label="${esc(period+" impact token. "+label+". "+scope)}">
      <title>${esc(period+" impact token · "+label)}</title><desc>${esc(shareText(f,label,scope))}</desc>
      <g font-family="Arial,Helvetica,sans-serif" fill="#fff">
        <rect width="660" height="${height}" rx="23" fill="#163e32"/>
        <path d="M495 0a165 165 0 0 0 165 156M516 0a144 144 0 0 0 144 134M538 0a121 121 0 0 0 122 111M560 0a100 100 0 0 0 100 88" fill="none" stroke="#5e8169" opacity=".48"/>
        <g fill="#dbef71"><circle cx="42" cy="38" r="4.5"/><circle cx="51" cy="29" r="4.5"/><path d="M38 51c0-8 6-13 15-15 0 9-4 15-15 15Z"/></g>
        <text x="65" y="47" font-size="25" font-weight="700">Give Bot</text>
        <text x="38" y="85" fill="#dbef71" font-size="17" font-weight="700">${period} impact token</text>
        <text x="37" y="125" font-size="${Math.min(37,Math.round(570/Math.max(label.length*.55,1)))}" font-weight="700" letter-spacing="-.8">${esc(label)}</text>
        <text x="39" y="154" font-size="18">${esc(scopeLine)}</text>
        <path d="M38 177H622M38 291H622M38 514H622" fill="none" stroke="#76927f" stroke-dasharray="3 6"/>
        ${tile(39,209,money(Math.round(f.donated*100)),"Personal gifts","Self-reported")}
        ${tile(240,209,cashbackText(f),"Shop cashback","Demo amount")}
        ${tile(443,209,pledgeText(f),"Project pledges","Demo amount")}
        ${outcome(39,329,"hours","Volunteering hours")}${outcome(240,329,"trees","Trees planted")}${outcome(443,329,"protected","Trees protected")}
        ${outcome(39,432,"reduced","kg CO₂e reduced")}${outcome(240,432,"co2Kg","kg CO₂e avoided")}
        ${tile(443,432,String(f.completed),"Plan actions done","Marked complete")}
        ${f.counts.partnerPence ? `<text x="39" y="547" font-size="16">Retailer allocated ${esc(money(f.partnerPence))} · payment to the cause unconfirmed</text>` : ""}
        <text x="39" y="${height-23}" font-size="15" fill="#dbe9dc">Personal activity log · Demo amounts represent no transfer of funds.</text>
      </g></svg>`;
  }

  function publicLink(input) {
    if (!input) return "";
    try {
      const url=new URL(input);
      return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
    } catch { return ""; }
  }

  function activityRow(row) {
    let amount, kind;
    if (row.type === "givingPence" || row.type === "pledgePence" || row.type === "partnerPence") {
      amount = money(row.quantity);
      kind = row.type === "partnerPence" ? "Retailer-confirmed allocation" : row.type === "givingPence" ? "Sample cashback" : "Sample pledge";
    } else if (row.type === "completed") {
      amount = "Completed"; kind = "Self-reported action";
    } else {
      const m = labels[row.type];
      amount = row.type === "donated" ? money(Math.round(row.quantity*100)) : number(row.quantity) + " " + (row.quantity === 1 ? m.singular : m.plural);
      kind = row.basis === "estimate" ? "Personal estimate" : row.basis === "record" ? "User-cited record" : "Self-reported";
    }
    const note = row.source || row.note;
    const url = publicLink(row.evidenceUrl);
    return `<li><span class="gt-activity-main"><strong>${esc(row.title || kind)}</strong><span>${esc(kind)} · ${weekDate.format(asUTC(row.date))}</span>
      ${row.causeName?`<small>${esc(row.causeName)}</small>`:""}${note?`<small>${esc(note)}</small>`:""}
      ${url?`<a class="gt-edit" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open source</a>`:""}
      ${row.local?`<button type="button" class="gt-edit" data-gt="edit" data-entry="${esc(row.id)}">Edit entry</button>`:""}</span><b>${esc(amount)}</b></li>`;
  }

  function workbench() {
    const v = viewData(), list = v.rows;
    const fundingError = fundingUnavailable || window.GiveFunding?.state?.()?.error;
    const cashbackError = cashbackUnavailable || window.WeAccount?.state?.()?.error;
    return `<div class="gt-controls"><div class="gt-toggle" role="group" aria-label="Token frequency">
      ${["week","month"].map(c=>`<button type="button" data-gt-cadence="${c}" aria-pressed="${cadence===c}">${c==="week"?"Weekly":"Monthly"}</button>`).join("")}</div>
      <div class="gt-filters"><label class="gt-period">Period <select data-gt-period>${v.options.map(v=>`<option value="${v}"${v===selected?" selected":""}>${esc(periodLabel(v,cadence))}</option>`).join("")}</select></label>
      <label class="gt-period">Cause <select data-gt-cause><option value="">All causes</option>${[...v.causeOptions].map(([id,name])=>`<option value="${esc(id)}"${id===causeFilter?" selected":""}>${esc(name)}</option>`).join("")}</select></label></div></div>
      ${fundingError||cashbackError?`<p class="gt-warning" role="status">Your ${fundingError && cashbackError ? "cashback and pledge" : fundingError ? "pledge" : "cashback"} records are unavailable. Other contributions are included on the token.</p>`:""}
      <div class="gt-grid"><section class="gt-card-pane" aria-label="Impact token">
        <div class="gt-card">${tokenSVG(v.facts,v.label,v.scope)}</div>
        <div class="gt-share"><button type="button" class="gt-primary" data-gt="share"${loadingData?" disabled":""}>Share token</button><button type="button" class="gt-secondary" data-gt="download"${loadingData?" disabled":""}>Download PNG</button><button type="button" class="gt-secondary" data-gt="copy"${loadingData?" disabled":""}>Copy summary</button></div>
        <p class="gt-fine">Your token shares the period, selected cause and totals. Source notes stay on this device.</p><div data-gt-copybox></div>
        <details class="gt-method"><summary>How the figures are counted</summary><p>Each log entry appears once per week and once per month. Sample cashback and pledges come from Give Bot activity. Add personal gifts, hours and outcomes from your own records. A source link records where a figure came from. Give Bot does not independently verify it.</p><p>Tree counts need a planting or protection record. Carbon figures need a calculation and baseline. Cash amounts do not generate environmental outcomes. Reduced emissions describe a change against a past baseline. Avoided emissions describe a comparison with an alternative scenario.</p><a href="https://ghgprotocol.org/sites/default/files/standards/ghg-protocol-revised.pdf" target="_blank" rel="noopener noreferrer">GHG Protocol · chapter 8</a></details>
      </section><section class="gt-records"><h2>Activity this ${cadence}</h2><p>${list.length?list.length+" "+(list.length===1?"entry":"entries")+" for this period.":"Your entries will appear here as you add them."}</p>
        ${list.length?`<ul class="gt-activity-list">${list.map(activityRow).join("")}</ul>`:`<div class="gt-empty"><span class="gt-empty-dot" aria-hidden="true">＋</span><strong>Start your record</strong><p>Log your time or another contribution, or try a cashback purchase.</p>
          <a href="#catalog">Explore UK shops</a></div>`}
        <button type="button" class="gt-secondary gt-log-action" data-gt="log">Log a contribution</button>
      </section></div>`;
  }

  function render(context, causeId) {
    ctx = context;
    if (causeId && causes(activity()).has(causeId)) causeFilter=causeId;
    if ((window.GiveFunding?.ready || window.WeAccount?.ready) && !loadingData) {
      loadingData = true;
      Promise.allSettled([
        Promise.resolve().then(()=>window.GiveFunding?.ready?.()),
        Promise.resolve().then(()=>window.WeAccount?.ready?.())
      ]).then(([funding, cashback]) => {
        fundingUnavailable = funding.status === "rejected";
        cashbackUnavailable = cashback.status === "rejected";
        loadingData = false;
        refresh();
      });
    }
    return `<section class="wrap page gt-page"><div class="page-title"><h1>Impact tokens</h1><p>Give Bot creates a weekly and monthly token from your activity. Choose a cause to share your giving, volunteering and environmental contributions.</p></div><div data-gt-board>${workbench()}</div></section>`;
  }

  function refresh() {
    const board = document.querySelector("[data-gt-board]");
    if (board) board.innerHTML = workbench();
  }

  function fieldHint(type) {
    const hints={
      donated:"Use a receipt or a giving record for money you personally transferred. Add only the amount you gave.",
      hours:"Use your shift length or timesheet. Enter hours as a decimal, such as 1.5 for 90 minutes.",
      trees:"State the number you personally planted and how you counted them. A project-wide total belongs in its own report.",
      protected:"Identify the trees, the protection activity and the count attributed to your contribution.",
      reduced:"Describe the original and new emissions, the period and your share of the difference in kg CO₂e.",
      co2Kg:"Describe what would otherwise have happened and cite the calculation for your share of avoided kg CO₂e."
    };
    return hints[type];
  }

  function basisOptions(kind, current) {
    const choices=[["reported","My own observation"],["record","From a record or report"]];
    if (kind !== "donated") choices.push(["estimate","An estimate or calculation"]);
    return choices.map(([id,name])=>`<option value="${id}"${id===current?" selected":""}>${name}</option>`).join("");
  }

  function openForm(entry) {
    const initial = entry?.date || (selected === periodOf(calendarDate(),cadence) ? calendarDate() : selected);
    const currentKind = entry?.type || "hours", rule = labels[currentKind];
    const options=causes(activity()), beneficiary=entry ? entry.causeId : causeFilter;
    ctx.modal(`<div class="dialog-body gt-dialog"><h2>${entry?"Edit contribution":"Log a contribution"}</h2><p>Add your share of an activity. Both tokens update when you save.</p>
      <form data-gt-form data-entry="${esc(entry?.id || crypto.randomUUID())}"><label>Contribution type<select name="kind">${Object.entries(labels).map(([k,v])=>`<option value="${k}"${k===currentKind?" selected":""}>${v.label}</option>`).join("")}</select></label>
      <label>Which cause did you support?<select name="causeId"><option value="">Another cause or general activity</option>${[...options].map(([id,name])=>`<option value="${esc(id)}"${id===beneficiary?" selected":""}>${esc(name)}</option>`).join("")}</select></label>
      <div class="gt-form-pair"><label><span data-gt-quantity>${rule.unit}</span><input type="number" name="quantity" inputmode="decimal" min="${rule.step}" step="${rule.step}" value="${esc(entry?.quantity || "")}" required></label>
      <label>Activity date<input type="date" name="day" value="${initial}" max="${calendarDate()}" required></label></div>
      <label>Project or activity<input name="title" type="text" maxlength="100" required value="${esc(entry?.title || "")}" placeholder="e.g. Community garden planting day"></label>
      <label>How did you get this figure?<select name="basis">${basisOptions(currentKind,entry?.basis || "reported")}</select></label>
      <label>Source or measurement note<textarea name="source" rows="2" maxlength="420" required aria-describedby="gt-note">${esc(entry?.source || "")}</textarea></label>
      <label>Evidence link (optional)<input type="url" name="evidenceUrl" placeholder="https://" maxlength="1000" value="${esc(publicLink(entry?.evidenceUrl))}"></label>
      <p id="gt-note" class="gt-fine">${fieldHint(currentKind)}</p><p class="gt-warning" role="alert" data-gt-error hidden></p>
      <div class="gt-share"><button type="submit" class="gt-primary">Save contribution</button><button type="button" class="gt-secondary" data-gt="cancel">Cancel</button></div></form></div>`);
  }

  function shareFallback(text) {
    const box = document.querySelector("[data-gt-copybox]");
    if (!box) return;
    box.innerHTML = '<label class="gt-copy-label">Select and copy your summary<textarea rows="5" readonly></textarea></label>';
    const field = box.querySelector("textarea");
    field.value = text; field.focus(); field.select();
  }

  async function pngToken(svg) {
    const source=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml;charset=utf-8"}));
    try {
      const image=new Image();
      image.src=source;
      await image.decode();
      const canvas=document.createElement("canvas");
      canvas.width=image.naturalWidth*2; canvas.height=image.naturalHeight*2;
      canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);
      return await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob ? resolve(blob) : reject(new Error("Image export failed.")),"image/png"));
    } finally { URL.revokeObjectURL(source); }
  }

  function download(blob, filename) {
    const url=URL.createObjectURL(blob), link=document.createElement("a");
    link.href=url; link.download=filename;
    document.body.appendChild(link); link.click(); link.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),60000);
  }

  document.addEventListener("click", async e => {
    const el = e.target.closest("[data-gt], [data-gt-cadence]");
    if (!el || !ctx) return;
    if (el.dataset.gtCadence) {
      const previous = selected, next = el.dataset.gtCadence;
      if(next === cadence) return;
      const today = calendarDate();
      const anchor = previous === periodOf(today,cadence) ? today : (viewData().rows[0]?.date || previous);
      cadence = next; selected = periodOf(anchor,next); refresh();
      document.querySelector('[data-gt-cadence="'+next+'"]')?.focus();
      return;
    }
    if (el.dataset.gt === "log") { openForm(); return; }
    if (el.dataset.gt === "edit") {
      const entry = actionLogs().find(record => record.id === el.dataset.entry);
      if (entry) openForm(entry); else refresh();
      return;
    }
    if (el.dataset.gt === "cancel") { ctx.close(); return; }
    const data = viewData();
    const str=shareText(data.facts,data.label,data.scope);
    if (el.dataset.gt === "copy") {
      try { await navigator.clipboard.writeText(str); ctx.notify("Summary copied."); } catch { shareFallback(str); }
    } else if (el.dataset.gt === "download" || el.dataset.gt === "share") {
      const stem=`give-bot-${cadence}-${selected}${causeFilter?"-"+causeFilter:""}`;
      const svg=tokenSVG(data.facts,data.label,data.scope);
      if (el.dataset.gt === "share") {
        if (!navigator.share) { shareFallback(str); ctx.notify("Copy the summary or download the PNG to share it."); return; }
        try {
          const payload={title:"Give Bot impact token",text:str};
          if (navigator.canShare && window.File) {
            const files=[new File([await pngToken(svg)],stem+".png",{type:"image/png"})];
            if (navigator.canShare({files})) payload.files=files;
          }
          await navigator.share(payload);
        } catch (err) { if (err.name !== "AbortError") shareFallback(str); }
      } else {
        try { download(await pngToken(svg),stem+".png"); }
        catch { download(new Blob([svg],{type:"image/svg+xml;charset=utf-8"}),stem+".svg");ctx.notify("Downloaded the accessible SVG version."); }
      }
    }
  });

  document.addEventListener("change",e => {
    if (e.target.matches("[data-gt-period]")) { selected=e.target.value;refresh();document.querySelector("[data-gt-period]")?.focus(); }
    if (e.target.matches("[data-gt-cause]")) { causeFilter=e.target.value;refresh();document.querySelector("[data-gt-cause]")?.focus(); }
    if (!e.target.matches("[data-gt-form] select[name=kind]")) return;
    const form = e.target.form, kind=e.target.value, rule=labels[kind];
    form.querySelector("[data-gt-quantity]").textContent=rule.unit;
    form.elements.quantity.step=String(rule.step); form.elements.quantity.min=String(rule.step);
    form.elements.basis.innerHTML=basisOptions(kind,form.elements.basis.value);
    form.querySelector("#gt-note").textContent=fieldHint(kind);
  });

  document.addEventListener("submit", e => {
    const form=e.target.closest("[data-gt-form]");
    if (!form || !ctx) return;
    e.preventDefault();
    const values = new FormData(form), type=String(values.get("kind")), date=String(values.get("day")), quantity=Number(values.get("quantity"));
    const title=String(values.get("title")||"").trim(), source=String(values.get("source")||"").trim(), error=form.querySelector("[data-gt-error]");
    const causeId=String(values.get("causeId")||""), causeName=causes(activity()).get(causeId)||"", basis=String(values.get("basis") || "reported");
    const rawLink=String(values.get("evidenceUrl") || "").trim(), evidenceUrl=publicLink(rawLink);
    const fail = msg => {error.textContent=msg;error.hidden=false;};
    if (!Object.hasOwn(labels,type) || !isDay(date) || date>calendarDate() || !Number.isFinite(quantity) || quantity<=0 || !Number.isSafeInteger(Math.round(quantity*100)) || Math.abs(Math.round(quantity*100)-quantity*100)>0.000001 || (labels[type].step===1 && !Number.isInteger(quantity))) {
      fail("Check the date and enter a positive quantity in the units shown."); return;
    }
    if (!title || !source || title.length>100 || source.length>420) { fail("Enter a project or activity and a source note."); return; }
    if (rawLink && (!evidenceUrl || rawLink.length>1000)) { fail("Enter an HTTPS evidence link without sign-in details."); return; }
    if ((causeId && !causeName) || !["estimate","reported","record"].includes(basis) || (type==="donated" && basis==="estimate")) { fail("Choose a listed cause and a valid measurement basis."); return; }
    const id=form.dataset.entry || crypto.randomUUID();
    if (actionLogs().some(r=>r.id!==id && r.date===date && r.type===type && r.quantity===quantity && (r.causeId||"")===causeId && String(r.title).trim().toLowerCase()===title.toLowerCase() && String(r.source).trim().toLowerCase()===source.toLowerCase())) {
      fail("This contribution is already logged. Edit the existing entry to update it."); return;
    }
    try {
      const entry={id,type,date,quantity,title,source,basis,causeId,causeName,evidenceUrl};
      localStorage.setItem(logPrefix+id,JSON.stringify(entry));
    } catch { fail("This browser could not save your activity. Allow local storage and try again."); return; }
    selected=periodOf(date,cadence); if(causeFilter)causeFilter=causeId; ctx.close(); refresh(); ctx.notify("Weekly and monthly tokens updated.");
    window.dispatchEvent(new Event("give-activity-changed"));
  });

  window.addEventListener("give-activity-changed", refresh);
  window.addEventListener("givebot:cashback", refresh);
  window.addEventListener("storage", refresh);
  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange",()=>{ if (!document.hidden) refresh(); });
  window.GiveTokens={render,summary};
})();
