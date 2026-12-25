import { hintsLocked } from "../hints.js";
import { el } from "../dom.js";

const pick = n => Math.floor(Math.random() * n);
const directions = ["↑", "→", "↓", "←"];
const animals = ["🐬", "🐢", "🐙", "🦀", "🦭", "🐳"];

// A new attempt changes the operands even if the random draw repeats.
export function puzzle(stage, seed, lang) {
  const say = (nl, en, vi) => ({ nl, en, vi })[lang];
  const a = 3 + seed % 9;
  const b = 2 + Math.floor(seed / 9) % 4;
  const numeric = (question, answer, hint, why) =>
    ({ question, answer, choices: [answer, answer + 1, answer - 1, answer + b], hint, why });
  switch (stage) {
    case 0:
      return numeric(
        say(`Er zijn ${a} boten met elk ${b} kinderen. Hoeveel kinderen varen mee?`,
          `Each of the ${a} boats carries ${b} children. How many children are sailing?`,
          `Có ${a} chiếc thuyền, mỗi thuyền chở ${b} bạn nhỏ. Hỏi có tất cả bao nhiêu bạn đi thuyền?`),
        a*b, say("Teken voor elke boot een groepje.", "Draw one group per boat.", "Em thử vẽ mỗi thuyền thành một nhóm nhé."),
        `${a} × ${b} = ${a*b}`);
    case 1: {
      const row = [a, a+b, a+2*b, a+3*b];
      return numeric(row.join(" → ") + " → ?", a+4*b,
        say("Hoe groot is elke sprong?", "How big is each jump?", "Mỗi lần số sau tăng thêm bao nhiêu?"),
        `+${b} → ${a+3*b} + ${b} = ${a+4*b}`);
    }
    case 2: {
      const start = seed % 4;
      const turn = b % 2 ? 3 : 1;
      const right = turn === 1;
      const path = [directions[start], directions[(start+turn)%4]];
      return { question: path[0] + "  " + (right
        ? say("Een kwartslag naar rechts. Welke kant op?", "Turn a quarter turn clockwise. Which way now?", "Xoay mũi tên một phần tư vòng theo chiều kim đồng hồ. Bây giờ mũi tên chỉ hướng nào?")
        : say("Een kwartslag naar links. Welke kant op?", "Turn a quarter turn anticlockwise. Which way now?", "Xoay mũi tên một phần tư vòng ngược chiều kim đồng hồ. Bây giờ mũi tên chỉ hướng nào?")),
        answer: path[1], choices: directions,
        hint: say("Denk aan de wijzers van een klok.", "Picture a clock face.", "Hãy tưởng tượng mũi tên là kim phút. Một phần tư vòng ứng với 15 phút."),
        why: path.join(right ? " ↷ " : " ↶ ") };
    }
    case 3: {
      const names = ["An", "Minh", "Lan", "Nam", "Mai", "Hà"];
      const [x,y,z] = [...names, ...names].slice(seed%6);
      const first = b%2;
      return { question: say(`${x} finisht vóór ${y}. ${z} finisht na ${y}. Wie is ${first ? "eerste" : "laatste"}?`,
        `${x} finishes before ${y}. ${z} finishes after ${y}. Who finishes ${first ? "first" : "last"}?`,
        `${x} về đích trước ${y}. ${z} về đích sau ${y}. Trong ba bạn, ai về ${first ? "nhất" : "cuối cùng"}?`),
        choices: [x,y,z], answer: first ? x : z, why: [x,y,z].join(" → "),
        hint: say("Zet de namen op een rij.", "Line up the three names.", "Em thử xếp tên ba bạn theo thứ tự về đích nhé.") };
    }
    case 4: {
      const row = Array.from({length: 5}, (_,i) => animals[(seed + i * (b%2 ? 1 : 5)) % 6]);
      const index = 1 + seed%3;
      return { memory: row.join(" "), question: say(`Wie stond op plek ${index+1} van links?`,
        `Which animal was number ${index+1} from the left?`, `Tính từ trái sang, con vật nào đứng thứ ${index+1}?`),
        choices: animals, answer: row[index], why: row.join(" "),
        hint: say("Denk terug aan de rij, van links naar rechts.", "Replay the line in your mind.", "Em thử nhớ lại từng con vật từ trái sang phải nhé.") };
    }
    case 5:
      return numeric(say(`Na het uitdelen van ${b} schelpen heeft Mai er nog ${a}. Hoeveel had ze eerst?`,
        `Mai gave away ${b} shells and has ${a} left. How many did she start with?`,
        `Mai tặng bạn ${b} vỏ sò thì còn lại ${a} vỏ sò. Lúc đầu Mai có bao nhiêu vỏ sò?`), a+b,
        say("Draai het weggeven om.", "Undo the giveaway.", "Thử hình dung bạn trả lại số vỏ sò vừa được tặng."),
        `? − ${b} = ${a} → ${a} + ${b} = ${a+b}`);
  }
}

