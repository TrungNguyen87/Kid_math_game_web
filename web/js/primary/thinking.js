import { card, number, repeat, shapes, symbols } from "./cards.js";

const directions = ["↑","→","↓","←"];
const series = (length, fn) => Array.from({length}, (_,i) => fn(i));
const dotRow = n => repeat("●", n);

export function thinking({ game, year, step, i, say, label }) {
  const band = Math.floor(step / 4);
  const icon = symbols[i%10];
  const n = 1 + i % (year === 0 ? 5 : 10);
  const a = 1 + i % [3,5,9,10,12,15,20,25][year];
  const b = 1 + Math.floor(i/2) % [2,4,8,9,10,12,15,20][year];
  const fill = label("fill");
  const next = label("grow");
  const calc = label("target");
  const left = say("Hoeveel blijven er over?", "How many are left?", "Còn lại bao nhiêu?");
  const symbol = shapes[i%5];

  switch (game) {
    case "bliksem": {
      if (!year) {
        if (band) return number(fill, `${icon.repeat(n)} − ${icon} = ?`, n-1, `${n} − 1 = ${n-1}`);
        return number(label("count"),repeat(icon,n),n,dotRow(n));
      }
      if (year < 4) {
        const x = year===3 ? 10*a-10 + band : a;
        const minus = (i+step)%2;
        return number(calc, minus ? `${x+b} − ${b}` : `${x} + ${b}`,minus ? x : x+b,`${x} + ${b} = ${x+b}`);
      }
      const k = year===4 ? 1 : year===5 ? 2 : year===6 ? 5 : 10;
      return number(calc, `${a*k} × ${b}`,a*k*b, `${a} × ${b} × ${k} = ${a*k*b}`, k);
    }
    case "jacht": {
      if (year<2) return card(say("Zoek hetzelfde aantal.", "Find the same amount.", "Chọn nhóm chấm tròn có số lượng bằng số hình trên."),
        icon.repeat(n), "●".repeat(n), ["●".repeat(n===1 ? 3 : n-1),"●".repeat(n+1)], `${n} = ${n}`);
      if (year===2) {
        const values = [a,a+1,a+3];
        if (band === 1) return card(say("Kies het kleinste getal.", "Find the smallest number.", "Chọn số nhỏ nhất."), "🏆",values[0],values.slice(1),values.join(" < "));
        if (band === 2) return card(say("Welk getal ligt tussen de andere twee?", "Which number lies between the others?", "Số nào nằm giữa hai số còn lại?"), "🏆",values[1],[values[0],values[2]],values.join(" < "));
        return card(say("Kies het grootste getal.", "Find the largest number.", "Chọn số lớn nhất."), "🏆",values[2], values.slice(0,2),values.join(" < "));
      }
      const divisor = year===3 ? 2 : [3,4,5,6,7,8,9,11][(i+step)%(year===4 ? 3 : year===5 ? 5 : 8)];
      const target = divisor*(a+2);
      return card(say(`Welk getal is deelbaar door ${divisor}?`,`Which number divides evenly by ${divisor}?`,`Số nào chia hết cho ${divisor}?`),
        "🎯",target,[target-1,target+1],`${target} ÷ ${divisor} = ${a+2}`);
    }
    case "logica": {
      if (year<=2) {
        const length = year===0 ? 2 + Math.floor(band/2) : 3 + band%2;
        const row = series(length, k => shapes[(i+k)%5]);
        if ((year || band===2) && i%2) row[1] = row[0];
        const pattern = [...row,...row,row[0]];
        const answer = pattern.pop();
        return card(next, pattern.join(" ") + " ?",answer,[shapes[(i+2)%5],shapes[(i+4)%5]], row.join(" ") + " ↻");
      }
      const stride = year===3 ? 2+band : b+1;
      const seq = [a];
      for (let k=0;k<4;k++) {
        const diff = year<=4 ? stride : year===5 ? (k%2 ? stride+1 : stride) : stride+k*(year-5);
        seq.push(seq.at(-1)+diff);
      }
      return number(next,seq.slice(0,4).join(" · ")+" · ?",seq[4],seq.slice(1).map((v,index)=>"+"+(v-seq[index])).join(", ")+" → "+seq[4]);
    }
    case "code": {
      if (year<2) {
        const other = shapes[(i+1)%5], third = shapes[(i+2)%5];
        return card(say("Welke is anders?", "Which one is different?", "Hình nào khác các hình còn lại?"),
          series(5,k=> k===i%5 ? other : symbol).join(" "),
          other,[symbol,third],`4 × ${symbol} · 1 × ${other}`);
      }
      const size = year < 4 ? (band===2 ? 3 : 2) : year<6 ? 3 : 4;
      const keys = series(size,k => symbols[(i+k)%10]);
      const digits = series(size,k => 1+((i+k*2)%9));
      const order = series(size,k=>(k+i%size+1)%size);
      const code = order.map(k=>digits[k]).join("");
      const pairs = keys.map((v,k)=>v+"="+digits[k]).join("  ");
      const shift = year>=6 ? 1 + (step%3) : 0;
      const out = order.map(k => (digits[k]+shift)%10).join("");
      const prompt = shift ? say(`Tel bij elk cijfer ${shift} op. Bewaar alleen de eenheden.`,`Add ${shift} to each digit. Keep only the ones digit.`,`Cộng ${shift} vào từng chữ số, chỉ giữ chữ số hàng đơn vị.`)
        : say("Wat is de code?", "What is the code?", "Mật mã là gì?");
      return card(prompt, pairs+"\n"+order.map(k=>keys[k]).join(" "),out,
        [out.slice(1)+out[0],String((Number(out[0])+1)%10)+out.slice(1)],
        order.map(k=>keys[k]).join(" ")+" → "+code+(shift ? " → "+out : ""));
    }
    case "doku": {
      // A Latin square with one missing cell. Older pupils get a sum cage.
      const size = year<2 ? 2 : year<5 ? 3 : 4;
      const offset = Math.floor(i/size)%size;
      const cells = series(size*size,k => (k%size + Math.floor(k/size) + offset)%size);
      const items = series(size,k=>year<2 ? shapes[(i+k)%5] : String(k+1));
      const hole = i%cells.length;
      const row = v => series(size,r => v.slice(r*size,r*size+size).join("   ")).join("\n");
      if (year>=5 && i%2) {
        const target = a+b+year;
        const entries = [a,b,year];
        const missing = i%3;
        return number(say("Vul het vakje aan tot het totaal.", "Fill the box to make the total.", "Điền số để được tổng đã cho."),
          entries.map((x,k)=>k===missing?"?":x).join(" + ")+" = "+target,entries[missing],
          entries.join(" + ")+" = "+target);
      }
      const values = cells.map(x=>items[x]);
      const wrong = items.filter(v=>v!==values[hole]);
      if (year<2) wrong.push(shapes[(i+2)%5]);
      return card(say("Elk teken één keer per rij en kolom.", "Use each symbol once per row and column.", "Mỗi hình hoặc số chỉ xuất hiện một lần trong mỗi hàng và mỗi cột."),
        row(values.map((v,k)=>k===hole?"?":v)),values[hole],wrong.slice(0,2),row(values));
    }
    case "tactiek": {
      if (year<3) {
        const x = i%3, y = Math.floor(i/3)%3;
        const grid = series(3,r=>series(3,c=>r===y && c!==x ? "🟡":"⚪").join(" ")).join("\n");
        return card(say("In welke kolom komt de derde gele stip op dezelfde rij?", "Which column finishes the yellow row?", "Đặt chấm vàng vào cột nào để có một hàng ngang ba chấm?"),
          "1　2　3\n"+grid,x+1,[1,2,3].filter(c=>c!==x+1),series(3,k=>k===x?"👇":"　").join(" ")+"\n🟡 🟡 🟡");
      }
      const factor = year===3 ? [2,5,10][i%3] : 2+((b+step)%year);
      return number(say("Welke factor pakt het vakje?", "Which factor wins the square?", "Chọn thừa số để chiếm ô đích."),
        `${factor} × ? → 🎯 ${factor*a}`,a,`${factor*a} ÷ ${factor} = ${a}`);
    }
    case "park": {
      if (year<2) return number(say("Hoeveel kaartjes?", "Count the tickets.", "Có mấy vé?"),"🎫".repeat(n),n,`${n} 🎫`);
      const price = year===2 ? a : a+band;
      const tickets = year<=3 ? 2 : 2+b%6;
      const paid = Math.ceil((price*tickets+b)/10)*10;
      if (year<5) return number(say("Hoeveel munten betaal je?", "How many coins do you pay?", "Em trả bao nhiêu xu?"),
        `🎫 = ${price} 🪙\n${"🎫".repeat(tickets)}`,price*tickets,`${tickets} × ${price} = ${price*tickets}`);
      return number(say("Hoeveel munten krijg je terug?", "How many coins in change?", "Em được trả lại mấy xu?"),
        `${tickets} × 🎫 · 🎫 = ${price} 🪙\n💵 ${paid}`, paid-price*tickets,`${paid} − ${tickets} × ${price} = ${paid-price*tickets}`);
    }
    case "duel": {
      if (year<4) {
        const start = year===0 ? i%5 : a;
        const jump = year===0 ? 1 : year===1 ? 2 : b;
        return number(next,`${start} → +${jump} → ?`,start+jump,`${start} + ${jump} = ${start+jump}`);
      }
      const limit = year-1+band;
      const move = 1+i%limit;
      const target = (limit+1)*(a+1)+move;
      return card(say(`Tel steeds 1 tot ${limit} verder. Wie ${target} zegt wint. Wat is de winnende openingszet vanaf 0?`,
        `Take turns adding 1 to ${limit}. Reach ${target} to win. What should you add to 0 first to guarantee a win?`,
        `Hai bạn lần lượt cộng từ 1 đến ${limit}. Ai đến ${target} trước thì thắng. Từ 0, em nên cộng mấy để chắc thắng?`),
        `0 → ? → … → ${target}`,move,[move%limit+1,(move+1)%limit+1], `${target} = ${a+1} × ${limit+1} + ${move}. `+
        say(`Maak samen steeds ${limit+1}.`,`Make each pair of moves total ${limit+1}.`,`Sau đó, chọn sao cho hai lượt liên tiếp cộng lại bằng ${limit+1}.`));
    }
    case "weeg": {
      if (year<2) return number(fill,`⚖️ ${icon} = ${"●".repeat(n)}\n${icon} = ?`,n, dotRow(n)+" → "+n);
      const k = year<=3 ? 2 : 2 + i%4;
      const offset = year>4 ? b : 0;
      const total = a*k+offset;
      return number(say("Hoeveel gram weegt één appel?", "How many grams does one apple weigh?", "Một quả táo nặng bao nhiêu gam?"),
        `${"🍎".repeat(k)}${offset?" + "+offset+" g":""} = ${total} g`,a,`(${total} − ${offset}) ÷ ${k} = ${a} g`);
    }
    case "machine": {
      if (year<3) {
        const extra = year===0 ? 1+i%2 : 1 + i%3;
        const start = year===0 ? Math.floor(i/2)%4 : a;
        return number(fill,`${start} → +? → ${start+extra}`,extra,`${start+extra} − ${start} = ${extra}`);
      }
      const k = year===3 ? 2 : 2+step%4;
      const reverse = year>=5;
      const end = (a+b)*k;
      return number(fill,`${reverse?"?":a} → +${b} → ×${k} → ${reverse?end:"?"}`,
        reverse ? a : end,reverse ? `${end} ÷ ${k} − ${b} = ${a}` : `(${a} + ${b}) × ${k} = ${end}`);
    }
    case "bouw": {
      if (year<3) {
        const x = a;
        return number(fill,`${icon.repeat(x)} + ? = ${x+b}`,b,`${x} + ${b} = ${x+b}`);
      }
      const op = (i+step)%(year===3 ? 2 : 3);
      const x = a+b+1, y = b+1;
      const z = year>=5 ? n : 0;
      const result = [x+y,x-y,x*y][op] + z;
      const extra = z ? " + "+z : "";
      const expression = `(${x} ? ${y})${extra} = ${result}`;
      const ops = ["+","−","×"];
      return card(say("Welk teken mist er?", "Which sign is missing?", "Điền dấu còn thiếu."),
        expression,ops[op],ops.filter((_,k)=>k!==op),expression.replace("?",ops[op]));
    }
    case "vlieg": {
      const stride = year<2 ? 1 : year<4 ? 2+band : year-1 + band;
      if (!year) return number(next,`🐦 ${i%5} → ?`,i%5+1,`${i%5} + 1 = ${i%5+1}`);
      const start = a;
      return number(say("Vlieg naar het volgende getal.", "Fly to the next number.", "Bay đến số tiếp theo."),
        `🐦 ${start} → ${start+stride} → ?`,start+2*stride,`+${stride} → ${start+2*stride}`);
    }
    case "sprong": {
      const leaps = year<3 ? 1 : year-1;
      const size = year===0 ? b : 1 + b%(year+1);
      return number(say("Waar land je?", "Where will you land?", "Em sẽ đáp xuống số nào?"),
        `${a} ${repeat("↗"+size,leaps)}`,a+size*leaps,`${a} + ${repeat(String(size),leaps).replaceAll(" "," + ")} = ${a+size*leaps}`);
    }
    case "toren": {
      const x = year===0 ? 1 : year<=2 ? a : a*year;
      const y = year===0 ? i%5 : b;
      return number(left,`🌋 ${x+y} − ${x} = ?`,y,`${y} + ${x} = ${x+y}`);
    }
    case "kart": {
      const start = i%4;
      const turns = year<2 ? 1+Math.floor((year+band)/3) : Math.min(5,year-1+band);
      const moves = series(turns,k=> (i >> (k+2))%2 ? 1 : -1);
      const path = [start];
      for (const move of moves) path.push((path.at(-1)+move+4)%4);
      const answer = directions[path.at(-1)];
      const prompt = say("In welke richting kijk je na alle kwartslagen?", "Which way will you face after these quarter turns?", "Sau các lần xoay một phần tư vòng, em nhìn về hướng nào?");
      const turnSigns = moves.map(v=>v===1?"↷":"↶").join("  ");
      const other = directions.filter(d=>d!==answer);
      return card(prompt,`${directions[start]}   ${turnSigns}`,answer,other.slice(i%2,i%2+2),path.map(j=>directions[j]).join(" · "));
    }
  }
}
