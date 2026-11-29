(() => {
  "use strict";

  function render(ctx) {
    const {t, escape: e} = ctx;
    const summaries = window.WeAccount.projectTotals();
    const money = pence => new Intl.NumberFormat(ctx.vi ? "vi-VN" : "en-GB", {style:"currency", currency:"GBP"}).format(pence / 100);
    const community = (window.GiveFunding?.projects?.() || []).filter(project => Object.hasOwn(summaries,project.id)).map(project=>({id:project.id,name:project.title,project:[project.groupName,project.groupName],logo:project.logo,isCampaign:true}));
    const rows = [...ctx.orgs,...community].map(org => {
      const record = summaries[org.id] || {count:0, pence:0};
      return `<a class="cause-ledger-row" href="#${org.isCampaign?"fundraiser":"org"}/${e(org.id)}">
        ${ctx.orgMark(org)}<span><b>${e(org.name)}</b><small>${e(t(...org.project))}</small></span>
        <span class="cause-ledger-value"><b>${money(record.pence)}</b><small>${record.count} ${t("đơn mẫu", record.count === 1 ? "sample order" : "sample orders")}</small></span></a>`;
    }).join("");
    return `<section class="wrap page"><div class="page-title"><h1>${t("Minh bạch quyên góp tại Anh","Giving ledger")}</h1>
      <p>${t("Xem số tiền minh hoạ từ các đơn mẫu của bạn theo từng tổ chức.", "See how your sample shopping cashback adds up by charity or community fundraiser.")}</p></div>
      <div class="detail-grid"><section class="panel"><h2>${t("Hoạt động của bạn theo tổ chức","Cashback by cause")}</h2>
      <div class="cause-ledger">${rows}</div><div class="action-row"><a class="secondary" href="#history">${t("Xem lịch sử đơn hàng","View order history")}</a></div></section>
      <aside><section class="panel"><h2>${t("Cách tính số tiền","How the amounts work")}</h2>
      <p>${t("Tổng cộng bao gồm các đơn mẫu bạn đã ghi trên thiết bị này. Mỗi đơn được tính một lần theo mức minh hoạ mà cửa hàng hiển thị.", "Each eligible sample order counts once at the retailer’s illustrative rate. Refunded orders are excluded.")}</p>
      <p>${t("Đây là bản minh hoạ độc lập. Các khoản này không được thu hoặc chuyển cho tổ chức.", "Give Bot is an independent demonstration. No money is collected or transferred to the featured charities.")}</p>
      <a class="textbtn" href="#organizations">${t("Khám phá các dự án","Explore the charity projects")}</a></section></aside></div></section>`;
  }

  window.WeTransparency = {render};
})();
