// The same exercise controls and DOM listeners stay alive when switching
// between Classic and Sky Quest. Only their layout and companions change.
import { el } from "../dom.js";
import { getLanguage, t } from "../i18n.js";
import { GAME_NAV, NAV_GROUPS } from "../nav.js";
import { onStateChange, state } from "../state.js";
import { createActor } from "./actor.js";
import { badge } from "./badges.js";

const words = {
  lead:["Klaar om te","Ready to","Cùng chơi"],
  action:["spelen?","play?","nào!"],
  play:["Spelen","Let's play","Chơi ngay"],
  challenge:["Uitdaging","Challenge","Thử thách"],
  name:["Je naam","Your name","Tên của em"],
  progress:["Mijn avontuur","My adventure","Hành trình của em"],
  explore:["Kies een spel","Explore games","Chọn trò chơi"],
  all:["Alles","All games","Tất cả"],
  spin:["Draai je maatje","Spin your buddy","Xoay bạn đồng hành"],
  help:["Zo speel je","How to play","Cách chơi"],
  next:["Volgende spel","Next game","Trò tiếp theo"],
  previous:["Vorige spel","Previous game","Trò trước"],
  library:["Spellen","Games","Trò chơi"],
};
const say = key => words[key][{nl:0,en:1,vi:2}[getLanguage()]];
const link = (path, title) => el("a",{href:"#/"+path,title,"aria-label":title},[badge(path),el("span",{text:title})]);

export function questNav(bar) {
  const logo = el("a.quest-logo",{href:"#/home"},[
    badge("sterrenpad"),el("span",{},["Sky",el("b",{text:"Quest"})]),
  ]);
  const nav = el("nav.quest-nav");
  bar.prepend(logo,nav);
  return path => {
    logo.title=t("nav.home");
    nav.replaceChildren(...["home","leerhapjes","sterrenpad","rewards"].map(key=>{
      const a=link(key,t("nav."+key));
      if (key===path) a.setAttribute("aria-current","page");
      return a;
    }));
  };
}

function heroFor(route) {
  const path = route.path;
  if (path==="primary") {
    const topic = new URLSearchParams(location.hash.split("?")[1]).get("game");
    const entry = GAME_NAV.find(e=>e.game===topic);
    if (entry) return heroFor(entry);
  }
  const mascots = {
    home:"sprong",primary:"bear",leerhapjes:"owl",sterrenpad:"vlieg",baas:"toren",
    readme:"owl",rewards:"bear",uitleg:"owl",dashboard:"bot",compete:"kart",
    procenten:"sprong",meetkunde:"bot",verhoudingen:"kart",getallen:"toren",
    meten:"vlieg",breuken:"bear",tafel:"sprong",algebra:"owl",bliksemronde:"vlieg",
    rekendoku:"bear",pretparkbaas:"kart",telduel:"toren",weegpuzzel:"sprong",
  };
  return mascots[path] || (route.group==="taal" ? "owl" : "bot");
}

function guideFor(key) {
  const model=el("button.sky-display",{type:"button","aria-label":say("spin")});
  const figure=el("div.quest-guide",{dataset:{model:key}},[
    el("div.sky-shadow"),model,
    ...Array.from({length:5},()=>el("span.sky-glint",{"aria-hidden":"true"})),
  ]);
  const actor=createActor(key,model,{guide:true});
  let correct=state.correctAnswered;
  const off=onStateChange(()=>{
    if (state.correctAnswered>correct) actor.celebrate();
    correct=state.correctAnswered;
  });
  return {figure,dispose(){off();actor.dispose();}};
}

function library(root) {
  const tiles=root.querySelector(".kmg-tilegroups");
  const groups=NAV_GROUPS.filter(group=>GAME_NAV.some(e=>e.group===group));
  const buttons=el("div.quest-filters",{role:"group","aria-label":say("explore")});
  for (const group of ["all",...groups]) {
    const label=group==="all" ? say("all") : t("nav.group_"+group);
    const button=el("button",{
      type:"button",text:label,dataset:{group},"aria-pressed":String(group==="all"),
      onClick:()=>{
        for (const b of buttons.children) b.setAttribute("aria-pressed",String(b===button));
        tiles.dataset.filter=group;
        // Keeping the selection on the container means rebuilding the tiles
        // after a profile change keeps the child's chosen category.
        button.scrollIntoView({block:"nearest",inline:"nearest"});
      },
    });
    buttons.append(button);
  }
  return el("section.quest-library",{},[
    el("div.quest-library-line",{},[
      el("h2",{text:say("explore")}),root.querySelector(".kmg-challenge-mode"),
    ]),buttons,tiles,
  ]);
}

