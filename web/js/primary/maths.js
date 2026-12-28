import { card, number, repeat, shapes, symbols } from "./cards.js";

// Each generator receives a school band, a step within it and a rotating
// example number. The worked answer always uses the same operands.
export function maths(ctx) {
  const { game, year, step, i, say, label } = ctx;
  if (year >= 2 && i%5 < Math.floor((step+1)/3)) return applied(ctx);
  const band = Math.floor(step / 4);
  const icon = symbols[i % symbols.length];
  const count = label("count");
  const fill = label("fill");
  const calc = label("target");
  const groups = (n, size) => repeat("(" + icon.repeat(size) + ")", n);
  const parts = (n, d) => "🟦".repeat(n) + "⬜".repeat(d - n);
  const a = 2 + i % (year < 4 ? 3 : 6 + band);
  const b = 2 + (Math.floor(i / 3) + step) % (3 + band * 2);
  const n = 1 + i % (year === 0 ? 5 : 10);
  const factor = [1,1,1,2,5,10,20,50][year];
  const unit = (a + band) * factor;
  const sum = (x, y) => number(calc, `${x} + ${y} = ?`, x + y, `${x} + ${y} = ${x+y}`);
  const halves = say("Hoeveel krijgt ieder?", "How many does each get?", "Mỗi bạn được bao nhiêu?");
  switch (game) {
    case "tafel": {
      if (year < 2 && band) {
        const first = 1 + i%(year ? 5 : 3);
        const second = 1 + Math.floor(i/3)%(year ? 5 : 2);
        const total = first + second;
        const line = `${first} + ${second} = ${total}`;
        if (band === 2) return number(fill, `${icon.repeat(first)} + ? = ${total}`, second, line);
        return number(count, `${icon.repeat(first)} + ${symbols[(i+2)%10].repeat(second)}`, total, line);
      }
      if (!year) return number(count, repeat(icon,n), n, repeat("●",n) + " = " + n);
      if (year === 1) return number(count, groups(2, n%5+1), 2*(n%5+1), `${n%5+1} + ${n%5+1} = ${2*(n%5+1)}`);
      const x = year === 2 ? 2 : year === 3 ? [2,5,10][i%3] : a + 1;
      const y = year < 4 ? n : b + [0,0,0,0,1,5,10,20][year] + band*2;
      if (year === 2 && y <= 5) return number(count, groups(x,y), x*y, `${y} + ${y} = ${x*y}`);
      if (year === 2) return sum(y,y);
      const product = x*y;
      if (year >= 4 && (i+step)%3 === 0) return number(fill, `${product} ÷ ${x} = ?`, y, `${x} × ${y} = ${product}`);
      if (year === 7 && i%2) {
        const c = 2 + band;
        return number(calc, `${x} × ${y} × ${c} = ?`, product*c, `${product} × ${c} = ${product*c}`, x);
      }
      return number(fill, `${x} × ${y} = ?`, product,
        y > 10 ? `${x} × 10 + ${x} × ${y-10} = ${product}` : repeat(String(y) + " +",x-1) + ` ${y} = ${product}`, x);
    }
    case "breuken": {
      if (year < 2) {
        const d = 2 + i % (year ? 6 : 3);
        const coloured = 1 + Math.floor(i/2)%d;
        if (band > 0) {
          const blue = "🟦".repeat(coloured);
          const white = "⬜".repeat(d-coloured);
          const picture = band === 1 ? white+blue : "🟦"+white+"🟦".repeat(coloured-1);
          return number(say("Hoeveel vakjes zijn wit?", "How many squares are white?", "Có mấy ô màu trắng?"), picture, d-coloured, `${d} − ${coloured} = ${d-coloured}`);
        }
        return number(say("Hoeveel blauwe vakjes?", "How many blue squares?", "Có mấy ô màu xanh?"), parts(coloured,d), coloured, `${coloured} 🟦 + ${d-coloured} ⬜ = ${d}`);
      }
      if (year <= 3) {
        const each = 1 + i % (year === 2 ? 5 : 10);
        return number(say("Deel eerlijk met z’n tweeën. ", "Share equally between two friends. ", "Chia đều cho hai bạn. ") + halves,
          year === 2 ? repeat(icon,each*2) : `${2*each} ${icon}`, each, `${2*each} = ${each} + ${each}`);
      }
      if (year === 4 || (year===5 && i%2)) {
        const d = 3 + i%6, p = 1 + (step + i)% (d-1);
        return card(say("Welk deel is blauw?", "What fraction is blue?", "Phần màu xanh chiếm bao nhiêu?"),
          parts(p,d), `${p}/${d}`, [`${p+1}/${d}`,`${p}/${d+1}`], `${p} 🟦 ÷ ${d} = ${p}/${d}`);
      }
      const d = 3 + i%8, p = 1 + step%(d-1);
      const mult = year === 5 ? 1 : year === 6 ? 2 : 3 + band;
      const k = 1 + i%3;
      return number(say("Welke teller ontbreekt?", "Find the missing numerator.", "Tìm tử số còn thiếu."),
        `${p}/${d} + ${k}/${mult*d} = ?/${mult*d}`, p*mult+k,
        `${p}/${d} = ${p*mult}/${mult*d} → ${p*mult} + ${k} = ${p*mult+k}`);
    }
    case "meten": {
      if (year < 2) {
        if (band) {
          const small = i%(year ? 7 : 3);
          const extra = 1+Math.floor(i/3)%2;
          const long = small+extra;
          const lines = "🟩".repeat(long)+"\n"+"🟨".repeat(small);
          if (band===2 && small>0) return number(say("Hoeveel blokjes langer is de groene rij?", "How many blocks longer is the green row?", "Hàng xanh dài hơn hàng vàng mấy ô?"),lines,extra,`${long} − ${small} = ${extra}`);
          return number(say("Hoeveel groene blokjes?", "Count the green blocks.", "Có mấy ô màu xanh lá?"),lines,long,long+" 🟩");
        }
        const long = repeat("▬",n);
        return number(say("Hoeveel blokjes lang?", "How many blocks long?", "Thanh này dài mấy khối?"),long,n, `${long} → ${n}`);
      }
      if (year === 2) {
        const hour = 1 + i%12;
        return card(say("Hoe laat is het?", "What hour does the clock show?", "Đồng hồ chỉ mấy giờ?"),
          String.fromCodePoint(0x1f54f+hour), hour, [hour%12+1,(hour+10)%12+1], `${hour}:00`);
      }
      if (year === 3) {
        const h = 1 + i%10, minutes = [15,30,45][(i+step)%3];
        return number(say("Hoeveel minuten?", "How many minutes pass?", "Đã trôi qua bao nhiêu phút?"),
          `${h}:00 → ${h}:${minutes}`, minutes, `${minutes} − 0 = ${minutes}`,15);
      }
      if (i%2 === 0) {
        const scale = year < 6 ? 100 : 1000;
        const extra = year > 4 ? b*10 : 0;
        const [large, small] = year < 6 ? ["m","cm"] : i%4 ? ["kg","g"] : ["L","mL"];
        return number(fill, `${a} ${large}${extra ? " " + extra + " " + small : ""} = ? ${small}`,
          a*scale+extra,`${a} × ${scale} + ${extra} = ${a*scale+extra}`,10);
      }
      const start = 25 + i%30, h = year===7 ? 23 : 8 + a;
      const end = b*2;
      return number(say("Hoeveel minuten reizen?", "How many minutes on the train?", "Chuyến tàu kéo dài bao nhiêu phút?"),
        `🚆 ${h}:${start} → ${(h+1)%24}:${String(end).padStart(2,"0")}`,60-start+end,`60 − ${start} + ${end} = ${60-start+end}`,5);
    }
    case "procenten": {
      if (year <= 2) {
        const d = [5, 10, 10][year], used = 1 + i%d;
        return number(say("Hoeveel vakjes zijn nog wit?", "How many squares are still white?", "Còn mấy ô màu trắng?"),
          parts(used,d), d-used, `${d} − ${used} = ${d-used}`);
      }
      if (year < 5) {
        const divisor = year === 3 ? 2 : [2,4,5][i%3];
        return number(say("Hoeveel is dit?", "How much is this?", "Kết quả là bao nhiêu?"),
          `1/${divisor} × ${n*divisor}`,n,`${n*divisor} ÷ ${divisor} = ${n}`);
      }
      const pct = [10,20,25,50,75][i%5];
      const base = (1 + Math.floor(i/5)%8 + band)*20;
      const part = base*pct/100;
      if (year===7 && i%2) return number(say("Wat betaal je na de korting?", "Price after the discount?", "Giá sau khi giảm là bao nhiêu?"),
        `🛒 €${base}  −${pct}%`,base-part, `${pct}% × ${base} = ${part} → ${base} − ${part} = ${base-part}`, 2);
      if (year===6 && i%2) return number(fill,`${part}/${base} = ?%`,pct,`${part} × 100 ÷ ${base} = ${pct}%`,5);
      return number(calc,`${pct}% × ${base} = ?`,part,`${base} × ${pct} ÷ 100 = ${part}`,2);
    }
    case "algebra": {
      if (year < 2) {
        const hidden = 1 + i%(year ? 7 : 4);
        return number(fill,`${icon} + ? = ${icon.repeat(hidden+1)}`,hidden,`1 + ${hidden} = ${hidden+1}`);
      }
      const x = n + (year>=3 ? unit : 0);
      if (year < 4) return number(fill,`? + ${b} = ${x+b}`,x,`${x+b} − ${b} = ${x}`);
      const k = year === 4 ? 0 : a*band + n;
      const y = x*b + k;
      if (year === 7) return number(fill,`(? + ${a}) × ${b} = ${(x+a)*b}`,x,`${(x+a)*b} ÷ ${b} − ${a} = ${x}`);
      return number(fill,`${b} × ?${k ? " + "+k : ""} = ${y}`,x,`(${y} − ${k}) ÷ ${b} = ${x}`);
    }
    case "meetkunde": {
      if (year < 2) {
        const s = shapes[i%5];
        if (band) {
          const times = 1 + (i+step)%3;
          const other = shapes[(i+1)%5];
          const row = Array.from({length:year ? 7 : 5}, (_,k) => (k*2+i)%(year ? 7 : 5) < times ? s : other);
          if (band===2) row.reverse();
          return number(say(`Hoe vaak zie je ${s}?`,`How many ${s} shapes can you find?`,`Có mấy hình ${s}?`),row.join(" "),times,repeat(s,times)+" = "+times);
        }
        return card(label("match"), `${s}  →  ?`,s,[shapes[(i+1)%5],shapes[(i+2)%5]],`${s} = ${s}`);
      }
      if (year===2) {
        const p = i%5;
        const diagrams = ["△","□","⬠","⬡","○"];
        const sides = [3,4,5,6,0][p];
        return number(say("Hoeveel rechte zijden?", "How many straight sides?", "Hình này có mấy cạnh thẳng?"),
          diagrams[p],sides,diagrams[p]+" → "+sides);
      }
      const w = a + i%5, h = b;
      if (year===3 || (year===4 && i%2)) return number(say("Hoeveel cm is de omtrek?", "What is the perimeter in cm?", "Chu vi bằng bao nhiêu cm?"),
        `▭  ${w} cm × ${h} cm`,2*(w+h),`${w} + ${h} + ${w} + ${h} = ${2*(w+h)}`,2);
      if (year===7 && i%2) return number(say("Inhoud in cm³?", "Volume in cm³?", "Thể tích bằng bao nhiêu cm³?"),
        `📦  ${w} cm × ${h} cm × ${n} cm`,w*h*n,`${w} × ${h} × ${n} = ${w*h*n}`,w);
      if (year>=6) return number(say("Oppervlakte in cm²? De basis en hoogte zijn gegeven.", "Find the area in cm² using the base and height.", "Biết đáy và chiều cao, tính diện tích theo cm²."),
        `△  ${w*2} cm ↔  ${h} cm ↕`,w*h,`${w*2} × ${h} ÷ 2 = ${w*h}`,w);
      return number(say("Oppervlakte in cm²?", "Area in cm²?", "Diện tích bằng bao nhiêu cm²?"),`▭  ${w} cm × ${h} cm`,w*h,`${w} × ${h} = ${w*h}`,w);
    }
    case "verhoudingen": {
      if (year<3) {
        const size = year===0 ? 1 : 2;
        const times = year===0 ? n : 1 + i%(year===1 ? 5 : 9);
        return number(say("Hoeveel in totaal?", "How many altogether?", "Có tất cả bao nhiêu?"),
          groups(times,size),times*size, repeat(String(size),times).replaceAll(" "," + ") + " = " + times*size);
      }
      const groupsCount = year===3 ? [2,5,10][Math.floor(i/3)%3] : b;
      if (year<=5) return number(say("Hoeveel appels heb je nodig?", "How many apples do you need?", "Cần bao nhiêu quả táo?"),
        `1 🥧 → ${a} 🍎\n${groupsCount} 🥧 → ? 🍎`, a*groupsCount,`${groupsCount} × ${a} = ${a*groupsCount}`);
      const speed = 10*(a+1);
      const mins = year===6 ? 30*n : 6*(n+step+1);
      return number(say("Hoe ver rijdt de bus in km?", "How far does the bus travel in km?", "Xe buýt đi được bao nhiêu km?"),
        `🚌 ${speed} km/h · ${mins} min`,speed*mins/60,`${speed} × ${mins} ÷ 60 = ${speed*mins/60}`,5);
    }
    case "getallen": {
      if (year < 2) {
        if (band === 2) return number(fill, `? → ${n}`, n-1, `${n} − 1 = ${n-1}`);
        if (band === 1) return number(fill, `${n-1} → ? → ${n+1}`, n, `${n-1} + 1 = ${n}`);
        return number(label("grow"), `${n-1} → ?`, n, `${n-1} + 1 = ${n}`);
      }
      if (year===2) return i%2 ? sum(a,n) : number(calc,`${n+a} − ${a} = ?`,n,`${n} + ${a} = ${n+a}`);
      if (year<6) {
        const place = 10 ** (year-2);
        const top = 1 + i%9, rest = (a*10+b)%place;
        return number(fill,`${top*place+rest} = ? × ${place} + ${rest}`,top,`${top} × ${place} = ${top*place}`);
      }
      if (year===6) return number(fill,`${unit} + ${a} × ${b} = ?`,unit+a*b,`${unit} + ${a*b} = ${unit+a*b}`,b);
      const root = 3 + i%15;
      return number(fill,`? × ? = ${root*root}  ( ? > 0 )`,root,`${root} × ${root} = ${root*root}`);
    }
  }
}

