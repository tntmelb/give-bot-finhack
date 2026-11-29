(() => {
  "use strict";
  const key = "weshare.preview.account.v1";
  const phases = ["pending", "confirmed", "donated"];
  const labels = {
    pending: ["Chờ xác nhận", "Pending"],
    confirmed: ["Đã phân bổ", "Allocated"],
    donated: ["Chuyển mẫu", "Simulated transfer"],
    refunded: ["Đã hoàn tiền", "Refund reversed"]
  };
  const legacyTeams = [
    ["uk-readers", "Hội yêu sách", "Readers’ Circle", "Nhóm dành cho người thích đọc sách.", "A giving group for book lovers."],
    ["uk-runners", "Nhóm chạy cuối tuần", "Weekend Runners", "Chạy bộ và góp sức cùng cộng đồng.", "A group for runners who give together."],
    ["uk-students", "Sinh viên sẻ chia", "Student Giving", "Cùng bạn học chọn những hoạt động xã hội.", "A group for students supporting good causes."],
    ["uk-gardeners", "Những người làm vườn", "Community Gardeners", "Kết nối những người yêu làm vườn.", "A group for people who grow things together."],
    ["uk-families", "Gia đình sẻ chia", "Families Who Give", "Cùng gia đình mua sắm và sẻ chia.", "A place for families to plan their giving."]
  ].map(([id, vi, en, descVi, descEn]) => ({id, vi, en, descVi, descEn}));
  const ukTeams = [
    {
      id: "the-hive-camden", name: "The Hive Social Hub", organisation: "Catch22",
      logo: "assets/uk/groups/the-hive-logo.webp", logoName: "The Hive",
      url: "https://www.catch-22.org.uk/find-services/the-hive/",
      descEn: "A place for 16–24-year-olds with a connection to Camden to meet, try workshops and spend time together.",
      descVi: "Không gian gặp gỡ, tham gia hoạt động và hội thảo dành cho người từ 16–24 tuổi có liên hệ với Camden."
    },
    {
      id: "foodcycle-hackney", name: "FoodCycle London Hackney", organisation: "FoodCycle",
      logo: "assets/uk/causes/foodcycle-logo.webp", url: "https://foodcycle.org.uk/location/foodcycle-hackney/",
      descEn: "Meet neighbours over a community meal in Hackney, or help the local team cook, collect food or welcome guests.",
      descVi: "Gặp gỡ người dân Hackney qua bữa ăn cộng đồng hoặc giúp nhóm địa phương nấu ăn, thu gom thực phẩm và đón khách."
    },
    {
      id: "woodland-trust-volunteers", name: "Woodland Trust volunteers", organisation: "Woodland Trust",
      logo: "assets/uk/causes/woodlandtrust-logo.webp", url: "https://www.woodlandtrust.org.uk/support-us/act/volunteer-with-us/",
      descEn: "Find a woodland volunteering group near you or contribute wildlife observations to a citizen science project.",
      descVi: "Tìm một nhóm tình nguyện bảo vệ rừng gần bạn hoặc ghi nhận động vật hoang dã cho một dự án khoa học cộng đồng."
    },
    {
      id: "youngminds-activists", name: "YoungMinds Activists", organisation: "YoungMinds",
      logo: "assets/uk/causes/youngminds-logo.webp", url: "https://www.youngminds.org.uk/support-us/join-the-movement/become-a-youngminds-activist/",
      descEn: "Young people work together to design and run a campaign about youth mental health.",
      descVi: "Thanh thiếu niên cùng xây dựng và thực hiện chiến dịch về sức khỏe tinh thần cho người trẻ."
    },
    {
      id: "shelter-community-organising", name: "Shelter community organising", organisation: "Shelter",
      logo: "assets/uk/causes/shelter-logo.webp", url: "https://england.shelter.org.uk/support_us/campaigns/community_organising",
      descEn: "Find local campaigning groups working on renters’ rights and housing in cities across England.",
      descVi: "Tìm các nhóm địa phương vận động cho quyền của người thuê và nhà ở tại các thành phố ở Anh."
    }
  ];
  const defaultPence = 5000;
  const maximumPence = 100_000_000;
  let ctx, demoDraft, notificationFilter = "all", communityFilter = "all";
  let fallback = {}, memoryOnly = false;
  const escape = text => String(text ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
  const t = (vi, en) => ctx.t(vi, en);
  const icon = name => ctx.icon(name);
  const currency = value => new Intl.NumberFormat(ctx?.vi ? "vi-VN" : "en-GB", {
    style: "currency", currency: "GBP"
  }).format(value);
  const ukCauseIds = new Set(window.WE_ORGS.map(org => org.id));
  const campaignId = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
  const ukOrder = order => order?.currency === "GBP" && (ukCauseIds.has(order.orgId) || campaignId.test(order.orgId));
  const preview = document.querySelector('meta[name="give-runtime"]')?.content === "demo";
  let synced = [], connected = [], fetched = 0, syncPromise = null, fetchMessage = "", revision=0;
  const receiptMap = data => [...new Map([...data.orders.filter(ukOrder), ...synced].map(order => [order.id,order])).values()].sort((a,b) => b.created-a.created);
  async function request(path, input) {
    const options = input === undefined ? {} : {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)};
    const res = await fetch("/api/cashback"+path,{...options,credentials:"same-origin",cache:"no-store"});
    if(!(res.headers.get("content-type") || "").includes("application/json")) throw new Error("Cashback service is unavailable. Please try again.");
    const body = await res.json();
    if(!res.ok) throw new Error(body.error || "Cashback service is unavailable. Please try again.");
    return body;
  }
  function upsert(order) {
    revision++;
    synced = [order,...synced.filter(item => item.id!==order.id)];
    window.dispatchEvent(new Event("givebot:cashback"));
  }
  function sync(force=false) {
    if(syncPromise) return syncPromise;
    if(preview || !force && Date.now()-fetched<30000) return Promise.resolve();
    fetched=Date.now();
    const startRevision=revision;
    syncPromise=request("").then(response=>{
      synced=startRevision===revision ? response.receipts : [...new Map([...response.receipts,...synced].map(r=>[r.id,r])).values()];
      connected=response.connected; fetchMessage="";
      window.dispatchEvent(new Event("givebot:cashback"));
    }).catch(error=>{fetchMessage=error.message;}).finally(()=>{syncPromise=null;});
    return syncPromise;
  }
  function tokenEvents() {
    return receiptMap(read()).map(o=>({
      id:o.id, at:o.created, created:o.created, pence:o.giftPence, giftPence:o.giftPence, orgId:o.orgId,
      orgEn:o.orgEn, orgName:o.orgEn, status:o.status, merchant:o.merchant, kind:"cashback", sample:o.sample!==false
    }));
  }

  const amountText = (order, field) => currency(order[field + "Pence"] / 100);
  function currentNotices(data) {
    const ids = new Set(data.orders.filter(ukOrder).map(order => order.id));
    const local = data.notifications.filter(notice => ids.has(notice.order));
    const remote = synced.map(order => {
      const marker = order.id+"-"+order.status;
      return {id:marker,order:order.id,status:order.status,at:order.refunded || order.created,read:data.readReceipts.includes(marker)};
    });
    return [...remote,...local].sort((a,b)=>b.at-a.at);
  }
  function inputPence(value) {
    // Accepts every form a number field can submit: "50", "50.5", "50.", ".99".
    const match = /^(?:(\d+)(?:\.(\d{0,2}))?|\.(\d{1,2}))$/.exec(String(value).trim());
    if (!match) return null;
    const pence = Number(match[1] || 0) * 100 + Number((match[2] || match[3] || "").padEnd(2, "0"));
    return Number.isSafeInteger(pence) && pence > 0 && pence <= maximumPence ? pence : null;
  }
  function donationPence(pricePence, rate) {
    // One basis point is one hundredth of one percent.
    return Math.round(pricePence * Math.round(rate * 100) / 10000);
  }
  const date = value => new Intl.DateTimeFormat(ctx.vi ? "vi-VN" : "en-GB", {day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(value));
  function read() {
    let raw;
    try { raw = memoryOnly ? fallback : JSON.parse(localStorage.getItem(key) || "{}"); } catch { raw = fallback; }
    if (!raw || typeof raw !== "object") raw = {};
    return {
      name: typeof raw.name === "string" ? raw.name : "",
      orders: Array.isArray(raw.orders) ? raw.orders : [],
      notifications: Array.isArray(raw.notifications) ? raw.notifications : [],
      readReceipts: Array.isArray(raw.readReceipts) ? raw.readReceipts : [],
      teams: Array.isArray(raw.teams) ? raw.teams : [],
      joined: Array.isArray(raw.joined) ? raw.joined : []
    };
  }
  function save(data) {
    fallback = data;
    try { localStorage.setItem(key, JSON.stringify(data)); return true; } catch { memoryOnly = true; return false; }
  }
  const unsavedWarning = () => t("Trình duyệt đã chặn lưu trữ. Thay đổi này chỉ tồn tại đến khi bạn tải lại trang.","Your browser blocked storage. This change will be lost when you refresh or close the page.");
  function id() {
    return crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2,8);
  }
  function titleOf(item, vi = ctx.vi) {
    if (typeof item === "string") return item;
    if (!item) return "";
    const localized = vi ? item.nameVi ?? item.vi ?? item.name?.vi : item.nameEn ?? item.en ?? item.name?.en;
    if (typeof localized === "string") return localized;
    if (typeof item.name === "string") return item.name;
    return item.name?.en || item.name?.vi || item.title || "";
  }
  function orgOf(order) {
    return ctx.vi ? order.orgVi || order.orgEn : order.orgEn || order.orgVi;
  }
  function access(context) {
    ctx = context;
    const route = location.hash;
    if(!preview && Date.now()-fetched>=30000) sync().then(() => {
      if(ctx && location.hash===route && !document.querySelector("dialog[open]")) ctx.refresh();
    });
  }
  function storeNote() {
    if(preview) return '<p class="wa-note">'+t("Bản xem trước lưu biên nhận trên thiết bị này.","Preview receipts are saved on this device.")+'</p>';
    if(fetchMessage) return '<p class="wa-note" role="status">'+escape(fetchMessage)+' '+button("sync",t("Thử lại","Try again"),true)+'</p>';
    return '<p class="wa-note">'+t("Biên nhận mới được lưu trong tài khoản Give Bot của bạn.","New receipts are saved to your Give Bot account.")+'</p>';
  }
  function button(action, label, alt = false, attrs = "") {
    return '<button type="button" class="wa-btn' + (alt ? ' wa-btn-alt' : '') + '" data-wa="' + action + '" ' + attrs + '>' + label + '</button>';
  }
  function header(title, side = "") {
    return '<div class="wa-head"><h1>' + title + '</h1>' + side + '</div>';
  }
  function empty(iconName, title, caption, action = "") {
    return '<div class="wa-empty"><span class="wa-empty-art" aria-hidden="true">' + icon(iconName) + '</span><h3>' + title + '</h3><p>' + caption + '</p>' + action + '</div>';
  }
  function tabs(items, active, action) {
    return '<div class="wa-tabs">' + items.map(([value, name]) => '<button type="button" aria-pressed="' + (active === value) + '" data-wa="' + action + '" data-value="' + value + '">' + name + '</button>').join("") + '</div>';
  }
  function label(status) { return t(...labels[status]); }
  function getTotals() {
    const result = {pending:0, confirmed:0, donated:0, total:0};
    for (const order of receiptMap(read())) {
      if (order.sample===false || !phases.includes(order.status)) continue;
      result[order.status] += order.giftPence;
      result.total += order.giftPence;
    }
    for (const key of Object.keys(result)) result[key] /= 100;
    return result;
  }
  function projectTotals() {
    const totals = {};
    for (const order of receiptMap(read()).filter(o=>o.status!=="refunded" && o.sample!==false)) {
      const entry = totals[order.orgId] ??= {count:0, pence:0};
      entry.count++;
      entry.pence += order.giftPence;
    }
    return totals;
  }
  function summary() {
    const totals = getTotals();
    return '<div class="wa-summary">' + [...phases].reverse().map(status => '<div class="wa-stat"><div><span class="wa-status-dot ' + status + '"></span>' + label(status) + '</div><strong>' + currency(totals[status]) + '</strong></div>').join("") + '</div>';
  }
  function orderRow(order) {
    const tile = icon("bag");
    return '<button type="button" class="wa-row" data-wa="detail" data-id="' + escape(order.id) + '"><span class="wa-tile" aria-hidden="true">' + tile + '</span><span class="wa-row-text"><b>' + escape(order.merchant) + '</b><small>' + (order.sample === false ? t('Báo cáo cửa hàng','Retailer feed') : t('Mẫu','Sample')) + ' · ' + amountText(order, "price") + ' · ' + date(order.created) + '</small><small>' + escape(orgOf(order)) + '</small></span><span class="wa-amount"><b>' + amountText(order, "gift") + '</b><small class="wa-phase-' + order.status + '">' + label(order.status) + '</small></span></button>';
  }
  function historyBody(limit) {
    const orders = receiptMap(read());
    if (!orders.length) return empty("bag", t("Chưa có đơn mẫu", "No cashback receipts yet"), t("Chọn một tổ chức và cửa hàng để bắt đầu.", "Choose a UK charity and a shop to try your first order."), button("organizations", t("Chọn tổ chức", "Explore UK charities")));
    return '<p class="wa-note">' + t("Biên nhận tại Anh · GBP", "UK cashback receipts · GBP") +
      '</p><div class="wa-list">' + orders.slice(0,limit).map(orderRow).join("") + '</div>';
  }
  function renderProfile(context) {
    access(context);
    const data = read();
    const selected = titleOf(ctx.org);
    return '<section class="wa-page">' + header(t("Cá nhân","Profile")) +
      '<section class="wa-panel wa-person"><span class="wa-avatar">' + (data.name ? escape([...data.name][0].toUpperCase()) : icon("user")) + '</span><div><h2>' + escape(data.name || t("Ẩn danh","Anonymous")) + '</h2><p>' + t("Hồ sơ trên thiết bị này","Profile on this device") + '</p></div>' + button("edit-name",t("Chỉnh sửa","Edit"),true) + '</section>' +
      '<section class="wa-panel"><h2>' + t("Quyên góp mẫu tại Anh","Your UK sample donations") + '</h2>' + summary() +
      '<div class="wa-default"><div><small>' + t("Tổ chức đã chọn","Your chosen charity") + '</small><b>' + (ctx.org ? ctx.orgMark(ctx.org) : '') + escape(selected || t("Chọn một tổ chức để quyên góp","Choose an organisation to support")) + '</b></div>' + button("organizations",selected ? t("Thay đổi","Change") : t("Chọn ngay","Choose"),true) + '</div></section>' +
      '<section class="wa-panel"><div class="wa-head"><h2>' + t("Lịch sử quyên góp","Donation history") + '</h2>' + (receiptMap(data).length ? button("history",t("Xem tất cả","View all"),true) : '') + '</div>' + historyBody(5) + '</section></section>';
  }
  function renderHistory(context) {
    access(context);
    return '<section class="wa-page">' + header(t("Lịch sử quyên góp","Donation history")) + '<section class="wa-panel">' + historyBody() + storeNote() + '</section></section>';
  }
  function notificationTitle(status) {
    if (status === "refunded") return t("Đã thu hồi tiền hoàn lại","Cashback reversed");
    if (status === "donated") return t("Đã mô phỏng chuyển tiền","Transfer simulated");
    if (status === "confirmed") return t("Đã phân bổ tiền hoàn lại","Cashback allocated");
    return t("Quyên góp đã được ghi nhận","Donation recorded");
  }
  function renderNotifications(context) {
    access(context);
    const data = read();
    const items = [["all",t("Tất cả","All")],["promo",t("Khuyến mãi","Promotions")],["donate",t("Quyên góp","Donations")],["other",t("Khác","Other")]];
    const visible = ["all","donate"].includes(notificationFilter) ? currentNotices(data) : [];
    const firstLine = notificationFilter === "promo" ? t("Chưa có khuyến mãi","No promotions yet") : notificationFilter === "donate" ? t("Chưa có quyên góp","No donations yet") : t("Chưa có thông báo","No notifications yet");
    return '<section class="wa-page">' + header(t("Thông báo","Notifications"),currentNotices(data).some(n => !n.read) ? button("read-all",t("Đánh dấu đã đọc tất cả","Mark all as read"),true) : '') +
      tabs(items,notificationFilter,"notice-filter") + '<section class="wa-panel">' + (visible.length ? '<div class="wa-list">' + visible.map(n => {
        const order = receiptMap(data).find(o => o.id === n.order);
        if (!order) return "";
        return '<button class="wa-row' + (!n.read ? ' wa-unread' : '') + '" type="button" data-wa="notice" data-id="' + escape(n.id) + '"><span class="wa-tile" aria-hidden="true">' + icon("heart") + '</span><span class="wa-row-text"><b>' + notificationTitle(n.status) + '</b><span>' + (order.sample===false ? t('Nhà bán lẻ','Retailer feed') : t('Minh họa','Sample')) + ' · ' + escape(order.merchant) + ' · ' + amountText(order, "gift") + ' · ' + escape(orgOf(order)) + '</span><small>' + date(n.at) + '</small></span></button>';
      }).join("") + '</div>' : empty("bell",firstLine,notificationFilter === "promo" ? t("Các ưu đãi từ thương hiệu sẽ xuất hiện tại đây.","Merchant offers will appear here.") : t("Bạn có thể theo dõi cập nhật quyên góp tại đây.","Donation updates will appear here."))) + '</section></section>';
  }
  function visibleTeams(data) {
    return [...data.teams, ...ukTeams, ...legacyTeams.filter(team => data.joined.includes(team.id))];
  }
  function teamTitle(team) { return team.name || (ctx.vi ? team.vi : team.en); }
  function teamLogo(team) {
    const name = teamTitle(team) || t("Nhóm", "Group");
    if (team.logo && (ukTeams.includes(team) || /^data:image\/(?:png|jpeg|webp);base64,/.test(team.logo))) {
      return '<img class="wa-group-logo" src="' + escape(team.logo) + '" alt="' + escape((team.logoName || team.organisation || name) + " logo") + '">';
    }
    const initials = name.trim().split(/\s+/).slice(0,2).map(word => [...word][0]).join("").toUpperCase();
    return '<span class="wa-group-initials" aria-hidden="true">' + escape(initials) + '</span>';
  }
  function teamCard(team, data) {
    const saved = data.joined.includes(team.id);
    const args = 'data-id="' + escape(team.id) + '"';
    const action = team.mine ? "" : button("team-toggle", saved ? t("Đã lưu","Saved") : t("Lưu","Save"), true,
      args + ' aria-pressed="' + saved + '" aria-label="' + escape((saved ? t("Bỏ lưu ", "Unsave ") : t("Lưu ", "Save ")) + teamTitle(team)) + '"');
    const meta = team.organisation || (team.mine ? t("Nhóm của bạn","Your group") : t("Nhóm mẫu","Example group"));
    return '<article class="wa-team"><button type="button" class="wa-team-main" data-wa="team-open" ' + args + '>' +
      teamLogo(team) + '<span><span class="wa-group-org">' + escape(meta) + '</span><strong>' + escape(teamTitle(team)) +
      '</strong><small>' + escape(ctx.vi ? team.descVi : team.descEn) + '</small></span></button>' + action + '</article>';
  }
  function renderCommunity(context) {
    access(context);
    const data = read();
    const list = visibleTeams(data).filter(team => communityFilter === "all" ||
      (communityFilter === "mine" ? team.mine : data.joined.includes(team.id)));
    return '<section class="wa-page">' + header(t("Nhóm cộng đồng","Community groups"),button("new-team",t("Tạo nhóm","Create group"))) +
      '<nav class="tabbar" aria-label="' + t("Cộng đồng","Community") + '"><a href="#organizations">' + t("Tổ chức từ thiện","Charities") + '</a><a class="active" aria-current="page" href="#community">' + t("Nhóm","Groups") + '</a></nav>' +
      '<p class="wa-subtitle wa-group-intro">' + t("Tìm một nhóm cộng đồng tại Anh. Lưu vào Give Bot hoặc truy cập trang chính thức của nhóm để tham gia.", "Find a UK community group. Save it here or visit its official page to take part.") + '</p>' +
      tabs([["all",t("Khám phá","Discover")],["joined",t("Đã lưu","Saved")],["mine",t("Nhóm của bạn","My groups")]],communityFilter,"team-filter") +
      (list.length ? '<div class="wa-team-grid">' + list.map(team => teamCard(team,data)).join("") + '</div>' : '<section class="wa-panel">' +
        empty("users",communityFilter === "mine" ? t("Bạn chưa tạo nhóm","You haven’t created a group yet") : t("Chưa lưu nhóm","No saved groups yet"),
          communityFilter === "mine" ? t("Tạo nhóm và thêm biểu trưng của bạn.","Create a group and add your own logo.") : t("Lưu nhóm để dễ dàng tìm lại.","Save a group to find it here."),
          button(communityFilter === "mine" ? "new-team" : "discover",communityFilter === "mine" ? t("Tạo nhóm","Create group") : t("Khám phá nhóm","Explore groups"),true)) + '</section>') + '</section>';
  }
  function modalBody(title, content) {
    return '<div class="wa-dialog"><h2>' + title + '</h2>' + content + '</div>';
  }
  function selectTeam(i) {
    const data = read(), team = visibleTeams(data).find(item => item.id === i);
    if (!team) return;
    const args = 'data-id="' + escape(i) + '"';
    const saved = data.joined.includes(i);
    const actions = team.mine ? button("edit-team",t("Chỉnh sửa nhóm","Edit group"),true,args) :
      (team.url ? '<a class="wa-btn wa-group-link" href="' + escape(team.url) + '" target="_blank" rel="noopener noreferrer">' +
        t("Truy cập trang chính thức","Visit official page") + icon("external") + '</a>' : "") +
      button("team-toggle",saved ? t("Bỏ lưu","Remove from saved") : t("Lưu nhóm","Save group"),true,args);
    const attribution = team.organisation || (team.mine ? t("Nhóm của bạn","Your group") : t("Nhóm mẫu","Example group"));
    const intro = escape(ctx.vi ? team.descVi : team.descEn);
    ctx.modal(modalBody(escape(teamTitle(team)),'<div class="wa-group-by">' + teamLogo(team) + '<b>' + escape(attribution) + '</b></div>' +
      (intro ? '<p>' + intro + '</p>' : '') + '<div class="wa-group-actions">' + actions + '</div>'));
  }
  function teamEditor(team) {
    const inputId = team ? escape(team.id) : '';
    ctx.modal(modalBody(team ? t("Chỉnh sửa nhóm","Edit group") : t("Tạo nhóm","Create group"),
      '<form data-wa-form="team" data-id="' + inputId + '"><label>' + t("Tên nhóm","Group name") + '<input name="teamname" maxlength="30" required value="' +
      escape(team ? teamTitle(team) : "") + '"></label><label>' + t("Mô tả ngắn","Short description") + '<textarea name="description" maxlength="100" rows="2">' +
      escape(team ? (ctx.vi ? team.descVi : team.descEn) : "") + '</textarea></label><label>' + t("Biểu trưng nhóm (tùy chọn)","Group logo (optional)") +
      '<input type="file" name="groupLogoFile" accept="image/png,image/jpeg,image/webp" aria-describedby="wa-group-formats"></label>' +
      '<small id="wa-group-formats">PNG, JPEG, WebP</small><div class="wa-group-preview" data-group-preview hidden><img class="wa-group-logo" alt="' +
      t("Xem trước biểu trưng nhóm","Group logo preview") + '">' + button("group-logo-clear",t("Xóa biểu trưng","Remove logo"),true) + '</div>' +
      '<p class="wa-note">' + t("Nhóm này được lưu trên thiết bị này.","This group is saved on this device.") + '</p><p class="wa-form-error" role="alert" hidden></p>' +
      '<button type="submit" class="wa-btn">' + (team ? t("Lưu thay đổi","Save changes") : t("Tạo nhóm","Create group")) + '</button></form>'));
    const form = document.querySelector('[data-wa-form="team"]');
    showGroupLogo(form, team?.logo || "");
  }
  function showGroupLogo(form, logo) {
    form.groupLogo = logo;
    const preview = form.querySelector("[data-group-preview]");
    preview.hidden = !logo;
    const image = preview.querySelector("img");
    if (logo) image.src = logo;
    else image.removeAttribute("src");
  }
  function saveGroups(data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      return false;
    }
    fallback = data;
    memoryOnly = false;
    return true;
  }
  function storageMessage() {
    return t("Không thể lưu thay đổi nhóm trên thiết bị. Hãy kiểm tra dung lượng trình duyệt rồi thử lại.",
      "Your browser couldn’t save this change. Check your browser storage and try again.");
  }
  function openDemo(context, merchant, org) {
    access(context);
    if (!merchant || !org) { ctx.notify(t("Hãy chọn tổ chức và thương hiệu trước.","Choose a charity and a retailer first.")); return; }
    const merchantName = titleOf(merchant);
    const rateText = String(merchant.rate ?? "").trim().replace(",", ".");
    const proposed = /^\d+(?:\.\d+)?%?$/.test(rateText) ? Number.parseFloat(rateText) : NaN;
    if (!Number.isFinite(proposed) || proposed <= 0 || proposed > 100) {
      ctx.notify(t("Cửa hàng này chưa có tỷ lệ minh họa.", "This shop has no sample donation rate."));
      return;
    }
    const rate = proposed;
    demoDraft = {id:id(),auto:true,sample:true,department:merchant.department || null,currency:"GBP",merchant:merchantName,merchantId:merchant.id,orgId:org.id,orgVi:titleOf(org,true),orgEn:titleOf(org,false),rate};
    ctx.modal(modalBody(t("Thử đơn hàng minh họa","Try a sample order"),'<p>' + t("Theo dõi một đơn hàng mẫu từ khi ghi nhận đến khi quyên góp. Không phát sinh thanh toán hay chuyển tiền.","Enter a sample basket. Give Bot will calculate eligible cashback and automatically allocate it to your chosen cause. No money changes hands.") + '</p><div class="wa-details"><div><span>' + t("Mua tại","Merchant") + '</span><b>' + escape(merchantName) + '</b></div><div><span>' + t("Tổ chức","Organisation") + '</span><b>' + escape(titleOf(org)) + '</b></div></div>' +
      '<form data-wa-form="order"><p class="wa-form-error" role="alert" hidden></p><label>' + t("Giá trị đơn hàng mẫu (£)","Sample order value (£)") + '<input type="number" name="amount" min="0.01" step="0.01" max="' + (maximumPence / 100).toFixed(2) + '" inputmode="decimal" value="' + (defaultPence / 100).toFixed(2) + '" required></label><div class="wa-estimate"><span>' + t("Quyên góp minh họa","Sample donation") + ' (' + rate + '%)</span><b data-wa-estimate>' + currency(donationPence(defaultPence, rate) / 100) + '</b></div><button class="wa-btn" type="submit">' + t("Ghi nhận đơn hàng mẫu","Record sample order") + '</button></form>'));
  }
  function detail(i) {
    const order = receiptMap(read()).find(o => o.id === i);
    if (!order) return;
    const stage = phases.indexOf(order.status);
    const row = (k,v) => '<div><span>' + k + '</span><b>' + v + '</b></div>';
    const refunded = order.status==="refunded";
    const sample = order.sample!==false;
    const info = row(t("Cửa hàng","Retailer"),escape(order.merchant)) +
      row(t("Nơi nhận","Recipient"),escape(orgOf(order))) +
      row(t("Mã biên nhận","Receipt reference"),"GB-"+escape(order.id.slice(0,8).toUpperCase())) +
      row(t("Giá trị đơn","Basket value"),amountText(order,"price")) +
      (order.rate!==null && order.rate!==undefined ? row(t("Tỷ lệ","Cashback rate"),escape(order.rate)+"%") : "") +
      row(refunded ? t("Đã thu hồi","Cashback reversed") : t("Hoàn tiền","Cashback"),amountText(order,"gift")) +
      (refunded ? row(t("Phân bổ ròng","Net allocation"),currency(0)) : "");
    const timeline = (title,at) => '<li class="complete"><span class="wa-status-dot"></span><div><b>'+title+'</b><small>'+date(at)+'</small></div></li>';
    const trail = order.auto ? timeline(t("Ghi nhận đơn","Purchase recorded"),order.created)+
      timeline(t("Tự động phân bổ cho tổ chức","Automatically allocated to your cause"),order.created)+
      (refunded ? timeline(t("Đã thu hồi sau hoàn tiền","Reversed after refund"),order.refunded) : "") :
      phases.map((v,n) => '<li class="'+(stage>=n ? 'complete' : '')+'"><span class="wa-status-dot"></span><div><b>'+label(v)+'</b>'+(order.times?.[n] ? '<small>'+date(order.times[n])+'</small>' : '')+'</div></li>').join("");
    let action="";
    if(order.auto && !refunded && sample) action=button("ask-refund",t("Mô phỏng hoàn tiền","Simulate a refund"),true,'data-id="'+escape(i)+'"');
    else if(!order.auto && stage>=0 && stage<2) action=button("next",stage===0 ? t("Mô phỏng xác nhận","Simulate confirmation") : t("Mô phỏng chuyển tiền","Simulate transfer"),true,'data-id="'+escape(i)+'" data-from="'+order.status+'"');
    const note = sample ? t("Biên nhận minh hoạ. Không có khoản chuyển tiền thực.","Sample receipt. No money was transferred.") :
      t("Khoản hoàn tiền do cửa hàng báo cáo. Chờ đối soát để chuyển cho nơi nhận.","Cashback reported by the retailer. A transfer to the recipient has yet to be recorded.");
    ctx.modal(modalBody(t("Biên nhận hoàn tiền","Cashback receipt"),'<p class="wa-note">'+note+'</p><div class="wa-details">'+info+'</div><h3>'+t("Lịch sử phân bổ","Allocation history")+'</h3><ol class="wa-progress">'+trail+'</ol>'+action));
  }
  function addNotice(data, order) {
    data.notifications.unshift({id:id(),order:order.id,status:order.status,at:Date.now(),read:false});
  }
  function updateAndReopen(open) { ctx.close(); ctx.refresh(); open(); }
  document.addEventListener("input", event => {
    if (event.target.matches('[data-wa-form="order"] input[name="amount"]') && demoDraft) {
      const pence = inputPence(event.target.value);
      if (pence !== null) event.target.form.querySelector(".wa-form-error").hidden = true;
      event.target.form.querySelector("[data-wa-estimate]").textContent =
        pence === null ? "—" : currency(donationPence(pence, demoDraft.rate) / 100);
    }
  });
  document.addEventListener("change", async event => {
    const input = event.target;
    if (!input.matches('[data-wa-form="team"] [name="groupLogoFile"]')) return;
    const form = input.form, file = input.files[0];
    if (!file) return;
    const submit = form.querySelector('[type="submit"]');
    const warning = form.querySelector(".wa-form-error");
    submit.disabled = true;
    warning.hidden = true;
    try {
      const logo = await window.GiveLogos.prepare(file);
      if (input.files[0] === file) showGroupLogo(form, logo);
    } catch (error) {
      if (input.files[0] === file) {
        warning.textContent = error.message;
        warning.hidden = false;
        input.value = "";
      }
    } finally {
      if (!input.files.length || input.files[0] === file) submit.disabled = false;
    }
  });
  document.addEventListener("submit", async event => {
    const form = event.target.closest("form[data-wa-form]");
    if (!form || !ctx) return;
    event.preventDefault();
    const data = read(), payload = new FormData(form);
    if (form.dataset.waForm === "name") {
      data.name = String(payload.get("nickname") || "").trim().slice(0,50);
      save(data); ctx.close(); ctx.refresh();
    } else if (form.dataset.waForm === "team") {
      const name = String(payload.get("teamname") || "").trim().slice(0,30), desc = String(payload.get("description") || "").trim().slice(0,100);
      if (!name) { form.elements.teamname.focus(); return; }
      if (form.querySelector('[type="submit"]').disabled) return;
      const existing = data.teams.find(x => x.id === form.dataset.id);
      const team = {...existing,id:existing?.id || id(),mine:true,vi:name,en:name,descVi:desc,descEn:desc,logo:form.groupLogo || ""};
      data.teams = existing ? data.teams.map(item => item.id === team.id ? team : item) : [team, ...data.teams];
      if (!saveGroups(data)) {
        const warning = form.querySelector(".wa-form-error");
        warning.textContent = storageMessage();
        warning.hidden = false;
        return;
      }
      communityFilter = "mine"; ctx.close(); ctx.refresh();
    } else if (form.dataset.waForm === "order" && demoDraft) {
      const pricePence = inputPence(payload.get("amount"));
      if (pricePence === null) {
        const warning=form.querySelector(".wa-form-error");
        if(warning){warning.textContent=t("Nhập số tiền hợp lệ, tối đa hai chữ số thập phân.","Enter a valid amount in pounds with up to two decimal places, for example 50 or 0.99.");warning.hidden=false;}
        return;
      }
      const draft=demoDraft,submit=form.querySelector('[type="submit"]');
      if(submit.disabled)return;
      submit.disabled=true;
      let stored=true;
      try {
        if(preview){
          const now=Date.now();
          const order={...draft,pricePence,giftPence:donationPence(pricePence,draft.rate),status:"confirmed",created:now,times:[now,now]};
          if(!data.orders.some(o=>o.id===order.id)){data.orders.unshift(order);addNotice(data,order);stored=save(data);}
          window.dispatchEvent(new Event("givebot:cashback"));
        } else {
          const {receipt}=await request("/samples",{id:draft.id,merchant:draft.merchantId,department:draft.department,cause:draft.orgId,pricePence});
          upsert(receipt);
        }
        if(demoDraft===draft) demoDraft=null;
        ctx.close();ctx.go("history");ctx.notify(stored?t("Đã phân bổ tiền hoàn lại.","Sample cashback automatically allocated."):unsavedWarning());
      } catch(error) {
        const warning=form.querySelector(".wa-form-error");
        warning.textContent=error.message;warning.hidden=false;submit.disabled=false;
      }
    }
  });
  document.addEventListener("click", async event => {
    const el = event.target.closest("[data-wa]");
    if (!el || !ctx) return;
    const {wa,id:i,value} = el.dataset;
    if (["home","history","organizations"].includes(wa)) { ctx.go(wa); return; }
    const data = read();
    switch (wa) {
      case "sync": await sync(true);ctx.refresh();break;
      case "ask-refund": {
        const order=receiptMap(data).find(o=>o.id===i);
        if(!order || !order.auto || order.status==="refunded" || order.sample===false) return;
        ctx.modal(modalBody(t("Hoàn lại toàn bộ đơn mẫu?","Refund this sample order?"),'<p>'+t("Khoản phân bổ cho tổ chức sẽ được thu hồi.", "This reverses the sample cashback allocated to ")+escape(orgOf(order))+' ('+amountText(order,"gift")+').</p>'+button("refund",t("Xác nhận hoàn tiền","Confirm sample refund"),false,'data-id="'+escape(i)+'"')+button("detail",t("Giữ đơn","Keep order"),true,'data-id="'+escape(i)+'"')));
        break;
      }
      case "refund": {
        const order=receiptMap(data).find(o=>o.id===i);
        if(!order || order.sample===false || order.status==="refunded") return;
        el.disabled=true;
        try {
          let stored=true;
          if(order.remote) upsert((await request("/samples/"+encodeURIComponent(i)+"/refund",{})).receipt);
          else {order.refunded=Date.now();order.status="refunded";addNotice(data,order);stored=save(data);window.dispatchEvent(new Event("givebot:cashback"));}
          updateAndReopen(()=>detail(i));
          if(!stored)ctx.notify(unsavedWarning());
        } catch(error){ctx.notify(error.message);el.disabled=false;}
        break;
      }
      case "edit-name":
        ctx.modal(modalBody(t("Thông tin cá nhân","Personal information"),'<form data-wa-form="name"><label>' + t("Tên hiển thị","Display name") + '<input name="nickname" maxlength="50" value="' + escape(data.name) + '" placeholder="' + t("Ẩn danh","Anonymous") + '"></label><button class="wa-btn" type="submit">' + t("Lưu","Save") + '</button></form>'));
        break;
      case "detail": detail(i); break;
      case "next": {
        const order = data.orders.find(o => o.id === i);
        if (!order || order.status !== el.dataset.from || order.status === "donated") return;
        order.status = phases[phases.indexOf(order.status) + 1]; order.times.push(Date.now());
        addNotice(data,order); save(data); updateAndReopen(() => detail(i)); break;
      }
      case "read-all":
        data.readReceipts=[...new Set([...data.readReceipts,...currentNotices(data).map(n=>n.id)])];
        data.notifications.forEach(n=>n.read=true);save(data);ctx.refresh();break;
      case "notice-filter": notificationFilter = value; ctx.refresh(); break;
      case "notice": {
        const n = currentNotices(data).find(n => n.id === i);
        if (n) { n.read = true; if(!data.readReceipts.includes(n.id))data.readReceipts.push(n.id); save(data); ctx.refresh(); detail(n.order); } break;
      }
      case "team-filter": communityFilter = value; ctx.refresh(); break;
      case "discover": communityFilter = "all"; ctx.refresh(); break;
      case "team-open": selectTeam(i); break;
      case "new-team": teamEditor(); break;
      case "edit-team": { const team = data.teams.find(v => v.id === i); if (team) teamEditor(team); break; }
      case "group-logo-clear": {
        const form = el.closest("form");
        form.elements.groupLogoFile.value = "";
        form.querySelector('[type="submit"]').disabled = false;
        form.querySelector(".wa-form-error").hidden = true;
        showGroupLogo(form, "");
        break;
      }
      case "team-toggle": {
        if (![...ukTeams,...legacyTeams].some(v => v.id === i)) return;
        const dialog = el.closest("dialog");
        const saved = data.joined.includes(i);
        data.joined = saved ? data.joined.filter(v => v !== i) : [...data.joined,i];
        if (!saveGroups(data)) { ctx.notify(storageMessage()); break; }
        if (dialog) ctx.close();
        ctx.refresh();
        if (dialog && visibleTeams(data).some(team => team.id === i)) selectTeam(i);
        ctx.notify(saved ? t("Đã bỏ lưu nhóm.","Group removed from saved.") : t("Đã lưu nhóm.","Group saved."));
        break;
      }
    }
  });
  function ready() {return sync();}
  async function partnerUrl(merchant,cause) {
    await sync();
    if(!connected.includes(merchant))return null;
    return (await request("/referrals",{merchant,cause})).url;
  }
  window.GiveAccount = window.WeAccount = {state:()=>({error:fetchMessage,preview,loading:Boolean(syncPromise)}),tokenEvents,tokenData:tokenEvents,ready,partnerUrl,hasPartner:id=>connected.includes(id),renderProfile,renderNotifications,renderCommunity,renderHistory,openDemo,getUnread:() => currentNotices(read()).filter(n => !n.read).length,getTotals,projectTotals};
  ready().then(()=>{
    if(ctx && !document.querySelector("dialog[open]") && /^#(history|profile|notifications)$/.test(location.hash)) ctx.refresh();
  });
})();
