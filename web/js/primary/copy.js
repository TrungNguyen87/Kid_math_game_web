// The same skill band may have a different name in each school system.
// Bands are a practice guide. They do not imply an official curriculum match.
const labels = {
  "nav.primary": ["Basisschool", "Primary school", "Tiểu học"],
  "primary.link": ["Oefen per groep", "Practise by grade", "Luyện tập theo lớp"],
  "primary.choose": ["Kies je groep", "Choose your grade", "Chọn lớp của em"],
  "primary.intro": [
    "Kies een spel. Haal 4 van de 5 goed voor een medaille. Neem rustig de tijd!",
    "Pick a game. Get 4 out of 5 right to earn a medal. Take your time!",
    "Chọn một trò chơi nhé! Em sẽ nhận huy chương nếu trả lời đúng ít nhất 4 trong 5 câu. Cứ thong thả suy nghĩ."
  ],
  "primary.review": ["Van alles wat", "Try all five skills", "Thử sức với 5 nhóm kỹ năng"],
  "primary.menu": ["Alle oefeningen", "All activities", "Tất cả bài tập"],
  "primary.listen": ["Lees voor", "Read aloud", "Đọc cho em nghe"],
  "primary.noVoice": ["Geen voorleesstem beschikbaar.", "No reading voice available.", "Thiết bị chưa có giọng đọc phù hợp."],
  "primary.best": ["Beste score", "Best score", "Kết quả tốt nhất"],
  "primary.done": ["Medaille verdiend!", "You earned a medal!", "Em giành được huy chương rồi!"],
  "primary.again": ["Nog een rondje", "Try another round", "Luyện thêm một lượt"],
  "primary.advance": ["Volgende stap", "Next step", "Sang bước tiếp theo"],
  "primary.result": ["Bekijk resultaat", "See results", "Xem kết quả"],
  "primary.steps": ["Stap", "Step", "Bước"],
  "primary.good": ["Goed zo!", "Well done!", "Đúng rồi!"],
  "primary.look": ["Kijk hoe het werkt", "Let's work it out", "Cùng xem cách giải nhé"],
  "primary.correct": ["Antwoord", "Answer", "Đáp án"],
  "primary.game": ["Naar het spel", "Open original game", "Chơi trò gốc"],
  "primary.warmup": ["Ontdekken", "Explore", "Làm quen"],
  "primary.practice": ["Oefenen", "Practise", "Luyện tập"],
  "primary.stretch": ["Uitdaging", "Challenge", "Thử thách"],
  "primary.count": ["Hoeveel zie je?", "How many can you see?", "Em đếm được bao nhiêu?"],
  "primary.fill": ["Wat hoort op de plek van het vraagteken?", "What goes in place of the question mark?", "Điền gì vào dấu hỏi?"],
  "primary.grow": ["Wat komt hierna?", "What comes next?", "Tiếp theo là gì?"],
  "primary.match": ["Welke hoort erbij?", "Which one matches?", "Chọn hình phù hợp nhé!"],
  "primary.target": ["Kies de juiste uitkomst.", "Pick the right result.", "Chọn kết quả đúng."],
  "primary.grade0": ["Groep 1", "Preschool", "Mầm non"],
  "primary.grade1": ["Groep 2", "Kindergarten", "Mẫu giáo lớn"],
  "primary.grade2": ["Groep 3", "Grade 1", "Lớp 1"],
  "primary.grade3": ["Groep 4", "Grade 2", "Lớp 2"],
  "primary.grade4": ["Groep 5", "Grade 3", "Lớp 3"],
  "primary.grade5": ["Groep 6", "Grade 4", "Lớp 4"],
  "primary.grade6": ["Groep 7", "Grade 5", "Lớp 5"],
  "primary.grade7": ["Groep 8", "Grade 6", "Ôn cuối cấp"],
  "primary.focus0": ["Tellen tot 5, vormen en plaatjes", "Counting to 5, shapes and pictures", "Đếm đến 5, nhận biết hình và đồ vật"],
  "primary.focus1": ["Tellen tot 10, patronen en letters", "Counting to 10, patterns and letters", "Đếm đến 10, tìm quy luật và làm quen với chữ cái"],
  "primary.focus2": ["Rekenen tot 20, woorden en korte zinnen", "Sums within 20, words and short sentences", "Cộng trừ trong phạm vi 20, đọc từ và câu ngắn"],
  "primary.focus3": ["Tientallen, groepjes en verhalen", "Tens, equal groups and stories", "Hàng chục, chia nhóm đều và đọc truyện"],
  "primary.focus4": ["Tafels, delen en de juiste woorden kiezen", "Times tables, sharing and words in context", "Nhân chia, phân số đơn giản và dùng từ trong câu"],
  "primary.focus5": ["Breuken, oppervlakte en verbanden", "Fractions, area and connecting ideas", "Phân số, diện tích và mối liên hệ giữa các ý"],
  "primary.focus6": ["Procenten, verhoudingen en conclusies", "Percentages, ratios and drawing conclusions", "Phần trăm, tỉ số và rút ra kết luận"],
  "primary.focus7": ["Redactiesommen, strategie en kritisch lezen", "Multi-step problems, strategy and critical reading", "Toán nhiều bước, tư duy chiến lược và đọc hiểu nâng cao"],
};

export function addPrimaryLabels(tables) {
  for (const [key, values] of Object.entries(labels)) {
    ["nl", "en", "vi"].forEach((lang, i) => { tables[lang][key] = values[i]; });
  }
}
