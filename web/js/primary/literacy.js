import { PASSAGES, SPELLING, VOCAB } from "../reading-data.js";
import { passagesVi } from "../reading-vi.js";
import { card } from "./cards.js";

// Concrete nouns that a child can recognise before reading a full sentence.
const pictures = [
  ["🌙","maan","moon","trăng"], ["🐟","vis","fish","cá"], ["🚌","bus","bus","xe buýt"],
  ["🐱","kat","cat","mèo"], ["🥚","ei","egg","trứng"], ["🍎","appel","apple","táo"],
  ["🐶","hond","dog","chó"], ["☀️","zon","sun","mặt trời"], ["📚","boeken","books","sách"],
  ["🦆","eend","duck","vịt"], ["🍐","peer","pear","lê"], ["🦀","krab","crab","cua"],
  ["🐝","bij","bee","ong"], ["🚲","fiets","bike","xe đạp"], ["🏠","huis","house","nhà"],
  ["🚂","trein","train","tàu hỏa"], ["🌳","boom","tree","cây"], ["⭐","ster","star","sao"],
  ["👃","neus","nose","mũi"], ["🪁","vlieger","kite","diều"], ["🐯","tijger","tiger","hổ"],
  ["🍞","brood","bread","bánh mì"], ["🌽","mais","corn","ngô"], ["🐄","koe","cow","bò"],
];

// Complement the original spelling game with context, especially when both
// alternatives are real words. A row is sentence, correct form, two foils.
const context = {
  nl: [
    ["De trein ___ over de brug.","rijdt","rijd","rijt"],
    ["Ik ___ mijn fiets naast de school.","zet","zed","zett"],
    ["Gisteren ___ ik een brief aan oma.","schreef","schrijf","schrijft"],
    ["De kat heeft de hele nacht ___.","geslapen","geslaapen","geslaapt"],
    ["De kinderen ___ buiten als het droog is.","spelen","speelt","speelen"],
    ["Mijn zus ___ later dierenarts.","wordt","word","wort"],
    ["De bakker heeft het brood al ___.","gebakken","gebakt","gebaken"],
    ["De juf ___ het verhaal elke vrijdag.","vertelt","verteld","verteldt"],
    ["Het is gisteren hard gaan ___.","regenen","reegenen","regennen"],
    ["Morgen ___ de wedstrijd om tien uur.","begint","begind","begin"],
    ["Heb je de planten al water ___?","gegeven","gegeeven","gegeeft"],
    ["Het meisje ___ haar oma morgen op.","belt","beld","bel"],
  ],
  en: [
    ["The bird built ___ nest in a tree.","its","it's","its'"],
    ["I can ___ the moon from here.","see","sea","seen"],
    ["Please put the bag over ___.","there","their","they’re"],
    ["We ___ the game yesterday.","won","one","win"],
    ["I ate a juicy ___.","pear","pair","pare"],
    ["Please ___ your name on the card.","write","right","rite"],
    ["___ going to the library together.","They’re","Their","There"],
    ["I need ___ cups of flour.","two","too","to"],
    ["The dog wagged its ___.","tail","tale","tall"],
    ["She ___ her bike to school yesterday.","rode","road","ride"],
    ["The sea is calm and the sky is ___.","blue","blew","blow"],
    ["The wind ___ my hat away yesterday.","blew","blue","blows"],
  ],
  vi: [
    ["Em ___ một phần bánh cho bà.","dành","giành","rành"],
    ["Bố đang ___ xe vào sân.","dắt","giắt","rắt"],
    ["Đội của Lan đã ___ được cúp.","giành","dành","rành"],
    ["Chúng em ___ chân bên suối.","nghỉ","nghĩ","nghị"],
    ["Minh suy ___ rất lâu trước khi trả lời.","nghĩ","nghỉ","nghị"],
    ["Mẹ ___ em cách gấp áo.","chỉ","chĩ","chì"],
    ["Bé tập ___ tranh bằng bút màu.","vẽ","vẻ","vẹ"],
    ["Các bạn vui ___ ra về.","vẻ","vẽ","vẹ"],
    ["Ông em trồng một luống ___ xanh.","rau","dau","giau"],
    ["Chiếc lá nhẹ nhàng ___ xuống sân.","rơi","dơi","giơi"],
    ["Chị em đang ___ quần áo ngoài sân.","phơi","phới","phở"],
    ["Cô giáo nhắc em giữ ___ sách vở.","gìn","gỉn","dìn"],
  ],
};

