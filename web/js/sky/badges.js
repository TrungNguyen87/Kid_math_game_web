// Each cell of the atlas is an individual model. Keep the order in sync by
// using the same array in the bake tool and the website.
import { el } from "../dom.js";
export const badges = [
  "home","primary","leerhapjes","sterrenpad","baas","readme",
  "tafel","breuken","meten","procenten","algebra","meetkunde",
  "verhoudingen","getallen","bliksem","jacht","logica","code",
  "lezen","woorden","spelling","doku","tactiek","park",
  "duel","weeg","machine","bouw","compete","rewards",
  "uitleg","dashboard","island","coin","arcade","mix",
];
export function badge(key) {
  const pos = badges.indexOf(key);
  if (pos < 0) return el("img.quest-badge",{src:"./arcade/"+key+".webp",alt:""});
  return el("span.quest-badge",{"aria-hidden":"true",style:{
    backgroundPosition:(pos%6)*20+"% "+Math.floor(pos/6)*20+"%",
  }});
}
