(function merchantDetails() {
  "use strict";

  const categoryNames = {
    general: ["Mua sắm đa ngành", "Department stores & marketplaces"],
    fashion: ["Thời trang và phụ kiện", "Fashion & accessories"],
    beauty: ["Sức khoẻ và sắc đẹp", "Health & beauty"],
    travel: ["Du lịch", "Travel"],
    books: ["Sách và văn phòng phẩm", "Books & stationery"],
    food: ["Thực phẩm và đồ uống", "Food & drink"],
    electronics: ["Công nghệ và điện máy", "Technology & appliances"],
    home: ["Nhà cửa và nội thất", "Home & furniture"],
    sport: ["Thể thao và ngoài trời", "Sport & outdoors"],
    other: ["Cửa hàng và dịch vụ", "Shops & services"]
  };
  let active;

  function button(action, label, className = "primary") {
    return `<button type="button" class="${className}" data-wm-action="${action}">${label}</button>`;
  }

  function departmentOf(merchant, requested) {
    const options = window.WE_BRANDS?.[merchant.id] || [];
    if (!requested) return null;
    const name = typeof requested === "object" ? requested.name : requested;
    return options.find(item => item.name === name) || null;
  }

  function departmentName(ctx, dept) {
    return ctx.vi && dept.nameVi ? dept.nameVi : dept.name;
  }

  function selectedOrg(ctx, org) {
    return typeof org === "string" ? ctx.orgs.find(item => item.id === org) : org;
  }

  function orgName(ctx, org) {
    if (!org) return "";
    return (ctx.vi ? org.nameVi : org.nameEn) || org.name;
  }

  function retailCategory(ctx, key) {
    return ctx.t(...(categoryNames[key] || categoryNames.other));
  }

  function rateLabel(ctx, percentage) {
    return ctx.escape(ctx.vi ? String(percentage).replaceAll(".", ",") : percentage);
  }

  function sampleAmount(rate) {
    // A £50 basket has 5,000 pence. Round the gift to the nearest penny.
    const amount = Math.round(5000 * Number.parseFloat(rate) / 100) / 100;
    return Number.isFinite(amount) ? new Intl.NumberFormat("en-GB", {style: "currency", currency: "GBP"}).format(amount) : "";
  }

  function departmentCards(ctx, merchant, selected) {
    const depts = window.WE_BRANDS?.[merchant.id] || [];
    if (!depts.length) return "";
    const cards = depts.map((dept, index) => `
      <button type="button" class="offer-item" data-wm-action="department" data-wm-index="${index}"
        style="display:flex;align-items:center;gap:12px;padding:12px;text-align:left;min-width:0"
        aria-pressed="${dept === selected}">
        <img class="gb-dept-thumb" src="${ctx.escape(window.GiveCollectionMedia[merchant.id][index].photo)}" alt="" loading="lazy" decoding="async">
        <span><strong>${ctx.escape(departmentName(ctx, dept))}</strong><br><small>${rateLabel(ctx, dept.rate)} ${ctx.t("minh hoạ", "demo rate")}</small></span>
      </button>`).join("");
    return `<section class="panel">
      <h2>${ctx.t("Khám phá ngành hàng", "Explore departments")}</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,175px),1fr));gap:8px">${cards}</div>
    </section>`;
  }

  function rateTable(ctx, merchant) {
    const rows = merchant.rates || [];
    if (!rows.length) return "";
    const rates = rows.map(([vi, en, rate]) => `
      <tr><th scope="row">${ctx.escape(ctx.t(vi, en))}</th><td>${rateLabel(ctx, rate)}</td></tr>`).join("");
    return `<section class="panel">
      <h2>${ctx.t("Tỷ lệ minh hoạ theo ngành hàng", "Illustrative rates by department")}</h2>
      <table class="detail-rates">
        <thead><tr><th scope="col">${ctx.t("Ngành hàng", "Department")}</th><th scope="col">${ctx.t("Tỷ lệ mẫu", "Sample rate")}</th></tr></thead>
        <tbody>${rates}</tbody>
      </table>
      ${(window.WE_BRANDS?.[merchant.id] || []).length ? "" : `<p class="wa-note">${ctx.t("Các tỷ lệ này chỉ để tham khảo. Đơn mẫu tại cửa hàng này dùng tỷ lệ chung của cửa hàng.", "These department rates are for reference. A sample order here uses the store-wide rate shown beside this page.")}</p>`}
    </section>`;
  }

  function shoppingGuide(ctx) {
    const {t} = ctx;
    return `<section class="panel"><details><summary style="cursor:pointer;font-weight:700">${t("Cách thử quyên góp", "How cashback giving works")}</summary>
      <ol class="step-list">
        <li><div><b>${t("Chọn tổ chức từ thiện", "Choose a cause")}</b><p>${t("Bạn có thể đổi tổ chức trước mỗi đơn hàng mẫu.", "Choose a UK charity or a community fundraiser before recording a sample order.")}</p></div></li>
        <li><div><b>${t("Nhập giá trị đơn hàng mẫu", "Enter a sample basket value")}</b><p>${t("Nhập số tiền bằng bảng Anh để xem khoản quyên góp minh hoạ.", "Enter an eligible basket value in pounds. Give Bot calculates the sample cashback automatically.")}</p></div></li>
        <li><div><b>${t("Theo dõi đơn hàng", "Follow the order")}</b><p>${t("Mở Lịch sử quyên góp để xem từng bước xử lý trên thiết bị này.", "Your receipt shows the automatic allocation. A full sample refund reverses that amount.")}</p></div></li>
      </ol></details></section>`;
  }

  function sampleButton(ctx) {
    return button("demo", ctx.t("Thử đơn hàng minh hoạ", "Try a sample order"), "secondary");
  }

  function render(ctx, merchant, requestedDepartment) {
    ctx.recent(merchant.id);
    const {t, escape: e} = ctx;
    const dept = departmentOf(merchant, requestedDepartment);
    active = {ctx, merchant, dept};
    const org = selectedOrg(ctx, ctx.org);
    const rate = dept?.rate || merchant.rate;
    const amount = sampleAmount(rate);
    const heading = dept ? departmentName(ctx, dept) : merchant.name;
    const deptIndex = (window.WE_BRANDS[merchant.id] || []).indexOf(dept);
    const retailMedia = window.GiveRetailMedia[merchant.id];
    const deptMedia = window.GiveCollectionMedia[merchant.id]?.[deptIndex];
    const media = deptMedia || retailMedia;
    const credit = deptMedia?.source || retailMedia?.photoSource;
    const image = media?.photo ? `<figure class="gb-store-figure"><img src="${e(media.photo)}" alt="${e(media.alt || media.photoAlt || "")}" decoding="async">${credit ? `<figcaption><a href="${e(credit)}" target="_blank" rel="noopener noreferrer">${e(media.credit || media.photoCredit || t("Nguồn ảnh","Photo source"))}</a></figcaption>` : ""}</figure>` : "";
    const mark = ctx.logo(merchant.id);
    const description = dept
      ? t(`Khám phá ngành hàng ${departmentName(ctx, dept)} tại ${merchant.name}.`, `Explore ${dept.name.toLowerCase()} at ${merchant.name}.`)
      : (ctx.vi ? merchant.blurbVi || merchant.blurbEn : merchant.blurbEn);
    const example = amount
      ? `<p class="meta">${t(`Với giỏ hàng mẫu £50, khoản quyên góp là ${amount}.`, `A £50 sample basket would allocate ${amount}.`)}</p>` : "";

    return `<div class="wrap page">
      ${button(dept ? "merchant" : "catalog", ctx.icon("left") + (dept ? e(merchant.name) : t("Tất cả cửa hàng", "All retailers")), "back")}
      <div class="detail-grid"><div>
        <section class="panel">${image}
          <div class="detail-heading"><span>${mark}</span><div><div class="category-text">${dept ? e(merchant.name) : retailCategory(ctx, merchant.category)}</div><h1>${e(heading)}</h1></div></div>
          ${description ? `<p>${e(description)}</p>` : ""}
        </section>
        ${window.GiveAI.spendingPanel(ctx,merchant,dept)}
        ${departmentCards(ctx, merchant, dept)}${dept ? "" : rateTable(ctx, merchant)}${shoppingGuide(ctx)}
        ${retailMedia?.source ? `<a class="gb-image-source" href="${e(retailMedia.sourcePage || retailMedia.source)}" target="_blank" rel="noopener noreferrer">${e(merchant.name)} · ${t("Nguồn biểu trưng","Logo source")}</a>` : ""}
      </div>
      <aside class="panel">
        <h2>${t("Tỷ lệ quyên góp minh hoạ", "Sample cashback rate")}</h2><div class="value">${rateLabel(ctx, rate)}</div>${example}
        <div class="org-choice" style="margin-top:18px;border-top:1px solid var(--line)">
          ${org ? ctx.orgMark(org) : `<span class="orgmark">${ctx.icon("heart")}</span>`}
          <div><div class="meta">${t("Tổ chức đã chọn", "Your cashback recipient")}</div><b>${org ? e(orgName(ctx, org)) : t("Chưa chọn tổ chức", "No cause selected")}</b></div>
          ${button("select", org ? t("Thay đổi", "Change") : t("Chọn", "Choose"), "textbtn")}
        </div>
        <div class="action-row">${merchant.url ? button("checkout", t("Đến cửa hàng Anh", "Visit UK store")) : ""}${sampleButton(ctx)}</div>
      </aside></div></div>`;
  }

  function withOrg(ctx, proceed) {
    const org = selectedOrg(ctx, ctx.org);
    if (org) { proceed(org); return; }
    ctx.selectOrg(chosen => {
      const confirmed = selectedOrg(ctx, chosen || ctx.org);
      if (confirmed) proceed(confirmed);
    });
  }

  function checkout(ctx, merchant, requestedDepartment) {
    if (!merchant?.url) return;
    const dept = departmentOf(merchant, requestedDepartment);
    active = {ctx, merchant, dept};
    withOrg(ctx, async org => {
      const {t, escape: e} = ctx;
      const visiting = location.hash;
      let tracked=null;
      try {tracked=await window.WeAccount.partnerUrl(merchant.id,org.id);}
      catch(error){ctx.notify(error.message);return;}
      if(location.hash!==visiting || ctx.org?.id!==org.id)return;
      active = {ctx, merchant, dept, org};
      ctx.modal(`<div class="dialog-body">
        <div class="dialog-top"><h2>${t("Mua sắm tại ", "Shop at ")}${e(merchant.name)}</h2></div>
        <div class="detail-heading">${ctx.orgMark(org)}<div><span class="meta">${t("Tổ chức đã chọn", "Your cashback recipient")}</span><h3>${e(orgName(ctx, org))}</h3></div></div>
        <p>${tracked ? t("Cửa hàng này đã kết nối. Nếu đơn hàng đủ điều kiện, tiền hoàn lại do cửa hàng báo cáo sẽ được phân bổ cho tổ chức đã chọn.","This retailer feed is connected. Eligible cashback reported for this shopping visit will be allocated to your selected cause.") : t("Bạn sẽ đến trang mua sắm tại Anh. Đơn mua thực tế qua liên kết này không tạo quyên góp. Để xem cách tính quyên góp bằng bảng Anh, hãy thử đơn hàng minh hoạ.", "This link opens the retailer’s UK website. Real purchases through it do not generate donations. To see how a donation is calculated in pounds, try a sample order.")}</p>
        <div class="action-row"><a class="primary" data-wm-action="outbound" href="${e(tracked || dept?.url || merchant.url)}" target="_blank" rel="noopener noreferrer">${t("Đến ", "Visit ")}${e(merchant.name)}</a>${sampleButton(ctx)}</div>
      </div>`);
    });
  }

  document.addEventListener("click", event => {
    const control = event.target.closest("[data-wm-action]");
    if (!control || !active) return;
    const {ctx, merchant, dept, org} = active;
    switch (control.dataset.wmAction) {
      case "catalog": ctx.go("catalog"); break;
      case "merchant": ctx.go("merchant/" + merchant.id); break;
      case "department": ctx.go("merchant/" + merchant.id + "/" + control.dataset.wmIndex); break;
      case "checkout": checkout(ctx, merchant, dept); break;
      case "select": ctx.selectOrg(() => ctx.refresh()); break;
      case "outbound": ctx.close(); break;
      case "demo": {
        const sample = dept ? {...merchant, name: `${merchant.name} · ${departmentName(ctx, dept)}`, department:dept.name, rate: dept.rate} : merchant;
        const proceed = charity => window.WeAccount.openDemo(ctx, sample, charity);
        if (org) proceed(org);
        else withOrg(ctx, proceed);
        break;
      }
    }
  });

  window.WeMerchant = {render, checkout};
})();
