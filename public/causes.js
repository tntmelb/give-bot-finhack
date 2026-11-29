(() => {
  "use strict";
  // Each programme links to the charity's own account of its work.
  window.WE_ORGS = [
    {
      id: "foodcycle", name: "FoodCycle", category: ["Thực phẩm và cộng đồng", "Food & community"],
      project: ["Bữa ăn cộng đồng", "Community meals"],
      area: ["Anh và xứ Wales", "England and Wales"],
      blurb: ["Các tình nguyện viên nấu bữa chay miễn phí từ thực phẩm dư thừa để mọi người cùng dùng bữa.", "Local volunteers turn surplus food into free vegetarian meals that neighbours can share."],
      story: ["Mọi người có thể đến địa điểm tổ chức hằng tuần mà không cần đặt chỗ hoặc giấy giới thiệu. Các tình nguyện viên chuẩn bị bữa ăn để khách có dịp trò chuyện và gặp gỡ những người sống gần mình.", "Anyone can take a seat at a weekly FoodCycle meal. Volunteers collect spare ingredients, cook together and welcome guests. You can find a meal near you and turn up without a booking or referral."],
      action: ["Tìm bữa ăn cùng FoodCycle", "Find a FoodCycle meal"],
      url: "https://foodcycle.org.uk/Community-Meals/"
    },
    {
      id: "booktrust", name: "BookTrust", category: ["Đọc sách cho trẻ nhỏ", "Early years reading"],
      project: ["Bookstart Baby", "Bookstart Baby"],
      area: ["Anh, xứ Wales và Bắc Ireland", "England, Wales and Northern Ireland"],
      blurb: ["Các gia đình được tặng sách để đọc cùng con trong năm đầu đời.", "Families receive a free book pack to share stories with their baby during the first year."],
      story: ["Các thư viện, nhân viên y tế cộng đồng và đối tác địa phương trao bộ sách cho gia đình có trẻ dưới một tuổi. Mỗi bộ có một cuốn sách, một con rối ngón tay và gợi ý để người lớn đọc sách cùng bé.", "Health visitors, libraries and other local services give families a Bookstart Baby pack before their child turns one. A book, a finger puppet and tips for reading aloud help parents and carers make story time part of the day."],
      action: ["Tìm hiểu về Bookstart Baby", "Explore Bookstart Baby"],
      url: "https://www.booktrust.org.uk/how-we-help/programmes/bookstart-baby/"
    },
    {
      id: "woodlandtrust", photoCredit: "Hartsfield JMI School", photoSource: "https://www.hartsfield.herts.sch.uk/news/?nid=2&pid=42&storyid=296", name: "Woodland Trust", category: ["Thiên nhiên", "Nature & woodland"],
      project: ["Cây miễn phí cho trường học và cộng đồng", "Free trees for schools and communities"],
      area: ["Anh, Scotland và xứ Wales", "England, Scotland and Wales"],
      blurb: ["Trường học và nhóm cộng đồng có thể đăng ký nhận cây giống bản địa để trồng tại địa phương.", "Schools and community groups can apply for free native saplings to plant in their neighbourhood."],
      story: ["Nhóm tham gia chọn gói cây phù hợp với sân trường, hàng rào hoặc không gian xanh công cộng. Woodland Trust cung cấp cây và hướng dẫn trồng, còn nhóm địa phương chuẩn bị đất và chăm sóc cây.", "A school can grow an outdoor classroom. A community group can plant a hedge or a small wood. The Woodland Trust supplies tree packs and planting guidance, and local groups prepare the ground and care for the saplings."],
      action: ["Khám phá các gói cây", "Explore the free tree packs"],
      url: "https://www.woodlandtrust.org.uk/plant-trees/schools-and-communities/"
    },
    {
      id: "shelter", name: "Shelter", category: ["Nhà ở", "Housing & homelessness"],
      project: ["Đường dây tư vấn khẩn cấp về nhà ở", "Emergency housing helpline"],
      area: ["Anh", "England"],
      blurb: ["Đường dây miễn phí tư vấn cho những người vô gia cư hoặc có nguy cơ mất nhà ở Anh.", "Shelter’s free helpline gives housing advice to people in England who are homeless or at risk of losing their home."],
      story: ["Người cần giúp đỡ về nhà ở có thể trao đổi với tư vấn viên, kể cả khi không có chỗ ngủ qua đêm hoặc nhà ở không an toàn. Trang chính thức của Shelter có thông tin về đối tượng được hỗ trợ, giờ hoạt động và cách liên hệ.", "Someone facing the loss of their home, an unsafe home or a night with nowhere to stay can speak to an adviser about their options. Shelter explains who the service can help, how to reach it and when the lines are open."],
      action: ["Xem dịch vụ trên Shelter", "Visit Shelter’s helpline page"],
      url: "https://england.shelter.org.uk/get_help/helpline"
    },
    {
      id: "youngminds", name: "YoungMinds", category: ["Sức khoẻ tinh thần", "Youth mental health"],
      project: ["Đường dây hỗ trợ cha mẹ", "Parents Helpline"],
      area: ["Vương quốc Anh", "United Kingdom"],
      blurb: ["Cha mẹ và người chăm sóc có thể trao đổi về sức khoẻ tinh thần của con với tư vấn viên.", "Parents and main carers can talk through worries about a young person’s mental health with a trained adviser."],
      story: ["Tư vấn viên lắng nghe điều gia đình đang gặp phải, cùng suy nghĩ về bước tiếp theo và giới thiệu các dịch vụ phù hợp. YoungMinds công bố cách liên hệ và giờ hoạt động trên trang dịch vụ.", "Advisers listen to what is happening at home, help families think through a next step and point them towards relevant support. YoungMinds lists the current contact options and opening times on its service page."],
      action: ["Xem dịch vụ của YoungMinds", "Explore the Parents Helpline"],
      url: "https://www.youngminds.org.uk/parents-helpline/"
    },
    {
      // The logo comes from Catch22's site header (/app/themes/Catch22/dist/images/logo.svg).
      // The programme page below credits the photograph as "The Hive garden".
      id: "catch22", name: "Catch22", category: ["Cơ hội cho thanh niên", "Youth opportunities"],
      project: ["The Hive", "The Hive"],
      area: ["Camden, Luân Đôn", "Camden, London"],
      blurb: ["Tại The Hive, người trẻ từ 16 đến 24 tuổi có liên hệ với Camden có thể gặp gỡ bạn bè, tham gia hoạt động miễn phí và tìm hỗ trợ về sức khoẻ tinh thần hoặc việc làm.", "At The Hive, 16–24-year-olds connected to Camden can meet friends, join free workshops and get help with wellbeing or work."],
      story: ["Người trẻ có thể ghé câu lạc bộ để học hoặc tham gia các hoạt động như âm nhạc và kịch. Người sống tại Camden hoặc đăng ký bác sĩ gia đình ở Camden có thể tự đăng ký hỗ trợ cá nhân. Cố vấn việc làm cũng giúp chuẩn bị CV và tìm cơ hội học nghề.", "Young people can drop into the social hub to study or take part in activities such as music and drama. Camden residents and people registered with a Camden GP can self-refer for one-to-one mentoring. An employment adviser helps with CVs, interviews and finding apprenticeships."],
      action: ["Khám phá The Hive tại Camden", "Visit The Hive in Camden"],
      url: "https://www.catch-22.org.uk/find-services/the-hive/"
    }
  ];
})();