// Short practical problems. Alternate familiar operations with reasoning about
// the units, quantities and missing information in a story.
function applied({game,year,step,i,say}) {
  const x = 2 + i % [0,0,6,9,10,12,16,24][year];
  const y = 2 + Math.floor(i/3) % (year+2);
  const bonus = 1 + (step+i)%4;
  const higher = year >= 5;
  switch (game) {
    case "tafel": {
      const rows = year === 2 ? 2 : year === 3 ? [2,5,10][i%3] : y;
      const used = higher ? Math.min(bonus+1,rows*x) : 0;
      const prompt = higher
        ? say(`Er zijn ${rows} rijen van ${x} stoelen. Er blijven ${used} stoelen vrij. Hoeveel mensen zitten er?`,
          `There are ${rows} rows of ${x} seats. Only ${used} seats are empty. How many people are seated?`,
          `Rạp có ${rows} hàng ghế, mỗi hàng ${x} ghế. Chỉ còn ${used} ghế trống. Có bao nhiêu người đang ngồi?`)
        : say(`In elke rij zitten ${x} kinderen. Hoeveel kinderen zitten er in ${rows} rijen?`,
          `There are ${x} children in each row. How many children are in ${rows} rows?`,
          `Mỗi hàng có ${x} bạn. Hỏi ${rows} hàng có tất cả bao nhiêu bạn?`);
      const total = rows*x-used;
      const work = year === 2 ? `${x} + ${x}` : `${rows} × ${x}` + (used ? " − "+used : "");
      return number(prompt,"🎭",total,work+" = "+total);
    }
    case "breuken": {
      const d = year <= 3 ? 2 : y;
      const p = higher ? 1 + i%(d-1) : 1;
      const text = year <= 3
        ? say(`Je hebt ${x*d} aardbeien. Je eet de helft op. Hoeveel eet je er?`,
          `You eat half of ${x*d} strawberries. How many do you eat?`,
          `Em có ${x*d} quả dâu tây và ăn một nửa. Em đã ăn mấy quả?`)
        : say(`Je hebt ${x*d} aardbeien. Je eet er ${p}/${d} van op. Hoeveel eet je er?`,
          `You eat ${p}/${d} of a bowl of ${x*d} strawberries. How many do you eat?`,
          `Trong bát có ${x*d} quả dâu tây. Em ăn ${p}/${d} số dâu đó. Em đã ăn bao nhiêu quả?`);
      return number(text,"🍓",x*p,`${x*d} ÷ ${d} = ${x}` + (p>1 ? ` → ${x} × ${p} = ${x*p}` : ""));
    }
    case "meten": {
      if (year < 4) {
        const length = x*(year === 2 ? 1 : 5);
        return number(say(`Van een lint van ${length+y} cm knip je ${y} cm af. Hoeveel cm blijft er over?`,
          `You cut ${y} cm off a ribbon that is ${length+y} cm long. How many cm are left?`,
          `Sợi ruy băng dài ${length+y} cm. Em cắt đi ${y} cm. Phần còn lại dài bao nhiêu xăng-ti-mét?`),
          "✂️",length,`${length+y} − ${y} = ${length} cm`);
      }
      const bottle = [100,200,250,500][i%4];
      const liters = 1 + x%4;
      return number(say(`Je verdeelt ${liters} liter sap over flesjes van ${bottle} ml. Hoeveel flesjes vul je?`,
        `You pour ${liters} L of juice into ${bottle} mL bottles. How many bottles can you fill?`,
        `Rót đều ${liters} lít nước ép vào các chai, mỗi chai ${bottle} ml. Em rót đầy được bao nhiêu chai?`),
        "🧃",liters*1000/bottle,`${liters} L = ${liters*1000} mL → ${liters*1000} ÷ ${bottle} = ${liters*1000/bottle}`);
    }
    case "procenten": {
      if (!higher) {
        const total = year === 2 ? 10 : year === 3 ? 20 : 100;
        const read = year === 4 ? x*y : x;
        return number(say(`Je boek heeft ${total} bladzijden. Je hebt er ${read} gelezen. Hoeveel nog?`,
          `You have read ${read} pages of a ${total}-page book. How many pages are left?`,
          `Cuốn sách có ${total} trang. Em đã đọc ${read} trang. Còn bao nhiêu trang nữa?`),
          "📖",total-read,`${total} − ${read} = ${total-read}`);
      }
      const percent = [10,20,25,40,50,75][i%6];
      const pages = x*20;
      const remain = 100-percent;
      return number(say(`Je hebt ${percent}% van een boek van ${pages} bladzijden gelezen. Hoeveel bladzijden zijn er nog?`,
        `You have read ${percent}% of a ${pages}-page book. How many pages are left?`,
        `Em đã đọc ${percent}% cuốn sách dày ${pages} trang. Còn bao nhiêu trang em chưa đọc?`),
        "📖",pages*remain/100,`100% − ${percent}% = ${remain}% → ${pages} × ${remain} ÷ 100 = ${pages*remain/100}`,2);
    }
    case "algebra": {
      const boxes = year <= 3 ? 1 : y;
      const loose = year <= 3 ? y : bonus+1;
      const total = boxes*x+loose;
      const prompt = year <= 3
        ? say(`Na ${loose} nieuwe knikkers heb je er ${total}. Hoeveel had je er eerst?`,
          `You get ${loose} more marbles and now have ${total}. How many did you start with?`,
          `Được cho thêm ${loose} viên bi, em có tất cả ${total} viên. Lúc đầu em có bao nhiêu viên bi?`)
        : say(`In ${boxes} zakjes zitten evenveel knikkers. Samen met ${loose} losse knikkers zijn het er ${total}. Hoeveel per zakje?`,
          `${boxes} bags hold equal numbers of marbles. With ${loose} loose marbles there are ${total} in all. How many in each bag?`,
          `Có ${boxes} túi bi, mỗi túi đựng số bi như nhau. Tính cả ${loose} viên bên ngoài thì có ${total} viên. Mỗi túi đựng bao nhiêu viên bi?`);
      return number(prompt,"🔵",x,`${total} − ${loose} = ${boxes*x}` + (boxes>1 ? ` → ${boxes*x} ÷ ${boxes} = ${x}` : ""));
    }
    case "meetkunde": {
      if (year === 2) {
        const corners = 3 + i%2;
        const count = 2 + Math.floor(i/2)%3;
        return number(say("Hoeveel hoeken zie je in totaal?", "How many corners are there altogether?", "Các hình có tất cả bao nhiêu góc?"),
          repeat(corners === 3 ? "△" : "□",count),count*corners,repeat(String(corners),count).replaceAll(" "," + ")+" = "+count*corners);
      }
      const gate = higher ? Math.min(bonus,Math.max(x,y)) : 0;
      const perimeter = 2*(x+y);
      const prompt = higher
        ? say(`Een rechthoekige tuin heeft een hek met een poort van ${gate} m. Hoeveel meter hek heb je zonder de poort nodig?`,
          `Fence a rectangular garden, leaving ${gate} m for a gate. How many metres of fencing do you need?`,
          `Em rào quanh mảnh vườn hình chữ nhật và chừa ${gate} m làm cổng. Cần bao nhiêu mét hàng rào?`)
        : say("Hoeveel meter is één rondje om de rechthoekige tuin?", "How many metres is one lap around this rectangular garden?", "Đi một vòng quanh khu vườn hình chữ nhật dài bao nhiêu mét?");
      return number(prompt,`🌳 ${x} m × ${y} m`,perimeter-gate,`2 × (${x} + ${y})`+(gate?" − "+gate:"")+` = ${perimeter-gate} m`);
    }
    case "verhoudingen": {
      const bikes = year <= 3 ? 0 : y;
      const cars = year === 2 ? 0 : x;
      const cycles = year === 2 ? x : bikes;
      const wheels = cars*4 + cycles*2;
      const text = say("Hoeveel wielen zijn er in totaal?", "How many wheels altogether?", "Có tất cả bao nhiêu bánh xe?");
      const counts = [cars ? cars+" 🚗" : "",cycles ? cycles+" 🚲" : ""].filter(Boolean).join(" + ");
      const work = [cars ? cars+" × 4" : "",cycles ? cycles+" × 2" : ""].filter(Boolean).join(" + ");
      return number(text,counts,wheels,work+" = "+wheels,2);
    }
    case "getallen": {
      if (year <= 3) {
        const total = year === 2 ? x+y : 5*x+y;
        return number(say("Hoeveel punten hebben beide teams samen?", "How many points did both teams score in total?", "Hai đội ghi được tổng cộng bao nhiêu điểm?"),
          `🟢 ${total-y}    🟠 ${y}`,total,`${total-y} + ${y} = ${total}`);
      }
      const place = 10 ** (year-3);
      const rest = 1 + (i*37 + step)%(place-1);
      const value = x*place + rest;
      const rounded = Math.round(value/place)*place;
      return number(say(`Rond af op het dichtstbijzijnde veelvoud van ${place}.`,
        `Round this number to the nearest ${place}.`,`Làm tròn số sau đến hàng ${["","","","","chục","trăm","nghìn","chục nghìn"][year]}.`),
        String(value),rounded,`${x*place} ≤ ${value} < ${(x+1)*place} → ${rounded}`,place);
    }
  }
}
