import { el, raw } from "../dom.js";
import { t, getLanguage, tMd } from "../i18n.js";
import { GAME_NAV } from "../nav.js";
import { onStateChange, state, setSoundEnabled } from "../state.js";
import { playTap } from "../sound.js";
import { createActor } from "./actor.js";

const games = GAME_NAV.filter(entry => entry.group === "arcade");
const strings = {
  vlieg:["Fladder door de opening met het goede antwoord.", "Fly through the gap with the right answer.", "Bay qua ô có đáp án đúng nhé!"],
  sprong:["Spring tegen het blok met het goede antwoord.", "Jump up and bump the block with the right answer.", "Nhảy lên chạm vào ô có đáp án đúng nhé!"],
  toren:["Spring naar het goede antwoord voordat de lava je inhaalt.", "Jump to the right answer before the lava catches you.", "Chọn đúng ô để nhảy lên trước khi dung nham dâng tới!"],
  kart:["Stuur naar het goede antwoord voor een turboboost.", "Steer towards the right answer for a turbo boost.", "Lái xe qua ô có đáp án đúng để tăng tốc!"],
  runner:[
    "De vos rent vanzelf. Spring tegen het juiste blok om een munt te pakken. Vanaf level 1 moet je ook over de prikslijmpjes springen!",
    "The fox runs on its own. Jump into the right block to pop out a coin. From level 1, jump over the spiky slimes too!",
    "Cáo con sẽ tự chạy. Em hãy canh lúc nhảy lên chạm vào ô có đáp án đúng để lấy xu. Từ cấp 1, nhớ nhảy qua cả những con quái vật có gai nhé!",
  ],
  subject:["Oefenen","Practise","Luyện tập"],
  sums:["Rekenen","Maths","Toán"],
  words:["Taal","Words","Từ ngữ"],
  run:["Speelduur","Run length","Thời lượng"],
  fixed:["12 vragen","12 questions","12 câu hỏi"],
  endless:["Eindeloos","Endless","Vô tận"],
  play:["Spelen","Play","Chơi ngay"],
  help:["Zo speel je","How to play","Cách chơi"],
  spin:["Laat je held draaien","Spin your hero","Xoay nhân vật"],
  close:["Sluiten","Close","Đóng"],
};
const phrase = id => strings[id][{nl:0,en:1,vi:2}[getLanguage()]];
const paths = {
  back:'<path d="M11 5l-7 7 7 7M5 12h15"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 9l5 6m0-6-5 6"/>',
  play:'<path d="M6 4Q6 2 8 3l13 8q2 1 0 2L8 21Q6 22 6 20z" fill="currentColor"/>',
  help:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 1 1 5 2l-2 2v.6m0 3v.1"/>',
  star:'<path d="M12 2l3.1 6.1 6.8 1-4.9 4.8 1.2 6.8-6.2-3.2-6.2 3.2L7 14 2 9l6.9-1z" fill="#ffcf25" stroke="#ee8811"/>',
  coin:'<circle cx="12" cy="12" r="10" fill="#ffd436" stroke="#ed8a12"/><path d="M12 7v10" stroke="#e5850b" stroke-width="4"/>',
  sums:'<path d="M2 6h8M6 2v8M15 6h7M3 15l6 6m-6 0 6-6m6 1h7m-7 4h7"/>',
  words:'<path d="M3 4q6-1 9 2 3-3 9-2v15q-6-1-9 2-3-3-9-2zM12 6v14"/>',
  endless:'<path d="M12 12C16 5 22 6 22 12S16 19 12 12 2 6 2 12s6 7 10 0Z"/>',
  fixed:'<path d="M4 3v18M5 4c5-3 10 3 16 0v10c-6 3-11-3-16 0Z"/>',
  pad:'<path fill="white" d="M8 5h8q4 0 5 6l1 5q0 5-4 3l-3-3H9l-3 3q-4 2-4-3l1-5q1-6 5-6Z"/><path d="M6 10h4M8 8v4" stroke="#1775dc"/><path d="M15 11h.1" stroke="#ff3861"/><path d="M18 9h.1" stroke="#ffb901"/>',
  tick:'<path d="M5 12l5 5L20 6" stroke-width="4"/>',
};
function icon(name) {
  return raw("span.sky-icon",`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`);
}
const roundButton = (name,label,onClick) => el("button.sky-round",{type:"button",title:label,"aria-label":label,onClick},[icon(name)]);