function pictureTask({game,year,i,lang,step,say}) {
  const col = {nl:1,en:2,vi:3}[lang];
  const row = pictures[i%pictures.length];
  const [icon] = row;
  const word = row[col];
  const others = [1,5].map(k=>pictures[(i+k)%pictures.length]);
  if (game === "lezen") {
    if (!year) {
      const strip = [row,...others].map(r=>r[0]);
      const pos = (i+step)%3;
      return card([
        say("Wat zie je vooraan?", "Which comes first?", "Hình nào đứng đầu?"),
        say("Wat staat in het midden?", "Which is in the middle?", "Hình nào ở giữa?"),
        say("Wat zie je achteraan?", "Which comes last?", "Hình nào đứng cuối?"),
      ][pos],strip.join("   "),strip[pos],strip.filter((_,k)=>k!==pos),strip[pos]);
    }
    const name = ["Kim","Sam","An","Mai","Bo"][i%5];
    const second = ["Noa","Tom","Lan","Ben","Leo"][i%5];
    const sentence = year === 1 ? word : say(
      `${name} wijst naar dit plaatje: ${word}. ${second} kiest een ander plaatje.`,
      `${name} points to the picture labelled “${word}”. ${second} picks another picture.`,
      `${name} chỉ vào hình có chữ “${word}”. ${second} chọn hình khác.`);
    return card(year===1 ? say("Zoek het plaatje.", "Find the picture.", "Tìm hình đúng.") :
      say(`Waar wijst ${name} naar?`,`Which picture does ${name} point to?`,`${name} chỉ vào hình nào?`),
      sentence,icon,others.map(r=>r[0]),icon+" = "+word);
  }
  if (game === "woorden") {
    if (year===0) return card(say("Zoek dezelfde.", "Find the same picture.", "Tìm hình giống nhau."),
      icon,icon,others.map(r=>r[0]),icon+" = "+word);
    return card(say("Welk woord past erbij?", "Which word fits?", "Chọn từ đúng với hình."),
      icon,word,others.map(r=>r[col]),icon+" = "+word);
  }
  // Letter matching for non-readers, initial sounds, then fill a gap.
  const index = year<2 ? 0 : (step+i)%word.split(" ")[0].length;
  const correct = word[index].toUpperCase();
  const letters = Array.from(lang==="vi" ? "AĂÂBCDĐEÊGHIKLMNOÔƠPQRSTUƯVXY" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  const pool = letters.filter(letter=>letter!==correct);
  const wrong = [pool[i%pool.length],pool[(i+7)%pool.length]];
  if (year===0) return card(say("Zoek dezelfde letter.", "Match the letter.", "Tìm chữ giống mẫu."),
    correct,correct,wrong,correct+" "+word);
  const shown = year===1 ? word : word.slice(0,index)+"_"+word.slice(index+1);
  return card(year===1 ? say("Wat is de eerste letter?", "What is the first letter?", "Chữ cái đầu tiên là gì?") :
    say("Welke letter mist?", "Which letter is missing?", "Điền chữ còn thiếu."),
    icon+"  "+shown,correct,wrong,icon+" "+word.toUpperCase());
}

function read(ctx) {
  const {year,step,i,lang,say} = ctx;
  const names = lang==="vi" ? ["Mai","Bình","Lan","Tuấn","Vy","An","Hà","Nam"] :
    ["Sam","Noa","Kim","Finn","Mia","Ben","Sara","Mo"];
  const [x,y,z] = [0,1,2].map(k=>names[(i+k)%names.length]);
  if (year===3 || (year===4 && i%2===0)) {
    const texts = [
      [say("Wie gaat als tweede?", "Who goes second?", "Ai đi thứ hai?"),
        say(`Eerst gaat ${x} van de glijbaan. Dan is ${y} aan de beurt. ${z} gaat als laatste.`,
          `${x} goes down the slide first. Then it is ${y}’s turn. ${z} goes last.`,
          `${x} chơi cầu trượt trước. Tiếp theo là ${y}. Cuối cùng mới đến lượt ${z}.`),y],
      [say("Wie heeft het boek nu?", "Who has the book now?", "Bây giờ ai đang giữ sách?"),
        say(`${x} geeft een boek aan ${y}. Na het lezen geeft ${y} het aan ${z}.`,
          `${x} gives a book to ${y}. After reading it, ${y} passes it to ${z}.`,
          `${x} đưa sách cho ${y}. Đọc xong, ${y} chuyển sách cho ${z}.`),z],
      [say("Wie bleef droog?", "Who stayed dry?", "Ai không bị ướt?"),
        say(`${y} en ${z} springen in een plas. ${x} blijft onder de paraplu staan.`,
          `${y} and ${z} splash in a puddle. ${x} stays under the umbrella.`,
          `${y} và ${z} nhảy vào vũng nước. ${x} vẫn đứng dưới ô.`),x],
    ];
    const [prompt,text,answer] = texts[(step+i)%3];
    return card(prompt,text,answer,[x,y,z].filter(v=>v!==answer),text);
  }
  // New inference tasks alternate with close reading from the local library.
  if (year>=5 && i%2===0) {
    const tasks = [
      [say("Wie kwam als laatste aan?", "Who arrived last?", "Ai đến sau cùng?"),
        say(`${x} stond al bij de brug toen ${z} aankwam. Pas daarna verscheen ${y}.`,
          `${x} was already at the bridge when ${z} arrived. Only then did ${y} appear.`,
          `Khi ${z} đến cầu thì ${x} đã ở đó. Mãi sau ${y} mới tới.`),y,`${x} → ${z} → ${y}`],
      [say("Wie heeft de blauwe tas?", "Who has the blue bag?", "Ai có chiếc cặp màu xanh?"),
        say(`${x}, ${y} en ${z} hebben elk een andere tas: rood, blauw of geel. De rode is van ${y}. ${z} heeft geen blauwe tas.`,
          `${x}, ${y} and ${z} each have a different bag: red, blue or yellow. The red one belongs to ${y}. ${z} doesn't have the blue one.`,
          `${x}, ${y} và ${z} mỗi bạn có một chiếc cặp khác màu: đỏ, xanh hoặc vàng. Cặp đỏ là của ${y}. ${z} không có cặp xanh.`),
        x,`🔴 ${y} · 🟡 ${z} · 🔵 ${x}`],
      [say("Wie kan het verslag schrijven?", "Who can write the report?", "Ai có thể viết bản tin?"),
        say(`Alleen wie erbij was én aantekeningen maakte, schrijft het verslag. ${x} was ziek. ${y} en ${z} waren er allebei, maar alleen ${z} schreef iets op.`,
          `Only someone who attended and took notes can write the report. ${x} was away sick. ${y} and ${z} attended, but only ${z} took notes.`,
          `Người viết bản tin phải vừa tham dự vừa ghi chép. ${x} nghỉ ốm. Cả ${y} và ${z} đều tham dự nhưng chỉ ${z} ghi chép.`),z,`${z} ✓ + ✍️`],
    ];
    const [q,text,answer,why] = tasks[(Math.floor(i/2)+step+year)%3];
    return card(q,text,answer,[x,y,z].filter(v=>v!==answer),why);
  }
  const level = Math.min(7, year-2+Math.floor(step/4));
  const pool = (lang==="vi"?passagesVi:PASSAGES).filter(p=>p.level===level);
  const index = Math.floor(i/2);
  const story = pool[index%pool.length];
  const item = story.questions[(Math.floor(index/pool.length)+step)%3][lang];
  return card(item.q,story.text[lang],item.a,item.w,item.a);
}

export function literacy(ctx) {
  const {year,step,game,lang,i,say} = ctx;
  if (year<=2) return pictureTask(ctx);
  if (game==="lezen") return read(ctx);
  const level = Math.min(7,year-3+Math.floor(step/3));
  if (game==="spelling") {
    if (year>=4 && i%2===0) {
      const bank = context[lang];
      const [text,answer,...wrong] = bank[(Math.floor(i/2)+step)%bank.length];
      return card(say("Kies het juiste woord.", "Choose the missing word.", "Điền từ đúng vào câu."),
        text,answer,wrong,text.replace("___",answer));
    }
    const bank = SPELLING[lang][level];
    const item = bank[(year<4 ? i : Math.floor(i/2))%bank.length];
    if (Array.isArray(item)) {
      const [answer,...wrong] = item;
      return card(say("Welk woord is goed geschreven?", "Which spelling is correct?", "Từ nào viết đúng chính tả?"),
        "✏️",answer,wrong,answer);
    }
    return card(say("Vul het woord in.", "Complete the sentence.", "Chọn từ để hoàn thành câu."),
      item.s,item.a,item.w,item.s.replace("___",item.a));
  }
  const items = VOCAB[lang][Math.max(level,1)].filter(item=>item.k!=="odd");
  const item = items[Math.floor(i/2)%items.length];
  if (i%2===0) {
    const pairs = say(
      [["stil","luid"],["breed","smal"],["zwaar","licht"],["open","dicht"],["zacht","hard"],["veilig","gevaarlijk"],["vroeg","laat"],["koud","warm"],["leeg","vol"],["droog","nat"],["traag","snel"],["dichtbij","ver weg"]],
      [["quiet","loud"],["wide","narrow"],["heavy","light"],["open","closed"],["soft","hard"],["safe","dangerous"],["early","late"],["cold","warm"],["empty","full"],["dry","wet"],["slow","fast"],["near","far"]],
      [["yên tĩnh","ồn ào"],["rộng","hẹp"],["nặng","nhẹ"],["mở","đóng"],["mềm","cứng"],["an toàn","nguy hiểm"],["sớm","muộn"],["lạnh","ấm"],["rỗng","đầy"],["khô","ướt"],["chậm","nhanh"],["gần","xa"]]);
    const idx = (Math.floor(i/2)+step)%pairs.length;
    const [word,answer] = pairs[idx];
    return card(say("Wat is het tegenovergestelde?", "Which word means the opposite?", "Từ nào có nghĩa trái ngược?"),
      word,answer,[1,3].map(d=>pairs[(idx+d)%pairs.length][1]),word+" ↔ "+answer);
  }
  const prompt = {
    syn:say("Welk woord betekent bijna hetzelfde?", "Which word means nearly the same?", "Từ nào gần nghĩa nhất?"),
    opp:say("Wat is het tegenovergestelde?", "Which word means the opposite?", "Từ nào trái nghĩa?"),
    ctx:say("Vul de zin aan.", "Complete the sentence.", "Điền từ còn thiếu."),
  }[item.k] ?? say("Wat betekent dit?", "What does this mean?", "Câu hoặc từ này có nghĩa gì?");
  return card(prompt,item.x,item.a,item.w,item.k==="ctx"?item.x.replace("___",item.a):item.x+" → "+item.a);
}
