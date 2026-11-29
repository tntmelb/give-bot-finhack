// All department rates are illustrative inputs to the UK sample-order flow.
(() => {
  const departments = {
    amazon: [
      ["Books","Sách","book","2%","https://www.amazon.co.uk/s?i=stripbooks"],
      ["Electronics","Điện tử","tech","1%","https://www.amazon.co.uk/s?i=electronics"],
      ["Home & Kitchen","Nhà cửa & bếp","home","2%","https://www.amazon.co.uk/s?i=kitchen"],
      ["Beauty","Làm đẹp","beauty","2%","https://www.amazon.co.uk/s?i=beauty"],
      ["Sports","Thể thao","sport","1.5%","https://www.amazon.co.uk/s?i=sports"],
      ["Garden","Sân vườn","outdoor","1.5%","https://www.amazon.co.uk/s?i=outdoor"],
      ["Fashion","Thời trang","shirt","2%","https://www.amazon.co.uk/s?i=fashion"],
      ["Luggage","Hành lý","bag","1.5%","https://www.amazon.co.uk/s?i=luggage"]
    ],
    adidas: [
      ["Running","Chạy bộ","run","4%","https://www.adidas.co.uk/running"],
      ["Trainers","Giày thể thao","shoes","4%","https://www.adidas.co.uk/shoes"],
      ["Football","Bóng đá","ball","3%","https://www.adidas.co.uk/football"],
      ["Gym & Training","Tập luyện","gym","3.5%","https://www.adidas.co.uk/gym_training"],
      ["Outdoor","Ngoài trời","outdoor","3%","https://www.adidas.co.uk/outdoor"],
      ["Clothing","Quần áo","shirt","4%","https://www.adidas.co.uk/clothing"],
      ["Bags","Túi xách","bag","3%","https://www.adidas.co.uk/bags"]
    ]
  };
  window.WE_BRANDS = Object.fromEntries(
    Object.entries(departments).map(([retailer, rows]) => [
      retailer,
      rows.map(([name, nameVi, icon, rate, url]) => ({name, nameVi, icon, rate, url}))
    ])
  );
})();