export function island(language) {
  const host = el("div.kmg-island");
  const dialog = el("dialog.kmg-voyage");
  const button = (text, onClick) => el("button.kmg-btn.kmg-btn-ghost", {type:"button", text, onClick});
  function start(lang) {
    const say = (nl,en,vi) => ({nl,en,vi})[lang];
    const title = say("Schatteneiland", "Treasure Island", "Đảo kho báu");
    const close = button("×", () => dialog.close());
    close.setAttribute("aria-label", say("Sluiten","Close","Đóng"));
    dialog.lang = lang;
    dialog.setAttribute("aria-label", title);
    let stage = 0;
    let seed = pick(36);
    function show(...items) {
      dialog.replaceChildren(close, el("h2", {text: "🏝️ " + title}),
        el("div.kmg-rescue", {}, animals.map((animal, index) =>
          el("span", { text: index < stage ? animal : "☆", class: index < stage ? "rescued" : "" })
        )), ...items);
      dialog.querySelector("button:not(:first-child):not(:disabled)")?.focus();
    }
    function ask() {
      const q = puzzle(stage, seed, lang);
      const prompt = el("h3", {text:q.question});
      const note = el("p", {role:"status"});
      let assisted = false;
      let done = false;
      const choices = [...q.choices];
      for (let i=choices.length-1; i>0; i--) {
        const j = pick(i+1);
        [choices[i],choices[j]] = [choices[j],choices[i]];
      }
      const hint = button(say("💡 Hint","💡 Hint","💡 Gợi ý"), () => {
        if (hintsLocked() || assisted || done) return;
        assisted = true;
        hint.disabled = true;
        note.textContent = q.hint + " " + say("Dit is nu een oefenvraag.", "This is now a practice question.", "Câu này để luyện tập. Em sẽ có cơ hội giành sao ở câu tiếp theo.");
      });
      hint.disabled = hintsLocked();
      function answer(value) {
        if (done) return;
        done = true;
        const correct = value === q.answer;
        const won = correct && !assisted;
        if (won) stage++;
        const feedback = won ? say("⭐ Goed zo!", "⭐ You got it!", "⭐ Em làm đúng rồi!")
          : correct ? say("Goed! Probeer het nu zelf.", "Good! Try one on your own.", "Đúng rồi! Giờ em thử tự làm một câu nhé.")
          : say("Kijk hoe het werkt.", "Here's how it works.", "Cùng xem cách giải nhé!");
        const next = stage === 6 ? say("Open de kist", "Open the chest", "Mở rương báu")
          : won ? say("Verder", "Next", "Đi tiếp") : say("Opnieuw", "Try another", "Thử câu khác");
        const advance = button(next, () => {
          if (!dialog.contains(advance)) return;
          seed = (seed+1)%36;
          if (stage < 6) ask();
          else show(el("h3", {text:say("Je hebt alle dieren gered!", "You rescued every animal!", "Em đã cứu được cả sáu bạn nhỏ dưới biển!")}),
            el("p",{text:"⭐ 6 / 6"}),button(say("Nog eens","Play again","Chơi lại"),()=>start(lang)));
        });
        show(prompt, el("strong",{text:feedback}), el("p",{text:q.why + " · " + q.answer}), advance);
      }
      const play = () => show(prompt, el("div.kmg-island-options",{},choices.map(v=>button(String(v),()=>answer(v)))),hint,note);
      if (q.memory) show(el("p",{text:say("Onthoud de rij.", "Remember the order.", "Hãy ghi nhớ thứ tự các con vật nhé.")}),
        el("h3",{text:q.memory}),button(say("Klaar","Ready","Em nhớ rồi"),play));
      else play();
    }
    show(el("p",{text:hintsLocked() ? say("Red zes dieren zonder hints!", "Rescue six animals without hints!", "Hãy tự giải sáu câu đố để cứu các bạn nhỏ dưới biển nhé!") : say("Red zes zeedieren! Verdien een ster voor elk zelfstandig antwoord. Met een hint oefen je eerst.",
      "Rescue six sea creatures! Each correct answer on your own earns a star. A hint turns the question into practice.",
      "Hãy giải cứu sáu người bạn dưới biển! Mỗi lần tự trả lời đúng, em sẽ nhận một ngôi sao. Nếu dùng gợi ý, em sẽ luyện tập trước rồi thử sức với câu khác.")}),
      button(say("Op avontuur","Set sail","Ra khơi"),ask));
    if (!dialog.open) dialog.showModal();
  }
  const title = {nl:"Schatteneiland", en:"Treasure Island", vi:"Đảo kho báu"}[language];
  host.append(button("🏝️ " + title, () => start(language)), dialog);
  return host;
}
