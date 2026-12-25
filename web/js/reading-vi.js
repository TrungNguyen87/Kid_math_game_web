// Vietnamese literacy practice uses native sound contrasts and everyday contexts.
// The first form is correct. The game shuffles choices before presenting them.
export const spellingVi = [
  ["con mèo|con mều|con mèu", "bông hoa|bông hooa|bông hwa", "cái bàn|cái bàngg|cái bàm", "xe đạp|xe đạb|xe đăp", "mặt trời|mặc trời|mặt chời", "cây bút|cây búc|cây bútt"],
  ["trường học|trườn học|trường họt", "bầu trời|bồ trời|bầu chời", "dòng sông|dòn sông|dòng songg", "cánh đồng|cán đồng|cánh đồn", "khu vườn|khu vường|khu vừn", "sân bóng|sân bón|sâng bóng"],
  ["nghỉ hè|nghĩ hè|nghị hè", "vui vẻ|vui vẽ|vui vẹ", "sạch sẽ|sạch sẻ|sạch sẹ", "dũng cảm|dủng cảm|dũng cãm", "cửa sổ|cữa sổ|cửa sỗ", "rực rỡ|rực rở|rựt rỡ"],
  ["chăm chỉ|trăm chỉ|chăm trỉ", "trăng tròn|chăng tròn|trăng chòn", "trò chơi|chò chơi|trò trơi", "chú chim|trú chim|chú trim", "trân trọng|chân trọng|trân chọng", "chong chóng|trong chóng|chong tróng"],
  ["xinh xắn|sinh xắn|xinh sắn", "sẵn sàng|xẵn sàng|sẵn xàng", "xanh xao|sanh xao|xanh sao", "sáng sớm|xáng sớm|sáng xớm", "xôn xao|sôn xao|xôn sao", "sâu sắc|xâu sắc|sâu xắc"],
  ["gia đình|da đình|ra đình", "giữ gìn|dữ gìn|giữ dìn", "dễ dàng|giễ dàng|dễ giàng", "rõ ràng|dõ ràng|rõ dàng", "giúp đỡ|dúp đỡ|giúp đở", "dịu dàng|rịu dàng|dịu giàng"],
  ["kiên nhẫn|kiên nhẩn|kiêng nhẫn", "nỗ lực|nổ lực|nỗ lựt", "bổ ích|bỗ ích|bổ ít", "kể chuyện|kễ chuyện|kể truyệnn", "ngạc nhiên|ngạt nhiên|ngạc nhiêng", "tưởng tượng|tưỡng tượng|tưởng tuợng"],
  ["xuất sắc|suất sắc|xuất xắc", "chính xác|chính sát|chín xác", "suy nghĩ|suy nghỉ|xuy nghĩ", "tiết kiệm|tiếc kiệm|tiết kiệp", "sáng kiến|sáng kiếng|xáng kiến", "quả quyết|quã quyết|quả khuyết"],
].map(level => level.map(row => row.split("|")));