function buildHome(root,figure) {
  const original=[...root.children];
  const quick=root.querySelector(".kmg-quickplay");
  const quickItems=[...quick.children];
  const school=quick.querySelector(".kmg-school-link");
  const island=quick.querySelector(".kmg-island>button");
  const arcade=quick.querySelector(".sky-entry");
  const name=root.querySelector(".kmg-namecard");
  const input=name.querySelector("input");
  const placeholder=input.placeholder;
  input.placeholder=say("name");
  const games=library(root);
  const progress=el("h2.quest-progress",{text:say("progress")});
  const shortcuts=el("div.quest-jumps");
  for (const [label,target,key] of [[say("library"),games,"arcade"],[say("progress"),progress,"sterrenpad"]]) {
    shortcuts.append(el("button",{type:"button",onClick:()=>target.scrollIntoView({block:"start"})},[badge(key),label]));
  }
  const first=root.querySelector(".kmg-startrow button");
  const start=el("button.quest-start",{type:"button",onClick:()=>{
    if (first) first.click();
    else root.querySelector(".kmg-challenge-btn").click();
  }},[el("span",{"aria-hidden":"true",text:"▶"}),first?say("play"):say("challenge")]);
  const greeting=el("header.quest-welcome",{},[
    el("div.quest-welcome-copy",{},[
      el("h1",{},[say("lead")+" ",el("em",{text:say("action")})]),
      el("p",{text:t("home.subtitle")}),
      el("div.quest-signin",{},[name,start]),
      shortcuts,
    ]),
    figure,
  ]);
  const boss=link("baas",t("nav.baas"));
  const originals=new Map();
  for(const [card,key,label] of [
    [school,"primary",t("primary.link")],[island,"island",island.textContent.replace(/^🏝️\s*/u,"")],
    [arcade,"arcade","Sky Arcade"],[boss,"baas",t("nav.baas")],
  ]) {
    originals.set(card,[...card.childNodes]);
    card.dataset.place=key;
    card.setAttribute("aria-label",card.textContent);
    const text=label.replace("Schatteneiland","Schatten\u00adeiland");
    card.replaceChildren(badge(key),el("span",{text}),el("i",{"aria-hidden":"true",text:"›"}));
  }
  quick.replaceChildren(school,island.parentElement,arcade,boss);
  const journey=el("section.quest-journey");
  const skip=new Set([name,quick,root.querySelector(".kmg-page-head"),root.querySelector(".kmg-startrow"),
    root.querySelector(".quest-heading"),games.querySelector(".kmg-tilegroups")]);
  journey.append(progress,...original.filter(node=>!skip.has(node)));
  root.replaceChildren(greeting,quick,games,journey);

  // The dialog replaces the challenge contents at each step. Share the
  // existing guide so the modal never needs a second WebGL context.
  const dialog=quick.querySelector("dialog");
  const move=()=>{
    if (!dialog.open) {
      if (figure.parentElement!==greeting) greeting.append(figure);
    } else if (figure.parentElement!==dialog) dialog.querySelector("h2")?.after(figure);
  };
  const observer=new MutationObserver(move);
  observer.observe(dialog,{childList:true,attributes:true,attributeFilter:["open"]});
  return ()=>{
    observer.disconnect();
    for(const [card,nodes] of originals){
      card.replaceChildren(...nodes);
      delete card.dataset.place;
      card.removeAttribute("aria-label");
    }
    input.placeholder=placeholder;
    delete games.querySelector(".kmg-tilegroups").dataset.filter;
    quick.replaceChildren(...quickItems);
    root.replaceChildren(...original);
  };
}

function buildExercise(root,route,figure) {
  const original=[...root.children];
  const head=root.querySelector(".kmg-page-head");
  const tagline=root.querySelector(".kmg-tagline");
  const picker=root.querySelector(".kmg-levelpicker");
  const intro=root.querySelector(".kmg-intro");
  const levelLabel=picker.querySelector(".kmg-levelpicker-label").firstChild;
  const longLabel=levelLabel.textContent;
  levelLabel.textContent=t("common.level");
  const group=GAME_NAV.filter(e=>e.group===route.group);
  const index=group.indexOf(route);
  const jump=step=>{
    const to=group[(index+step+group.length)%group.length];
    const label=say(step<0?"previous":"next")+" · "+t(to.key);
    return el("a",{href:"#/"+to.path,title:label,"aria-label":label,text:step<0?"‹":"›"});
  };
  const controls=el("div.quest-neighbors",{},[
    jump(-1),badge(route.game),el("span",{text:t("nav.group_"+route.group)}),jump(1),
  ]);
  const guide=el("div.quest-teacher",{},[controls,figure,head,tagline]);
  const board=el("div.quest-board");
  const help=intro ? el("details.quest-instructions",{},[el("summary",{text:say("help")}),intro]) : null;
  const levels=el("div.quest-levels",{},[picker,help]);
  board.append(...original.slice(original.indexOf(picker)+1));
  root.replaceChildren(guide,levels,board);
  return ()=>{
    levelLabel.textContent=longLabel;
    root.replaceChildren(...original);
  };
}

function buildPage(root,route) {
  let guide;
  // The boss screen swaps its header for battle stats as the fight progresses.
  function place(){
    const head=root.querySelector(".kmg-page-head, .school-header, .kmg-boss-stats");
    if (!head) return;
    const model=head.dataset.opponent || heroFor(route);
    if (guide?.figure.dataset.model!==model) {
      guide?.dispose();
      guide=guideFor(model);
    }
    if (guide.figure.parentElement!==head) head.append(guide.figure);
  }
  place();
  const observer=new MutationObserver(place);
  if (route.path==="baas") observer.observe(root,{childList:true});
  return ()=>{observer.disconnect();guide?.dispose();guide?.figure.remove();};
}

export function mountQuest(root,route) {
  if (!root || route.group==="arcade") return;
  let undo;
  function show(){
    const modern=document.documentElement.classList.contains("cartoon");
    if (modern===!!undo) return;
    if (!modern) {undo();undo=null;return;}
    root.classList.add("quest");
    root.dataset.route=route.path;
    const guide=route.game || route.path==="home" ? guideFor(heroFor(route)) : null;
    const restore=route.path==="home" ? buildHome(root,guide.figure)
      : route.game ? buildExercise(root,route,guide.figure) : buildPage(root,route);
    undo=()=>{
      guide?.dispose();
      restore();
      root.classList.remove("quest");
      delete root.dataset.route;
    };
  }
  show();
  const theme=new MutationObserver(show);
  theme.observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
  return ()=>{theme.disconnect();undo?.();};
}