export function lounge({shell, stage, gameKey, startRun}) {
  const root = shell.root;
  const oldContents = [...root.childNodes];
  const oldPickerNext = shell.picker.nextSibling;
  const levelLabel = shell.picker.querySelector(".kmg-levelpicker-label").firstChild;
  const originalLabel = levelLabel.textContent;
  levelLabel.textContent=t("common.level");
  const drawerButton = document.querySelector(".kmg-iconbtn[aria-controls=kmg-drawer]");
  document.body.classList.add("sky-open");
  root.classList.add("sky-room");

  const display = el("button.sky-display",{type:"button","aria-label":phrase("spin")});
  const actor = createActor(gameKey,display);
  const score = el("span.sky-total");
  const coins = el("span.sky-total");
  const wallet = el("div.sky-wallet",{},[score,coins]);
  const sound = roundButton("sound",t("sidebar.sound_toggle"),()=>{
    setSoundEnabled(!state.soundEnabled);
    document.querySelector(".kmg-drawer-controls input").checked = state.soundEnabled;
    if (state.soundEnabled) playTap();
  });
  const update = () => {
    sound.setAttribute("aria-pressed",String(state.soundEnabled));
    sound.replaceChildren(icon(state.soundEnabled?"sound":"mute"));
    score.replaceChildren(icon("star"),String(state.totalScore));
    coins.replaceChildren(icon("coin"),String(state.coins));
    score.setAttribute("aria-label",t("sidebar.score")+" "+state.totalScore);
    coins.setAttribute("aria-label",t("sidebar.coins")+" "+state.coins);
    wallet.classList.toggle("long",String(state.totalScore).length+String(state.coins).length>5);
  };
  update();
  const off = onStateChange(update);
  const menu = roundButton("menu", t("app.menu"),() => drawerButton.click());
  const bar = el("header.sky-bar",{},[
    el("a.sky-round",{href:"#/home","aria-label":t("nav.home"),title:t("nav.home")},[icon("back")]),
    el("div.sky-brand",{},[icon("pad"),"Sky ",el("span",{text:"Arcade"})]),
    wallet,sound,menu,
  ]);
  const tabs = el("nav.sky-tabs",{"aria-label":t("nav.group_arcade")},games.map(({game,path,key})=>
    el("a.sky-tab", {href:"#/"+path,dataset:{toy:game},"aria-current":game===gameKey?"page":null},[
      el("img",{src:"./arcade/"+game+".webp",alt:""}),el("span",{text:t(key)}),game===gameKey?icon("tick"):null,
    ])));
  const spotlight = el("div.sky-spot",{},[
    el("div.sky-shadow"),display,
    ...Array.from({length:6},()=>el("span.sky-glint",{"aria-hidden":"true"})),
  ]);
  const help = el("dialog.sky-guide",{"aria-label":phrase("help")});
  const board = el("div.sky-board",{},[spotlight,stage]);
  root.replaceChildren(bar,board,tabs,help);

  function show(phase) {
    root.dataset.phase=phase;
    actor.setPlaying(phase==="running");
  }

  function setting(title, row, labels) {
    [...row.children].forEach((btn,i)=>{
      const name=labels[i];
      btn.replaceChildren(icon(name),phrase(name));
    });
    return el("div.sky-setting",{},[el("h3",{text:phrase(title)}),row]);
  }
  function idle({mode,run,best,endless,how,tip}) {
    const guide = roundButton("help",phrase("help"),()=>{
      help.replaceChildren(
        roundButton("back",phrase("close"),()=>help.close()),
        el("h2",{text:phrase("help")}),
        gameKey==="sprong" ? el("p",{text:phrase("runner")}) : raw("p",tMd(gameKey+".intro")),
        el("p",{text:endless ? tip : how}),
        el("strong",{text:t(gameKey+".controls")}),
        el("p",{text:t("arcade.pause_hint")}),
      );
      help.showModal();
    });
    const name=el("div.sky-title",{},[el("h1",{text:t(gameKey+".title")}),guide]);
    stage.append(name,el("p.sky-about",{text:phrase(gameKey)}),
      setting("subject",mode,["sums","words"]));
    if (run) stage.append(setting("run",run,["endless","fixed"]));
    if (best) stage.append(el("small.sky-best",{},[icon("star"),t("arcade.your_record",{best})]));
    stage.append(shell.picker,el("button.kmg-btn.kmg-btn-primary.kmg-btn-big.sky-launch",{
      type:"button",onClick:startRun,
    },[icon("play"),phrase("play")]));
  }
  return {actor,show,idle,dispose(){
    actor.dispose();
    off();
    help.close();
    if (document.body.classList.contains("drawer-open")) drawerButton.click();
    document.body.classList.remove("sky-open");
    root.classList.remove("sky-room");
    delete root.dataset.phase;
    root.replaceChildren(...oldContents);
    levelLabel.textContent=originalLabel;
    oldPickerNext.before(shell.picker);
    shell.slots.extraSlot.prepend(stage);
  }};
}
