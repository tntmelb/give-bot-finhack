(function initGiveBot(){
"use strict";
const $ = selector => document.querySelector(selector);
const merchants = window.WE_MERCHANTS;
const orgs = window.WE_ORGS;
const departments = window.WE_BRANDS;
const featured = ["amazon", "adidas", "johnlewis", "argos", "boots", "marksandspencer", "very", "ebay", "etsy", "selfridges", "fenwick"];
const selectable = new Set(orgs.map(o => o.id));
const categories = {
  general: ["Bách hoá", "Department stores"], fashion: ["Thời trang", "Fashion"],
  beauty: ["Làm đẹp", "Beauty"], food: ["Ẩm thực", "Food & drink"],
  books: ["Sách", "Books"], electronics: ["Công nghệ", "Technology"],
  travel: ["Du lịch", "Travel"], other: ["Khác", "Other"],
  home: ["Nhà cửa", "Home & garden"], sports: ["Thể thao", "Sports & outdoors"]
};
const iconPaths = {
  home:"M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z",
  heart:"M20.8 4.9a5.4 5.4 0 0 0-7.6 0L12 6.1l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.5a5.4 5.4 0 0 0 0-7.6z",
  back:"m14 6-6 6 6 6", left:"m14 6-6 6 6 6", right:"m9 6 6 6-6 6", close:"m6 6 12 12M6 18 18 6",
  search:"M21 21l-4.5-4.5M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  user:"M12 13a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm-8 8c.6-4 3.6-6.2 8-6.2s7.4 2.2 8 6.2",
  bell:"M19 10a7 7 0 0 0-14 0c0 6-2 7-2 7h18s-2-1-2-7zm-10 10a3.4 3.4 0 0 0 6 0",
  bag:"M4 8h16l1 13H3L4 8zm4 0V6a4 4 0 1 1 8 0v2",
  users:"M9 12a3.8 3.8 0 1 0 0-7.6A3.8 3.8 0 0 0 9 12zm-7 8c0-4 3-6 7-6s7 2 7 6M16 4.8a3.7 3.7 0 0 1 0 7.2m2 2.5c2.7.4 4 2.3 4 5",
  check:"m4 12 5 5 11-11", info:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM12 11v6m0-10v.2",
  store:"M3 9l2-6h14l2 6M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 12v9h14v-9",
  external:"M14 3h7v7m0-7L10 14M10 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-5",
  book:"M12 5C9 3 5 3 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1zm0 0v15",
  tech:"M4 4h16v12H4zM1 19h22m-15 0h8",
  beauty:"M8 11h8v10H8zm1-1V6l5-4v8m-7 5h10",
  sport:"M4 7v10m4-13v16m8-16v16m4-13v10M2 12h20",
  gym:"M4 7v10m4-13v16m8-16v16m4-13v10M2 12h20",
  outdoor:"m2 20 8-15 5 10 3-5 5 10zm5-9 3 2 2-2",
  run:"M15 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM4 11l4-4 5 1 3 5h5m-7-5-4 7 5 3-1 4m-4-7-3 5H2",
  shoes:"M3 15V9l3 2c3 1 4-1 4-4l3 1 2 4 6 3v4H3zM3 16h18m-10-4 2-2m1 4 2-2",
  shirt:"m8 3-6 4 3 5 3-2v11h8V10l3 2 3-5-6-4c-1 4-7 4-8 0z",
  ball:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM8 11l4-3 4 3-2 5h-4zm4-3V3m4 8 5-2m-7 7 3 4m-7-4-3 4m1-9-5-2",
  food:"M5 3v5c0 3 5 3 5 0V3M7.5 3v18M17 3c-3 3-3 8 0 9h2V3h-1v18",
  plane:"m2 14 8-3 7-7c2-2 4-2 4 0s-5 7-7 9l-1 7-2 1-2-6-5 2z",
  grid:"M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  spark:"m12 2 2.3 6.1L20 10l-5.7 2-2.3 6-2.2-6L4 10l5.8-1.9zM20 15l.9 2.2L23 18l-2.1.8L20 21l-.9-2.2L17 18l2.1-.8z",
  token:"M5 3h14v11l-7 7-7-7zM9 9l2 2 4-4",
  insight:"M3 20h18M6 16v-6m5 6V5m5 11v-9",
  globe:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zm-20 0h20M12 2c-5 5-5 15 0 20 5-5 5-15 0-20z"
};
const categoryIcons={general:"store",fashion:"shirt",beauty:"beauty",food:"food",books:"book",electronics:"tech",travel:"plane",other:"grid",home:"home",sports:"sport"};
const escape = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
const icon = name => `<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"><path d="${iconPaths[name] || iconPaths.grid}"/></svg>`;
const memory = new Map();
function get(key,fallback) {
  if (memory.has(key)) return memory.get(key);
  try { return JSON.parse(localStorage.getItem("ws.ui."+key)) ?? fallback; } catch { return fallback; }
}
function put(key,value) {
  memory.set(key,value);
  try { localStorage.setItem("ws.ui."+key,JSON.stringify(value)); } catch {}
}
let vi=get("ukLanguage","en")==="vi", orgId=get("org",""), query="", cat="", visibleMerchants=24;
let pendingChoice=null, afterOrg=null, toastTimer;
const t=(v,e)=>vi?v:e;
const money=n=>new Intl.NumberFormat(vi?"vi-VN":"en-GB",{style:"currency",currency:"GBP"}).format(n||0);
const rate=r=>vi?String(r).replaceAll(".",","):String(r);
const merchant=id=>merchants.find(m=>m.id===id);
function findRecipient(id) {
  const charity=orgs.find(o=>o.id===id);
  if(charity) return charity;
  const project=window.GiveFunding?.getProject?.(id);
  return project && !project.example ? {id:project.id,name:project.title,project:[project.groupName,project.groupName],logo:project.logo,isCampaign:true} : null;
}
const org=()=>findRecipient(orgId);
const orgName=(o,short=false)=>!o?"":(short?(vi?o.shortNameVi:o.shortNameEn)||o.shortName:(vi?o.nameVi:o.nameEn)||o.name);
const categoryName=k=>t(...(categories[k]||categories.other));
const departmentName=b=>vi?b.nameVi||b.name:b.name;
function route(){try{return decodeURIComponent(location.hash.replace(/^#\/?/,""))||"home";}catch{return "home";}}
function go(next){close();if(route()===next){render();return;}location.hash=next;}
function setOrg(id){if(findRecipient(id)){orgId=id;put("org",id);}}
function recent(id){
  if(!merchant(id))return;
  const ids=get("recentUK",[]);
  put("recentUK",[id,...(Array.isArray(ids)?ids:[]).filter(i=>i!==id)].slice(0,8));
}
function logo(id){
  const label=escape(merchant(id)?.name||id);
  const media=window.GiveRetailMedia?.[id];
  if(media?.logo)return `<img class="uk-retailer-mark mark-${id}" src="${escape(media.logo)}" alt="${label}" decoding="async">`;
  return `<span class="mer-text">${label}</span>`;
}
function cover(id){
  const media=window.GiveRetailMedia?.[id];
  if(media?.photo)return `<img class="gb-shop-photo" src="${escape(media.photo)}" alt="" loading="lazy" decoding="async">`;
  return `<span class="gb-brand-cover">${logo(id)}</span>`;
}
function orgMark(o){
  if(o?.isCampaign) return o.logo
    ? '<img class="cause-logo" src="'+escape(o.logo)+'" alt="">'
    : '<span class="orgmark">'+icon('users')+'</span>';
  return '<img class="cause-logo" src="assets/uk/causes/'+o.id+'-logo.webp" alt="'+escape(o.name)+'">';
}
function orgImage(o){
  return `<span class="cause-visual cause-${o.id}"><img class="cause-photo" src="assets/uk/causes/${o.id}-photo.webp" alt="">
    <span class="cause-logo-plate">${orgMark(o)}</span></span>`;
}
function modal(html){
  const d=$("#dialog");
  $("#dialog-shell").innerHTML=`<button class="iconbtn dialog-close" data-close aria-label="${t("Đóng","Close")}">${icon("close")}</button>${html}`;
  d.setAttribute("aria-label",$("#dialog-shell h2, #dialog-shell h3")?.textContent||"Give Bot");
  if(!d.open)d.showModal();
  d.scrollTop=0;
}
function close(){if($("#dialog").open)$("#dialog").close();}
function notify(msg){
  const n=$("#toast");n.textContent=msg;n.className="show";clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{n.className="";},2900);
}
function selectOrg(callback){
  afterOrg=typeof callback==="function"?callback:null;pendingChoice=null;
  const campaigns=(window.GiveFunding?.projects?.()||[]).filter(p=>!p.example).map(p=>findRecipient(p.id)).filter(Boolean);
  const rows=[...orgs,...campaigns].map(o=>`<button data-pick="${o.id}">${orgMark(o)}<span class="org-choice-text"><b>${escape(orgName(o))}</b><small>${escape(t(...o.project))}</small></span>${icon(o.id===orgId?"check":"right")}</button>`);
  modal(`<div class="dialog-body"><div class="dialog-top"><h2>${t("Chọn tổ chức quyên góp","Choose a cause")}</h2></div><div class="pselect">${rows.join("")}</div></div>`);
}
function askPick(id){
  const o=findRecipient(id);
  if(!o)return;
  pendingChoice=id;
  modal(`<div class="dialog-body"><div class="dialog-top"><h2>${t("Xác nhận lựa chọn","Confirm your cause")}</h2></div>
    <div class="org-choice">${orgMark(o)}<div><strong>${escape(orgName(o))}</strong><div class="meta">${escape(t(...o.project))}</div></div></div>
    <p>${t("Các đơn hàng mẫu sẽ được ghi nhận cho tổ chức này.","Eligible cashback from your next recorded orders will be allocated to this cause.")}</p>
    <div class="action-row"><button class="primary" data-confirm-org>${t("Xác nhận","Confirm selection")}</button>
    <button class="secondary" data-reselect>${t("Chọn lại","Choose another")}</button></div></div>`);
}
function context(){return {get vi(){return vi;},get org(){return org();},t,icon,go,modal,close,notify,refresh:render,merchants,orgs,selectOrg,setOrg,recent,logo,cover,escape,orgMark,orgImage};}
const link=(r,cls,label)=>`<a class="${cls}" href="#${escape(r)}">${label}</a>`;
const brandLockup=()=>`<span class="gb-lockup"><img src="assets/givebot-mark.png" alt=""><strong>Give Bot</strong></span>`;
function navLink(r,label,active){return `<a href="#${r}" class="gb-nav-link ${active?"active":""}" ${active?'aria-current="page"':""}>${label}</a>`;}
function header(page){
  const shop=["catalog","merchant"].includes(page), causes=["organizations","org","community","insights","transparency"].includes(page);
  const funding=["fundraisers","fundraiser"].includes(page),impact=["tokens","profile","history"].includes(page);
  const nav=[["home",t("Tổng quan","Overview"),page==="home"],["catalog",t("Mua sắm","Shop"),shop],["organizations",t("Dự án","Causes"),causes],["fundraisers",t("Gây quỹ","Fundraisers"),funding],["tokens",t("Tác động","My impact"),impact]];
  $("#top").innerHTML=`<div class="wrap gb-top"><a href="#home" aria-label="Give Bot">${brandLockup()}</a>
  <nav class="gb-desktop-nav" aria-label="Main navigation">${nav.map(([r,n,a])=>navLink(r,n,a)).join("")}</nav>
  <span class="gb-top-actions"><a class="gb-ask" href="#assistant">${icon("spark")} ${t("Hỏi Give Bot","Ask Give Bot")}</a>
  <a class="gb-avatar" href="#profile" aria-label="Profile">${icon("user")}</a></span></div>`;
  $("#mobile-nav").setAttribute("aria-label",t("Điều hướng","App navigation"));
  $("#mobile-nav").innerHTML=nav.map(([r,n,a],i)=>`<a href="#${r}" class="${a?"active":""}" ${a?'aria-current="page"':""}>${icon(["home","bag","heart","users","token"][i])}${n}</a>`).join("");
  $("#footer").innerHTML=`<div class="foot wrap"><a href="#home" aria-label="Give Bot">${brandLockup()}</a>
    <div class="foot-links">${link("about","",t("Giới thiệu","About Give Bot"))}${link("insights","",t("Bằng chứng","Evidence lab"))}${link("transparency","",t("Minh bạch","Giving ledger"))}${link("notifications","",t("Thông báo","Notifications"))}<button data-guide="mobile">${t("Di động","Mobile app")}</button><button data-language-menu aria-label="Language">${vi?"Tiếng Việt":"English (UK)"}</button></div></div>`;
  $("#skip").textContent=t("Đến nội dung chính","Skip to content");
}
function languageMenu(){
  modal(`<div class="dialog-body"><h2>${t("Ngôn ngữ","Language")}</h2><div class="pselect">
    <button data-lang-choice="en">English (UK) ${vi?"":icon("check")}</button>
    <button data-lang-choice="vi" lang="vi">Tiếng Việt ${vi?icon("check"):""}</button></div></div>`);
}

function hero(){
  return `<section class="gb-hero" aria-label="Give Bot personal impact assistant">
    <img src="assets/givebot-hero.webp" alt="" fetchpriority="high">
    <div class="gb-hero-copy"><span class="gb-eyebrow">${icon("spark")} ${t("Trợ lý tác động cá nhân","Your personal impact assistant")}</span>
    <h1>${t("Để tiền của bạn tạo nên <em>điều ý nghĩa.</em>","Make your money<br>work for <em>what<br>matters to you.</em>")}</h1>
    <p>${t("Tìm dự án phù hợp với bạn, dùng hoàn tiền để quyên góp và khám phá cách đóng góp thời gian hoặc kỹ năng.","Find a cause you care about, give through shopping, or put your time and skills to work.")}</p>
    <div class="gb-hero-actions">${link("assistant","gb-primary",icon("spark")+" "+t("Hỏi Give Bot","Ask Give Bot"))}${link("organizations","gb-ghost",t("Khám phá dự án","Explore causes"))}</div></div></section>`;
}
function pathways(compact=false){
  const current=org();
  const charity=selectable.has(current?.id)?current.id:"catch22";
  const charityName=orgs.find(o=>o.id===charity).name;
  const tiles=[
    ["insights","insight",t("Điểm bằng chứng tác động","Explore impact scores"),t("Xem kết quả và căn cứ của điểm AI.","See reported outcomes and what goes into each AI-assisted score.")],
    ["assistant","users",t("Tìm cách đóng góp","Find a way to help"),t("Tìm ý tưởng cho thời gian và kỹ năng của bạn.","Find ideas for your time, skills or local business connections.")],
    ["assistant/"+(current?.id||"all")+"/spending","bag",t("Kiểm tra một giao dịch","Check a purchase"),t("So sánh sản phẩm và thông tin từ nhà bán lẻ với mục tiêu của bạn.","Check a product or retailer claim against a cause you support.")],
    ["tokens","token",t("Thẻ tác động của tôi","Share an impact token"),t("Ghi nhận tiền, thời gian, cây xanh và CO₂e.","Share weekly or monthly totals for money, time, trees and CO₂e.")],
    ["insights/"+charity+"/compare","globe",t("So sánh dự án quốc tế","Compare projects abroad"),t("Xem dự án tương đồng với ","See which overseas project is closest to ")+charityName+"."],
    ["insights/"+charity+"/verify","check",t("Kiểm tra bằng chứng chi tiêu","Check spending evidence"),t("Đối chiếu một tuyên bố với hồ sơ công khai.","Test a spending claim against a source and the reported figures.")]
  ];
  return `<section class="gb-toolset${compact?" gb-toolset-secondary":""}" aria-label="${t("Công cụ Give Bot","Give Bot tools")}"><h2>${t("Công cụ của Give Bot","Give Bot tools")}</h2><div class="gb-pathways">${tiles.map(([r,i,n,d])=>`<a href="#${r}"><span class="gb-path-icon">${icon(i)}</span><span><b>${n}</b><small>${d}</small></span></a>`).join("")}</div>${GiveEvidence.methodologyCard()}</section>`;
}
function projectHighlights(){
  const list=["catch22","foodcycle","woodlandtrust"].map(id=>orgs.find(o=>o.id===id)).filter(Boolean);
  return `<section class="home-section gb-featured-projects"><div class="section-heading"><div><h2>${t("Dự án đáng khám phá","Causes to explore")}</h2></div>${link("organizations","textbtn",t("Tất cả dự án","View all causes"))}</div>
    <div class="gb-cause-grid">${list.map(o=>`<a class="gb-cause-tile" href="#org/${o.id}">${orgImage(o)}<div><small>${escape(t(...o.category))}</small><h3>${escape(t(...o.project))}</h3><span>${escape(o.name)} · ${escape(t(...o.area))}</span></div></a>`).join("")}</div></section>`;
}
function featureCard(m){
  const label=escape(m.name),id=m.id;
  return `<article class="feature uk-feature"><a class="feature-cover" href="#merchant/${id}" aria-label="${label}">${cover(id)}${window.GiveRetailMedia?.[id]?.photo?'<span class="uk-logo-badge">'+logo(id)+'</span>':""}</a>
    <div class="uk-feature-copy">
      <div class="uk-card-title"><a href="#merchant/${id}">${label}</a></div>
      <div class="uk-card-category">${categoryName(m.category)}</div>
      <div class="uk-rate"><span>${icon("heart")}${t("Tỷ lệ mẫu","Demo rate")}</span><b>${escape(rate(m.rate))}</b></div>
      ${link("merchant/"+id,"shopbtn",t("Xem cửa hàng","View shop"))}
    </div></article>`;
}
function rail(id,content,label,brand=false){
  return `<div class="railwrap"><div class="rail ${brand?"brand-rail":""}" id="rail-${id}" aria-label="${escape(label)}">${content}</div>
    <button class="rail-control prev" data-rail="${id}" data-dir="-1" aria-label="${t("Trước","Previous")} · ${escape(label)}" hidden>${icon("left")}</button>
    <button class="rail-control next" data-rail="${id}" data-dir="1" aria-label="${t("Tiếp","Next")} · ${escape(label)}" hidden>${icon("right")}</button></div>`;
}
function syncRail(el){
  const parent=el?.parentElement,prev=parent?.querySelector(".prev"),next=parent?.querySelector(".next");
  if(!prev||!next)return;
  prev.hidden=el.scrollLeft<=2;next.hidden=el.scrollLeft+el.clientWidth>=el.scrollWidth-3;
}
function departmentSection(id){
  const m=merchant(id);
  const cards=departments[id].map((b,n)=>{
    const media=window.GiveCollectionMedia?.[id]?.[n];
    return `<a class="brand-card uk-dept gb-dept-card" href="#merchant/${id}/${n}">
      ${media ? `<img src="${escape(media.photo)}" alt="" loading="lazy" decoding="async">` : ""}
      <span class="gb-dept-text"><strong>${escape(departmentName(b))}</strong>
      <small>${t("Tỷ lệ mẫu","Demo rate")} ${escape(rate(b.rate))}</small></span></a>`;
  }).join("");
  return `<section class="home-section uk-department-section"><div class="section-heading"><div class="uk-section-title">
    <span class="uk-deptmark">${logo(id)}</span><h2>${escape(m.name)} ${t("· Ngành hàng","departments")}</h2></div>
    ${link("merchant/"+id,"textbtn",t("Xem cửa hàng","View shop"))}</div>${rail("dept-"+id,cards,m.name,true)}</section>`;
}
function causesSection(){
  const tiles=orgs.map(o=>`<a class="cause-shortcut" href="#org/${o.id}"><span>${orgMark(o)}</span>
    <b>${escape(t(...o.project))}</b></a>`).join("");
  return `<section class="home-section"><div class="section-heading"><h2>${t("Các dự án từ thiện tại Anh","UK charity projects")}</h2>
    ${link("organizations","textbtn",t("Tất cả dự án","View all projects"))}</div>${rail("causes",tiles,t("Các dự án từ thiện tại Anh","UK charity projects"))}</section>`;
}
function recentSection(){
  const saved=get("recentUK",[]),list=Array.isArray(saved)?saved.map(merchant).filter(Boolean):[];
  if(!list.length)return "";
  const cards=list.map(m=>`<a class="compact-tile" href="#merchant/${m.id}"><span class="uk-recent-name">${escape(m.name)}</span><span class="quick-bottom">${escape(rate(m.rate))} · ${t("Tỷ lệ mẫu","Demo rate")}</span></a>`).join("");
  return `<section class="home-section"><div class="section-heading"><h2>${t("Xem gần đây","Recently viewed")}</h2></div><div class="rail uk-recent">${cards}</div></section>`;
}
function home(){
  const chips=Object.entries(categories).filter(([k])=>merchants.some(m=>m.category===k)).map(([k,v])=>`<button class="chip" data-browse-cat="${k}">${icon(categoryIcons[k])}${t(...v)}</button>`).join("");
  return `<div class="wrap home"><div id="hero">${hero()}</div>${pathways()}${projectHighlights()}
    <section class="home-section uk-featured"><div class="section-heading"><h2>${t("Cửa hàng nổi bật tại Anh","Featured UK shops")}</h2>
    ${link("catalog","textbtn",t("Tất cả cửa hàng","View all shops"))}</div>
    ${rail("featured",featured.map(id=>featureCard(merchant(id))).join(""),t("Cửa hàng nổi bật","Featured UK shops"))}</section>
    ${departmentSection("amazon")}${departmentSection("adidas")}
    <section class="home-section"><div class="section-heading"><h2>${t("Danh mục","Shop by category")}</h2></div><div class="home-categories">${chips}</div></section>
    ${recentSection()}</div>`;
}
const normalized=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[đĐ]/g,"d").toLowerCase().trim();
function filtered(){
  const term=normalized(query);
  return merchants.filter(m=>(!cat||m.category===cat)&&(!term||normalized(m.name+" "+categoryName(m.category)+" "+(vi?m.blurbVi:m.blurbEn)).includes(term)));
}
function catalogResults(){
  const list=filtered();
  const empty=`<div class="empty"><p>${t("Không tìm thấy cửa hàng phù hợp.","No shops match your search.")}</p><button class="textbtn" data-clear>${t("Xóa bộ lọc","Clear filters")}</button></div>`;
  const more=list.length>visibleMerchants?`<div class="more-merchants"><button class="secondary" data-load-merchants>${t("Xem thêm cửa hàng","Show more shops")}</button></div>`:"";
  return `<div class="catalog-count">${list.length} ${t("cửa hàng","shops")}</div>${list.length?`<div class="shop-grid">${list.slice(0,visibleMerchants).map(featureCard).join("")}</div>${more}`:empty}`;
}
function catalog(){
  const options=[["",t("Tất cả","All")],...Object.keys(categories).filter(k=>merchants.some(m=>m.category===k)).map(k=>[k,categoryName(k)])];
  return `<div class="wrap page">${link("home","back",icon("back")+t("Trang chủ","Home"))}
    <div class="page-title"><h1>${t("Cửa hàng tại Anh","UK shop directory")}</h1><p>${t("Khám phá cửa hàng và thử quyên góp bằng bảng Anh. Tỷ lệ được dùng để minh hoạ.","Find a retailer and try a sample order in pounds. The rates are illustrative.")}</p></div>
    <label class="page-search">${icon("search")}<input id="catalog-search" type="search" value="${escape(query)}" maxlength="100" aria-label="${t("Tìm cửa hàng","Search UK shops")}" placeholder="${t("Tên cửa hàng hoặc sản phẩm","Shop name or product")}"></label>
    <div class="filters">${options.map(([id,label])=>`<button class="chip ${cat===id?"active":""}" aria-pressed="${cat===id}" data-cat="${id}">${label}</button>`).join("")}</div>
    <div id="catalog-results">${catalogResults()}</div></div>`;
}
function steps(){
  const copy=[
    [t("Chọn tổ chức","Choose a cause"),t("Tìm một dự án tại Anh và chọn tổ chức thực hiện.","Explore a UK project and choose the charity behind it.")],
    [t("Khám phá cửa hàng tại Anh","Explore UK shops"),t("Xem cửa hàng và ngành hàng, rồi truy cập trang chính thức của cửa hàng.","Browse shops and departments, then visit a retailer’s UK website.")],
    [t("Thử đơn hàng mẫu","Try a sample order"),t("Nhập giá trị đơn hàng bằng bảng Anh để xem khoản quyên góp mẫu trong lịch sử.","Enter a basket value in pounds and follow the sample donation in your history.")]
  ];
  return `<ol class="step-list">${copy.map(([title,body])=>`<li><div><b>${title}</b><p>${body}</p></div></li>`).join("")}</ol>`;
}
function guide(mobile=false){
  modal(`<div class="dialog-body"><h2>${mobile?t("Give Bot trên điện thoại","Give Bot on mobile"):t("Cách hoạt động","How it works")}</h2>
    ${mobile?`<figure class="qr-card"><img src="assets/mobile-link.png" alt="${t("Mã QR mở ứng dụng","QR code for the UK app")}"><figcaption>${t("Quét để mở Give Bot trên điện thoại.","Scan to open Give Bot on your phone.")}</figcaption></figure>`:""}
    ${steps()}<div class="action-row">${link("organizations","primary",t("Chọn tổ chức","Choose a cause"))}${link("catalog","secondary",t("Xem cửa hàng","Browse UK shops"))}</div></div>`);
}
function about(){
  return `<div class="wrap page">${link("home","back",icon("back")+t("Trang chủ","Home"))}
    <div class="page-title"><h1>${t("Về Give Bot","About Give Bot")}</h1></div>
    <div class="two-col"><div class="panel"><h2>${t("Sứ mệnh","Our mission")}</h2>
    <p>${t("Khám phá cách mua sắm có thể gắn với hoạt động thiện nguyện. Chọn một dự án tại Anh, tìm cửa hàng và thử một đơn mẫu bằng bảng Anh.", "Give Bot makes giving accessible through everyday spending, community projects and practical action. Find a project that matches your values, see the evidence behind it and decide how you want to help.")}</p>
    ${steps()}<div class="action-row">${link("catalog","primary",t("Xem cửa hàng","Browse UK shops"))}${link("organizations","secondary",t("Chọn tổ chức","Choose a cause"))}</div></div>
    <aside><div class="panel org-cover-panel">${orgImage(orgs[0])}
    <div class="panel-pad"><h2>${t("Các tổ chức đứng sau dự án", "The charities behind the projects")}</h2>
    <p>${t("Gặp gỡ các tổ chức mang đến bữa ăn cộng đồng, sách cho trẻ nhỏ, cây xanh, tư vấn nhà ở và hỗ trợ gia đình.", "Meet the people organising community meals, sharing books with new parents, planting trees and helping families find advice.")}</p>
    <a class="textbtn" href="#organizations">${t("Khám phá các dự án","Explore UK charity projects")}</a></div></div></aside></div>${GiveEvidence.methodologyCard()}</div>`;
}

function notFound(){return `<div class="wrap page"><div class="panel"><h1>${t("Không tìm thấy trang","Page not found")}</h1><div class="action-row">${link("catalog","primary",t("Xem cửa hàng tại Anh","Browse UK shops"))}</div></div></div>`;}
function render(){
  const [page,id,sub]=route().split("/"),c=context();
  document.documentElement.lang=vi?"vi":"en-GB";
  header(page);
  let html;
  switch(page){
    case "home":html=home();break;
    case "catalog":html=catalog();break;
    case "about":html=about();break;
    case "assistant":html=GiveAI.render(c,id,sub)+'<div class="wrap">'+pathways(true)+'</div>';break;
    case "fundraisers":html=GiveFunding.render(c);break;
    case "fundraiser":html=GiveFunding.render(c,id);break;
    case "tokens":html=GiveTokens.render(c,id);break;
    case "insights":html=GiveEvidence.render(c,id);break;
    case "campaign":case "transparency":html=WeTransparency.render(c);break;
    case "merchant":{
      // Preserve links to the original featured storefront slots without relabelling any existing order.
      const equivalents={shopee:"amazon",bitis:"adidas",lazada:"johnlewis",tiki:"argos",sendo:"boots"};
      const m=merchant(id)||merchant(equivalents[id]);
      if(!m){html=notFound();break;}
      if(m.id!==id)history.replaceState(null,"","#merchant/"+m.id);
      const b=sub!==undefined&&m.id===id?(departments[id]?.[Number(sub)]||departments[id]?.find(b=>b.name===sub)):null;
      html=WeMerchant.render(c,m,b);break;
    }
    case "organizations":html=WeOrg.list(c);break;
    case "org":{
      if(selectable.has(id)) html=WeOrg.detail(c,id);
      else {history.replaceState(null,"","#organizations");html=WeOrg.list(c);}
      break;
    }
    case "community":html=`<div class="wrap page">${WeAccount.renderCommunity(c)}</div>`;break;
    case "history":case "profile":case "notifications":{
      const fn={history:"renderHistory",profile:"renderProfile",notifications:"renderNotifications"}[page];
      html=`<div class="wrap page">${WeAccount[fn](c)}</div>`;break;
    }
    default:html=notFound();
  }
  $("#main").innerHTML=html;
  document.title=(page==="home"?t("Tổng quan","Overview"):document.querySelector("main h1")?.textContent||"Give Bot")+" · Give Bot";
  document.querySelectorAll(".rail").forEach(el=>{syncRail(el);el.addEventListener("scroll",()=>syncRail(el),{passive:true});});
}
function headResults(input){
  const pop=input.form.querySelector(".searchpop"),term=normalized(input.value);
  if(!term){pop.replaceChildren();return;}
  const hits=merchants.filter(m=>normalized(m.name).includes(term)).slice(0,5);
  const depts=Object.entries(departments).flatMap(([id,items])=>items.map((b,i)=>({...b,id,i}))).filter(b=>normalized(departmentName(b)).includes(term)).slice(0,3);
  pop.innerHTML=hits.map(m=>`<button type="button" data-go="merchant/${m.id}"><b>${escape(m.name)}</b><small>${t("Tỷ lệ mẫu","Demo")} ${rate(m.rate)}</small></button>`).join("")+
    depts.map(b=>`<button type="button" data-go="merchant/${b.id}/${b.i}"><b>${escape(departmentName(b))}</b><small>${escape(merchant(b.id).name)}</small></button>`).join("")||
    `<div class="noresult">${t("Không tìm thấy cửa hàng","No matching shops")}</div>`;
}
document.addEventListener("submit",e=>{
  if(e.target.id!=="head-search")return;
  e.preventDefault();
  const suggestion=e.target.querySelector(".searchpop button"),term=e.target.querySelector("input").value.trim();
  if(suggestion&&term){go(suggestion.dataset.go);return;}
  query=term;cat="";visibleMerchants=24;go("catalog");
});
document.addEventListener("input",e=>{
  if(e.target.id==="catalog-search"){query=e.target.value;visibleMerchants=24;$("#catalog-results").innerHTML=catalogResults();}
  if(e.target.matches("#head-search input"))headResults(e.target);
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelector(".searchpop")?.replaceChildren();});
document.addEventListener("click",e=>{
  if(!e.target.closest("#head-search"))document.querySelector(".searchpop")?.replaceChildren();
  if(e.target===$("#dialog")){
    const r=e.target.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
    return;
  }
  const el=e.target.closest("a,button");
  if(!el)return;
  const d=el.dataset;
  if(el.id==="skip"){e.preventDefault();$("#main").focus();return;}
  if(el.matches("a[href^='#']")){
    close();
    if(el.hash==="#catalog"){query="";cat="";visibleMerchants=24;}
    if(el.hash==="#"+route())render();
    return;
  }
  if("close" in d){close();return;}
  if(d.go){go(d.go);return;}
  if("languageMenu" in d){languageMenu();return;}
  if(d.langChoice){
    vi=d.langChoice==="vi";put("ukLanguage",vi?"vi":"en");close();render();return;
  }
  if(d.rail){
    const rr=$("#rail-"+d.rail);
    rr?.scrollBy({left:Number(d.dir)*rr.clientWidth*.82,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});return;
  }
  if(d.guide){guide(d.guide==="mobile");return;}
  if(d.giveCampaign){afterOrg=null;askPick(d.giveCampaign);return;}
  if(d.featuredCharity){afterOrg=null;askPick(d.featuredCharity);return;}
  if(d.pick){askPick(d.pick);return;}
  if("reselect" in d){selectOrg(afterOrg);return;}
  if("confirmOrg" in d&&pendingChoice){
    setOrg(pendingChoice);const cb=afterOrg;afterOrg=null;pendingChoice=null;close();render();
    if(cb)cb(org());else notify(t("Đã chọn tổ chức.","Cause selected."));return;
  }
  if("loadMerchants" in d){visibleMerchants+=24;$("#catalog-results").innerHTML=catalogResults();return;}
  if("cat" in d){visibleMerchants=24;cat=d.cat;render();return;}
  if(d.browseCat){visibleMerchants=24;cat=d.browseCat;query="";go("catalog");return;}
  if("clear" in d){cat="";query="";render();}
});
function focusEvidenceTool(){
  const [page,,section]=route().split("/");
  if(page!=="insights" || !["compare","verify"].includes(section))return false;
  const target=document.getElementById("ev-"+section);
  if(!target)return false;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:"start"});
  return true;
}
window.addEventListener("hashchange",()=>{
  close();render();
  if(!focusEvidenceTool()){window.scrollTo(0,0);$("#main").focus({preventScroll:true});}
});
Promise.resolve(GiveFunding.ready()).then(()=>{
  if(orgId && !selectable.has(orgId) && findRecipient(orgId) && ["profile","merchant"].includes(route().split("/")[0]) && !document.querySelector("dialog[open]"))render();
}).catch(()=>{});
for(const eventName of ["givebot:cashback","give-activity-changed"])window.addEventListener(eventName,()=>{
  if(route()==="transparency" && !document.querySelector("dialog[open]"))render();
});
window.addEventListener("resize",()=>document.querySelectorAll(".rail").forEach(syncRail));
document.fonts?.ready.then(()=>document.querySelectorAll(".rail").forEach(syncRail));
render();
focusEvidenceTool();

})();