export const vocabVi = [
  ["pic|🐱|mèo|cá|gà", "pic|🌻|hoa hướng dương|hoa hồng|hoa sen", "pic|🦀|cua|tôm|ốc", "pic|🚲|xe đạp|xe máy|ô tô"],
  ["opp|cao|thấp|lớn|rộng", "opp|nóng|lạnh|ấm|nắng", "opp|nhanh|chậm|sớm|vội", "opp|sáng|tối|trắng|trong"],
  ["syn|siêng năng|chăm chỉ|vội vàng|lười biếng", "syn|can đảm|dũng cảm|rụt rè|vui vẻ", "syn|bao la|rộng lớn|nhỏ bé|thấp thoáng", "syn|thân thiết|gần gũi|xa lạ|ồn ào"],
  ["ctx|Mặt trời ___ sau rặng tre lúc bình minh.|nhô lên|lặn xuống|nảy mầm", "ctx|Mưa tạnh, cầu vồng ___ trên bầu trời.|hiện ra|rơi xuống|bơi lội", "ctx|Đàn cá ___ dưới hồ.|tung tăng|ríu rít|vi vu", "ctx|Gió ___ qua kẽ lá.|rì rào|long lanh|lấp lánh"],
  ["mean|kiên trì|bền bỉ làm đến cùng|vội vàng bỏ cuộc|không chịu lắng nghe", "mean|khiêm tốn|không tự đề cao mình|sợ mọi người|luôn im lặng", "mean|đoàn kết|cùng nhau góp sức|chỉ lo cho mình|thi xem ai giỏi", "mean|tò mò|muốn biết điều lạ|không quan tâm|thiếu tự tin"],
  ["idiom|nhanh như chớp|rất nhanh|rất sáng|rất ồn", "idiom|chân lấm tay bùn|lao động đồng áng vất vả|không biết rửa tay|đi chơi dưới mưa", "idiom|nhát như thỏ đế|rất nhút nhát|chạy rất nhanh|thích ăn rau", "idiom|một nắng hai sương|làm lụng vất vả|thời tiết đẹp|nghỉ ngơi cả ngày"],
  ["proverb|Có công mài sắt, có ngày nên kim|Kiên trì sẽ thành công|Chỉ nên học nghề rèn|Làm việc càng nhanh càng tốt", "proverb|Uống nước nhớ nguồn|Biết ơn người giúp mình|Nhớ uống đủ nước|Chỉ dùng nước suối", "proverb|Lá lành đùm lá rách|Giúp người gặp khó khăn|Chăm tưới cây|Chỉ chọn lá lành", "proverb|Đi một ngày đàng, học một sàng khôn|Đi nhiều để mở mang hiểu biết|Đi nhanh để về sớm|Chỉ học trong một ngày"],
  ["ctx|Đội bóng đã ___ chiến thắng ở phút cuối.|giành|dành|rành", "ctx|Lan ___ một phần quà cho em gái.|dành|giành|rành", "ctx|Dù trời mưa, các bạn ___ đến lớp đúng giờ.|vẫn|nên|vì", "ctx|Bài phát biểu ngắn gọn mà ___, khiến ai cũng suy ngẫm.|sâu sắc|hời hợt|sơ sài"],
].map(level => level.map(row => {
  const [k,x,a,...w] = row.split("|");
  return {k,x,a,w};
}));

export const storyVi = {
  names:["Mai","Minh","Hà","Tuấn","An"], pets:["mèo","chó","thỏ","chuột hamster"],
  colors:["trắng","đen","nâu","xám"], petNames:["Bông","Su","Mít","Đốm"],
  days:["thứ bảy","chủ nhật","thứ sáu"], companions:["bố","mẹ","chị gái","ông ngoại"],
  foods:["bánh mì","xôi","bánh bao","cơm nắm"],
  places:["công viên","bãi biển","thư viện","sở thú"],
  activities:["thả diều","xây lâu đài cát","đọc truyện","ngắm hươu cao cổ"],
  pet:{text:"Nhà {name} có nuôi một chú {pet} màu {color}. {name} đặt tên cho chú là {petName}. Chiều nào đi học về, {name} cũng chơi cùng {petName}.",
    questions:[["pets","pet","Nhà {name} nuôi con gì?"],["colors","color","Bộ lông của {petName} có màu gì?"],["petNames","petName","{name} đặt tên cho thú cưng là gì?"]]},
  trip:{text:"Sáng {day}, {name} cùng {companion} đến {place}. Ở đó, {name} thích nhất là được {activity}. Lúc về, hai người ghé mua {food} để ăn trưa.",
    questions:[["days","day","{name} đi chơi vào ngày nào?"],["companions","companion","Ai đi cùng {name}?"],["places","place","Hai người đến đâu?"],["activities","activity","{name} thích làm gì nhất ở đó?"],["foods","food","Hai người mua gì để ăn trưa?"]]},
};

function passage(level, title, text, ...items) {
  return {level, title:{vi:title}, text:{vi:text}, questions:items.map(item => {
    const [type,q,a,...w] = item.split("|");
    return {type,vi:{q,a,w}};
  })};
}

