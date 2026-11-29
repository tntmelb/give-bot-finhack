(() => {
  "use strict";

  function projectLink(ctx, org, label) {
    return '<a class="textbtn official-project" href="' + ctx.escape(org.url) + '" target="_blank" rel="noopener noreferrer">' +
      ctx.escape(label) + ctx.icon("external") + '</a>';
  }

  function card(ctx, org) {
    const {t, escape: e} = ctx;
    const chosen = ctx.org?.id === org.id;
    const metrics = GiveEvidence.projectMetrics(org.id);
    return `<a class="org-card uk-project-card" href="#org/${org.id}">
      ${ctx.orgImage(org)}
      <span class="org-card-body"><span class="category-text">${chosen ? ctx.icon("check") + " " + t("Đã chọn", "Your chosen charity") : e(t(...org.category))}</span>
      <strong>${e(t(...org.project))}</strong><span class="uk-project-by">${e(org.name)} · ${e(t(...org.area))}</span>
      <span>${e(t(...org.blurb))}</span><span class="gb-card-score">${ctx.icon("insight")}${t("Điểm bằng chứng tác động","Impact evidence")} · ${metrics.score}/100</span>
      <span class="link">${t("Xem dự án","View project")}</span></span></a>`;
  }

  function list(ctx) {
    const {t} = ctx;
    return `<section class="page wrap"><div class="page-title"><h1>${t("Dự án", "Explore causes")}</h1></div>
      <nav class="tabbar" aria-label="${t("Cộng đồng", "Community")}"><a class="active" aria-current="page" href="#organizations">${t("Tổ chức từ thiện","Charities")}</a>
      <a href="#community">${t("Nhóm","Groups")}</a></nav>
      <div class="page-title"><h2>${t("Các dự án từ thiện tại Anh", "UK charity projects")}</h2>
      <p>${t("Chọn dự án bạn muốn hỗ trợ qua lần mua sắm mẫu tiếp theo.", "Choose the charity you’d like to support with your next sample shop.")}</p></div>
      <div class="org-grid">${ctx.orgs.map(org => card(ctx, org)).join("")}</div></section>`;
  }

  function detail(ctx, id) {
    const org = ctx.orgs.find(item => item.id === id);
    if (!org) return list(ctx);
    const {t, escape: e} = ctx;
    const chosen = ctx.org?.id === id;
    const choose = chosen
      ? `<p class="selected-tag">${ctx.icon("check")}${t("Tổ chức bạn đã chọn", "Your chosen charity")}</p>
        <div class="action-row"><a class="primary" href="#catalog">${t("Khám phá cửa hàng","Browse UK shops")}</a>
        <a class="secondary" href="#organizations">${t("Thay đổi","Change")}</a></div>`
      : `<p>${t("Thử một đơn hàng bằng bảng Anh với tổ chức này.", "See how a sample shopping donation would work for this charity.")}</p>
        <button type="button" class="primary" data-featured-charity="${org.id}">${t("Chọn tổ chức này","Choose this charity")}</button>`;
    return `<section class="page wrap"><a class="back" href="#organizations">${ctx.icon("back")}${t("Tất cả các dự án","All charity projects")}</a>
      <div class="detail-grid"><div><section class="panel org-cover-panel">${ctx.orgImage(org)}
        <div class="panel-pad"><div class="category-text">${e(t(...org.category))} · ${e(t(...org.area))}</div>
        <h1>${e(t(...org.project))}</h1><div class="cause-byline">${e(org.name)}</div>
        <p>${e(t(...org.blurb))}</p><p>${e(t(...org.story))}</p>
        ${projectLink(ctx, org, t(...org.action))}<small class="cause-credit">${t("Nguồn ảnh","Photo credit")} · <a href="${e(org.photoSource || org.url)}" target="_blank" rel="noopener noreferrer">${e(org.photoCredit || org.name)}</a></small></div></section>${GiveAI.projectPanel(ctx,org.id)}${GiveEvidence.projectPanel(ctx,org.id)}</div>
      <aside><section class="panel"><h2>${t("Đơn hàng mẫu của bạn","Your sample orders")}</h2>${choose}</section>
        <section class="panel"><h2>${t("Minh bạch quyên góp","Donation transparency")}</h2>
        <p>${t("Các đơn hàng mẫu được lưu trên thiết bị của bạn. Bạn có thể tìm hiểu hoặc ủng hộ trực tiếp qua trang của tổ chức.", "Your cashback receipts show how each sample allocation was calculated. Visit the project’s official page to get involved directly.")}</p>
        <div class="action-row"><a class="textbtn" href="#transparency">${t("Xem hoạt động mẫu","View sample activity")}</a>
        <a class="textbtn" href="#tokens/${org.id}">${t("Thẻ đóng góp của tôi","My impact token")}</a></div></section></aside></div></section>`;
  }

  window.WeOrg = {list, detail, projectLink};
})();
