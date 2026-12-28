/**
 * "Zo werkt het spel" / "How the game works" (round 21) - the README page.
 *
 * The repository README explains the project to whoever hosts it; this page
 * explains the *game* to whoever plays it: the levels (now 0-9), what the
 * endless and pause controls do, the Boss Arena, how stars, coins and badges
 * work, and what a parent can see. The text is all in i18n (readme.*), so it
 * follows the language switch like every other page.
 */
import { t, tMd } from "../i18n.js";
import { el, raw } from "../dom.js";
import { expander, pageHeader } from "../ui.js";

/** [section number, emoji is part of the title text] - the order a newcomer needs them. */
const SECTIONS = [1, 2, 3, 4, 5, 6, 7, 8];

export function render(container) {
  const root = el("section.kmg-readme");

  root.append(
    pageHeader("readme.title", { subtitleKey: "readme.subtitle", emoji: "📘" }),
    raw("div.kmg-intro", tMd("readme.intro")),
    el("div.kmg-card", {}, [
      el("a.kmg-school-link", { href:"#/primary", text:"🎒 " + t("primary.link") }),
      el("p", { text:t("primary.intro") }),
    ]),
  );

  for (const n of SECTIONS) {
    root.append(
      expander(t(`readme.s${n}_title`), raw("div.kmg-prose", tMd(`readme.s${n}_body`)), { open: n === 1 }),
    );
  }

  root.append(
    el("div.kmg-banner.kmg-banner-ok", {}, [
      el("span.kmg-banner-icon", { text: "🚀" }),
      el("span.kmg-banner-body", { text: t("readme.footer") }),
    ]),
    el("div.kmg-actions", {}, [
      el("a.kmg-btn.kmg-btn-primary", { href: "#/home", text: `🎮 ${t("nav.home")}` }),
      el("a.kmg-btn.kmg-btn-ghost", { href: "#/baas", text: `🐲 ${t("nav.baas")}` }),
    ]),
  );

  container.append(root);
}