export const passagesVi = [
  passage(2,"Chiếc ô vàng","Sáng nay, Hà mang theo chiếc ô vàng dù trời nắng. Tan học, mưa rơi ào ào. Thấy Mai đứng nép bên cổng, Hà chạy lại. Hai bạn cùng che ô đi về.",
    "who|Ai mang ô đến trường?|Hà|Mai|Cô giáo",
    "order|Khi nào trời đổ mưa?|Lúc tan học|Lúc đến lớp|Giữa đêm",
    "infer|Việc Hà chạy lại cho thấy điều gì?|Hà muốn giúp bạn|Hà muốn đi một mình|Hà bị mất ô"),
  passage(2,"Một mầm xanh","Nam đặt hạt đậu lên lớp bông ẩm trong cốc. Mỗi sáng, em nhỏ vài giọt nước lên bông. Đến ngày thứ ba, một chiếc rễ trắng bé xíu nhú ra.",
    "who|Hạt đậu được đặt lên đâu?|Bông ẩm|Cát khô|Đá cuội",
    "refer|Từ “em” chỉ ai?|Nam|Chiếc rễ|Hạt đậu",
    "order|Ngày thứ ba có gì mới?|Hạt đậu ra rễ|Cây ra hoa|Cây có quả"),
  passage(3,"Bưu điện trong lớp","Lớp 4A đặt một chiếc hộp bên cửa sổ. Mỗi bạn có thể bỏ vào đó một lá thư cảm ơn. Chiều thứ sáu, lớp trưởng mở hộp rồi chuyển thư. Hôm nay, Huy nhận được một lá thư vì đã cho bạn mượn bút.",
    "who|Ai chuyển thư?|Lớp trưởng|Huy|Cô giáo",
    "refer|“Đó” trong câu thứ hai chỉ gì?|Chiếc hộp|Cửa sổ|Lá thư",
    "why|Vì sao Huy được cảm ơn?|Bạn ấy cho mượn bút|Bạn ấy làm hộp|Bạn ấy chuyển thư"),
  passage(3,"Làm dấu trang","Đầu tiên, cắt bìa thành hình chữ nhật dài. Tiếp theo, vẽ hình em thích lên bìa. Cuối cùng, đục một lỗ ở đầu tấm bìa và luồn dây qua. Thế là em có thể đánh dấu trang đang đọc mà không cần gấp góc sách.",
    "order|Sau khi cắt bìa, em làm gì?|Vẽ hình|Luồn dây|Gấp góc sách",
    "signal|Cụm từ nào báo hiệu bước cuối?|Cuối cùng|Đầu tiên|Tiếp theo",
    "purpose|Đoạn văn giúp em làm gì?|Làm dấu trang|Viết truyện|Đóng sách"),
  passage(4,"Góc sách dưới cầu thang","Trước đây, khoảng trống dưới cầu thang chỉ để chổi. Từ khi lớp em kê thêm kệ sách và vài chiếc ghế nhỏ, nơi ấy lúc nào cũng có bạn ghé đọc. Tuy góc đọc sách khá hẹp nhưng ai cũng thích vì ở đó rất yên tĩnh.",
    "main|Đoạn văn kể về điều gì?|Một góc trống trở thành nơi đọc sách|Cách quét cầu thang|Một buổi mua sách",
    "signal|Cặp từ nào nêu hai ý tương phản?|Tuy … nhưng|Từ khi … và|Vì … ở đó",
    "why|Vì sao các bạn thích góc đọc sách?|Ở đó yên tĩnh|Có nhiều đồ chơi|Nơi đó rất rộng"),
  passage(4,"Cây bàng thay áo","Sau mấy ngày gió lạnh, lá bàng chuyển từ xanh sang đỏ sẫm. Chẳng bao lâu, sân trường đã trải một tấm thảm đỏ. Lũ trẻ chọn những chiếc lá nguyên vẹn, ép vào vở để dành làm thiệp.",
    "word|“Tấm thảm đỏ” ở đây là gì?|Lá bàng rụng đầy sân|Một tấm vải|Hoa phượng",
    "order|Việc gì xảy ra trước tiên?|Lá đổi màu|Lũ trẻ ép lá|Lũ trẻ làm thiệp",
    "purpose|Các bạn ép lá để làm gì?|Làm thiệp|Nhóm lửa|Trang trí sân"),
  passage(5,"Chuyến xe đặc biệt","Mỗi sáng thứ tư, một chiếc xe chở sách dừng trước nhà văn hóa xã. Người đọc được mượn hai cuốn và trả vào tuần sau. Bà tôi gọi đó là chuyến xe tuyệt nhất, vì từ ngày có xe, bà không phải đi xa để tìm sách nữa.",
    "fact|Chi tiết nào có thể kiểm chứng bằng cách đếm?|Mỗi người được mượn hai cuốn|Đây là chuyến xe tuyệt nhất|Sách trên xe hay nhất",
    "refer|Bà gọi điều gì là “chuyến xe tuyệt nhất”?|Chuyến xe chở sách|Chuyến xe đi chợ|Chuyến xe buýt đến trường",
    "infer|Trước đây, bà gặp khó khăn gì?|Nơi có sách ở xa|Bà không biết đọc|Bà không có thời gian đọc"),
  passage(5,"Buổi đổi đồ","Thứ bảy này, câu lạc bộ xanh mời các bạn mang đồ chơi còn tốt đến sân trường. Mỗi món được đổi lấy một phiếu. Bạn có thể dùng phiếu để chọn món khác. Xin đừng mang đồ bị hỏng vì chúng có thể làm bạn khác bị thương.",
    "purpose|Thông báo nhằm mục đích gì?|Mời tham gia đổi đồ|Bán đồ chơi mới|Tuyển thợ sửa đồ",
    "why|Vì sao không nhận đồ hỏng?|Để bảo đảm an toàn|Vì không có phiếu|Vì sân nhỏ",
    "infer|Mang ba món hợp lệ thì nhận được gì?|Ba phiếu|Một phiếu|Ba nghìn đồng"),
  passage(6,"Mái nhà xanh","Trường em trồng cây trên một phần mái thư viện. Vào buổi trưa, lớp học dưới phần mái này thường mát hơn lớp bên cạnh. Tuy vậy, hai lớp có số cửa sổ khác nhau. Cô giáo đề nghị đo thêm nhiệt độ ở hai phòng có cùng số cửa sổ trước khi kết luận.",
    "main|Cả lớp đang tìm hiểu điều gì?|Ảnh hưởng của mái trồng cây đến nhiệt độ|Giá sách trong thư viện|Số phòng trong trường",
    "signal|“Tuy vậy” báo hiệu điều gì?|Một điểm cần cân nhắc thêm|Một ví dụ giống hệt|Một mốc thời gian",
    "infer|Vì sao cần chọn phòng có cùng số cửa sổ?|Để so sánh công bằng hơn|Để có chỗ trồng cây|Để giảm số lần đo"),
  passage(6,"Có nên tắt đèn sân trường?","Một nhóm học sinh đề nghị tắt bớt đèn sân trường sau giờ học để tiết kiệm điện. Bác bảo vệ đồng ý, nhưng lưu ý rằng câu lạc bộ bóng rổ vẫn tập đến sáu giờ. Cuối cùng, trường quyết định chỉ tắt đèn ở những khu vực không còn người sử dụng.",
    "who|Ai nhắc tới giờ tập bóng rổ?|Bác bảo vệ|Huấn luyện viên|Hiệu trưởng",
    "infer|Hai điều nhà trường muốn dung hòa là gì?|Tiết kiệm điện và bảo đảm đủ sáng|Tăng giờ tập và giảm giờ học|Mua bóng và sửa sân",
    "fact|Câu nào nêu một quyết định đã được đưa ra?|Trường chỉ tắt đèn ở khu không còn người|Nên tắt hết đèn ngay|Bóng rổ là môn hay nhất"),
  passage(7,"Vườn hoa và đàn bướm","Tháng tư, nhóm sinh học đếm được 18 lượt bướm ghé vườn trong một giờ. Tháng năm, sau khi trồng thêm hoa, các bạn ghi nhận 32 lượt trong hai giờ. Một bạn reo lên rằng hoa mới đã thu hút nhiều bướm hơn. Linh đề nghị tính số lượt trung bình mỗi giờ và ghi lại cả thời tiết trong lần quan sát tới.",
    "infer|So theo từng giờ, tháng năm có bao nhiêu lượt?|16 lượt|32 lượt|18 lượt",
    "why|Vì sao không nên chỉ so tổng số lượt?|Thời gian quan sát khác nhau|Hoa chưa được trồng|Bướm không ghé vườn",
    "main|Bài học chính từ câu chuyện là gì?|Cần xem cách thu thập số liệu trước khi kết luận|Cứ trồng hoa là bướm sẽ tới nhiều hơn|Chỉ nên đếm bướm vào tháng tư"),
  passage(7,"Lá thư gửi ban biên tập","Em rất thích chuyên mục giới thiệu sách của báo trường. Tuy nhiên, tháng vừa rồi cả bốn bài đều viết về truyện phiêu lưu. Nếu mỗi tuần mời một lớp giới thiệu một cuốn sách thuộc thể loại khác nhau, có lẽ nhiều bạn sẽ tìm được cuốn sách hợp sở thích hơn. Lớp em xin góp bài đầu tiên về một tập thơ.",
    "purpose|Người viết muốn làm gì?|Đề xuất cách làm chuyên mục đa dạng hơn|Đòi ngừng in báo|Quảng cáo truyện phiêu lưu",
    "fact|Chi tiết nào có thể kiểm tra bằng cách đọc lại báo?|Bốn bài đều giới thiệu truyện phiêu lưu|Mọi bạn đều thích thơ|Chuyên mục này hay nhất",
    "infer|Cụm “có lẽ” thể hiện điều gì?|Đây là dự đoán của người viết|Đây là điều đã được chứng minh|Đây là yêu cầu bắt buộc"),
];
