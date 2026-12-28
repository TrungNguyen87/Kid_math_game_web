// Round 21: every string the new levels 8-9 (Professor and Genie), the
// endless / pause arcade, the Boss Arena, the README page and the new rewards
// need, in Dutch and English. Merged into TRANSLATIONS at the bottom of
// i18n-data.js; tests/web/test_logic.mjs keeps both languages in step, key for
// key and {placeholder} for {placeholder}, exactly as for the main table.
//
// Kept in its own file so the round's copy can be read (and reviewed by a
// teacher) in one place.

export const ROUND21 = {
  nl: {
    // --- levels -------------------------------------------------------------
    "common.difficulty_professor": "Professor (klas 2)",
    "common.difficulty_genius": "Genie (klas 2, top)",
    "home.challenge_secondary":
      "Level 7 in {game} heb je beheerst! Daarna komen de nieuwe levels voor de brugklas en verder: Professor en Genie 🔬",

    // --- the worked-solution tip and shared words ----------------------------
    "g8.tip": "💡 Zo kan het: {steps}",
    "g8.so": "dus",
    "g8.q_calc": "Hoeveel is {expr}?",
    "g8.parts": "delen",
    "g8.worker_days": "arbeidersdagen",

    // --- Breuken Baas ---------------------------------------------------------
    "g8.q_frac_div": "Hoeveel is {n1}/{d1} : {n2}/{d2}? Vul de teller én de noemer in. (Delen door een breuk is keer de omgekeerde.)",
    "g8.q_mixed_add": "Hoeveel is {w1} {n1}/{d1} + {w2} {n2}/{d2}? Geef je antwoord als één breuk (teller en noemer), bijvoorbeeld 17/6.",
    "g8.q_frac_sub": "Hoeveel is {n1}/{d1} − {n2}/{d2}? Zoek eerst een gelijke noemer.",
    "g8.q_frac_order": "Hoeveel is {n1}/{d1} + {n2}/{d2} × {n3}/{d3}? Let op de volgorde van de bewerkingen!",
    "g8.q_frac_three": "Hoeveel is {n1}/{d1} + {n2}/{d2} − {n3}/{d3}?",
    "g8.q_frac_bracket_div": "Hoeveel is ({n1}/{d1} + {n2}/{d2}) : {n3}/{d3}? Eerst de haakjes!",

    // --- Meten is Weten ----------------------------------------------------------
    "g8.q_night": "Een nachttrein vertrekt om {start} en komt aan om {end} de volgende ochtend. Hoeveel minuten duurt de reis?",
    "g8.q_sci_earth_sun": "De afstand van de aarde tot de zon is 150 000 000 km = 1,5 × 10ⁿ km. Wat is n?",
    "g8.q_sci_light": "Licht reist 300 000 km per seconde = 3 × 10ⁿ km per seconde. Wat is n?",
    "g8.q_sci_hair": "Een haar is 0,00007 m dik = 7 × 10ⁿ m. Wat is n? (Let op: n is negatief!)",
    "g8.q_sci_bacterium": "Een bacterie is 0,000002 m lang = 2 × 10ⁿ m. Wat is n? (Let op: n is negatief!)",
    "g8.q_sci_moon": "De maan staat gemiddeld 384 000 km van de aarde = 3,84 × 10ⁿ km. Wat is n?",
    "g8.q_sci_world": "De aarde heeft ongeveer 8 000 000 000 inwoners = 8 × 10ⁿ. Wat is n?",
    "g8.q_density": "Een blokje {material} van {volume} cm³ heeft een dichtheid van {density} g/cm³. Hoeveel gram weegt het blokje? (massa = dichtheid × volume)",
    "g8.material_aluminium": "aluminium",
    "g8.material_steel": "staal",
    "g8.material_copper": "koper",
    "g8.material_lead": "lood",
    "g8.material_gold": "goud",
    "g8.answer_label_gram": "Gewicht in gram",
    "g8.q_flow": "Een kraan geeft {n} liter water per minuut. Hoeveel m³ water is dat per uur? (1 m³ = 1000 liter)",
    "g8.q_hectare": "Een weiland is {l} m bij {w} m. Hoeveel hectare is dat? (1 ha = 10 000 m²)",

    // --- Procenten Puzzel ------------------------------------------------------------
    "g8.q_pct_up_down": "Een prijs van €{base} gaat eerst {p}% omhoog en daarna {q}% omlaag. Wat is de nieuwe prijs?",
    "g8.q_reverse_vat": "Een jas kost €{incl} inclusief 21% btw. Wat kost de jas zonder btw?",
    "g8.q_interest2": "Je zet €{amount} op een spaarrekening met {pct}% rente per jaar. Hoeveel staat er na 2 jaar op de rekening? (rente over rente)",
    "g8.q_reverse_up": "Na een prijsstijging van {p}% kost een spel €{now}. Wat kostte het spel vóór de stijging?",
    "g8.q_two_discounts": "Een jas krijgt eerst {p}% korting en daarna nog {q}% extra korting op de nieuwe prijs. Hoeveel procent korting is dat samen?",
    "g8.q_interest3": "Je zet €{amount} op een spaarrekening met {pct}% rente per jaar. Hoeveel staat er na 3 jaar op de rekening?",
    "g8.q_pct_of_pct": "Hoeveel is {p}% van {q}% van {n}?",

    // --- Het X-Mysterie -----------------------------------------------------------------
    "g8.q_system_general": "Los het stelsel op: {l1} = {c1} en {l2} = {c2}. Wat zijn x en y?",
    "g8.q_system_word":
      "{n1} pennen en {m1} schriften kosten samen €{c1}. {n2} pennen en {m2} schriften kosten samen €{c2}. Noem de prijs van een pen x en de prijs van een schrift y (in hele euro's). Wat zijn x en y?",
    "g8.q_quadratic": "x² + {b}x = {c}, en x is een positief geheel getal. Wat is x?",

    // --- Meetkunde Meesters ----------------------------------------------------------------
    "g8.q_pyth_hyp": "Een rechthoekige driehoek heeft rechthoekszijden van {a} cm en {b} cm. Hoe lang is de schuine zijde (in cm)?",
    "g8.q_pyth_leg": "In een rechthoekige driehoek is de schuine zijde {c} cm en een rechthoekszijde {a} cm. Hoe lang is de andere rechthoekszijde (in cm)?",
    "g8.q_trapezoid": "Een trapezium heeft evenwijdige zijden van {p} cm en {q} cm en een hoogte van {h} cm. Wat is de oppervlakte (in cm²)?",
    "g8.q_polygon_sum": "Hoeveel graden is de som van alle hoeken van een {n}-hoek?",
    "g8.q_polygon_one": "Hoeveel graden is elke hoek van een regelmatige {n}-hoek?",
    "g8.q_cylinder": "Een cilinder heeft een straal van {r} cm en een hoogte van {h} cm. Hoeveel cm³ is de inhoud? (gebruik π = 3,14)",
    "g8.q_sphere": "Een bol heeft een straal van {r} cm. Hoeveel cm³ is de inhoud? (4/3 × π × r³, gebruik π = 3,14)",
    "g8.q_diagonal": "Een rechthoek is {a} cm bij {b} cm. Hoe lang is de diagonaal (in cm)?",
    "g8.q_distance": "Hoe groot is de afstand tussen de punten {p1} en {p2} in een assenstelsel? (Eén hokje is 1 lang.)",
    "g8.q_isosceles": "Een gelijkbenige driehoek heeft twee zijden van {leg} cm en een basis van {base} cm. Wat is de oppervlakte (in cm²)? Zoek eerst de hoogte.",

    // --- Verhoudingen & Snelheid ------------------------------------------------------------------
    "g8.q_inverse": "{n1} arbeiders doen een klus in {d1} dagen. Hoeveel dagen doen {n2} arbeiders over dezelfde klus? (Meer arbeiders, minder dagen!)",
    "g8.answer_label_days": "Aantal dagen",
    "g8.q_kmh_to_ms": "Een fietser rijdt {kmh} km/u. Hoeveel meter per seconde is dat?",
    "g8.answer_label_ms": "Meter per seconde",
    "g8.q_three_parts": "Drie vrienden verdelen €{total} in de verhouding {a} : {b} : {c}. Hoeveel krijgt de vriend met het grootste deel?",
    "g8.q_map_area": "Op een kaart met schaal 1 : {scale} is een veld {l} cm bij {w} cm. Hoeveel m² is het veld in het echt?",
    "g8.answer_label_m2": "Vierkante meter",
    "g8.q_meeting":
      "Twee steden liggen {distance} km uit elkaar. Tegelijk vertrekken twee auto's naar elkaar toe: een met {v1} km/u en een met {v2} km/u. Na hoeveel minuten ontmoeten ze elkaar?",
    "g8.q_average_speed": "Je rijdt {d} km heen met {v1} km/u en dezelfde {d} km terug met {v2} km/u. Wat is je gemiddelde snelheid voor de hele reis (in km/u)?",
    "g8.q_work_together": "Anna schildert een kamer in {a} uur, Bram doet dezelfde kamer in {b} uur. Hoeveel uur doen ze erover als ze samen schilderen?",
    "g8.answer_label_hours": "Aantal uren",
    "g8.q_mix": "Je mengt {l1} liter sap met {p1}% vruchtensap met {l2} liter sap met {p2}% vruchtensap. Hoeveel procent vruchtensap zit er in het mengsel?",

    // --- Getallen Universum -----------------------------------------------------------------------------
    "g8.q_exp_n": "Schrijf {expr} als {base}ⁿ. Wat is n?",
    "g8.q_sci_exp": "Schrijf {n} als {mantissa} × 10ⁿ. Wat is n?",
    "g8.q_sci_product": "({m1} × 10{e1}) × ({m2} × 10{e2}) = a × 10ⁿ, waarbij a tussen 1 en 10 ligt. Wat is n?",
    "g8.q_sqrt_floor": "√{x} ligt tussen twee opeenvolgende hele getallen. Wat is het kleinste van die twee?",

    // --- Logica Lab ----------------------------------------------------------------------------------------
    "g8.rule_triangular": "Het verschil wordt elke keer 1 groter (driehoeksgetallen: 1, 3, 6, 10, 15 …).",
    "g8.rule_primes": "Het zijn opeenvolgende priemgetallen: alleen deelbaar door 1 en zichzelf.",
    "g8.rule_pow_plus": "Het zijn machten van {base} plus {add}: de verschillen worden elke keer {base} keer zo groot.",
    "g8.rule_quad": "Het is n² + n + {add}: de verschillen worden elke keer 2 groter.",
    "g8.rule_triple_minus": "Elke keer × 3 en dan − {k}.",
    "g8.rule_cube_plus": "Het is n³ + n: een derdemacht plus het getal zelf.",
    "g8.q_function": "Een rekenmachine doet steeds: {rule}. Je stopt {input} erin. Wat komt eruit?",
    "g8.q_function_back": "Een rekenmachine doet steeds: {rule}. Er komt {out} uit. Welk getal stopte je erin?",
    "g8.why_function": "Voer de stappen uit op {input}: de eerste stap geeft {step1}, de tweede geeft {out}.",
    "g8.why_function_back": "Werk terug: maak de laatste stap ongedaan ({step1}), deel dan door {a}: {step1} : {a} = {input}.",
    "g8.q_table": "Een tabel volgt een rechte lijn: x = {xs} geeft y = {ys}. Hoeveel is y als x = {x}?",
    "g8.why_table": "Elke stap in x geeft {slope} erbij in y. Dus y = {slope} × x + ({start}), en bij x = {x}: y = {answer}.",

    // --- Getallenjacht -------------------------------------------------------------------------------------------
    "jacht.rule_square_odd": "Tik alle ONEVEN KWADRATEN aan (1, 9, 25, 49, ...)",
    "jacht.rule_div_by_9": "Tik alle getallen aan die deelbaar zijn door 9 (tip: de cijfers samen zijn ook deelbaar door 9)",
    "jacht.rule_multiple_all": "Tik alle getallen aan die in de tafel van {a} EN {b} EN {c} staan",
    "jacht.rule_cube_or_square": "Tik alle KWADRATEN en alle DERDEMACHTEN aan",
    "jacht.rule_twin_prime": "Tik alle TWEELINGPRIEMEN aan (een priemgetal dat 2 verschilt van een ander priemgetal)",

    // --- Pretparkbaas -------------------------------------------------------------------------------------------------
    "park.q_breakeven":
      "Een nieuwe attractie kost €{cost} om te bouwen. Elke bezoeker betaalt {fee} en kost {each} aan onderhoud. Hoeveel bezoekers heb je minstens nodig om de bouwkosten terug te verdienen?",
    "park.why_breakeven": "Per bezoeker houd je over: {fee} − {each}. Deel de bouwkosten (€{cost}) daardoor en rond naar boven af: {answer} bezoekers.",
    "park.q_profitpct": "Je koopt een knuffel voor €{buy} in en verkoopt hem voor {sell}. Hoeveel procent winst is dat?",
    "park.why_profitpct": "Winst in procenten = winst : inkoopprijs. De winst is {sell} − €{buy}; die deel je door €{buy}: {answer}.",
    "park.q_reversevat": "Een ticket kost {incl} inclusief 21% btw. Wat is de prijs zonder btw?",
    "park.why_reversevat": "{incl} is 121%. Deel door 121 en keer 100: zonder btw is het {answer}.",
    "park.q_compound": "Het park leent €{amount} met {pct}% rente per jaar (rente over rente). Hoeveel moet er na 2 jaar worden terugbetaald?",
    "park.why_compound": "Elk jaar komt er {pct}% bij over het bedrag van dat moment, dus twee keer × (100 + {pct})%. Na 2 jaar: {answer}.",
    "park.q_twodiscounts": "Een jaarkaart van €{price} krijgt eerst {p}% korting en daarna nog {q}% op de nieuwe prijs. Wat betaal je?",
    "park.why_twodiscounts": "Eerst {p}% eraf, dan {q}% van wat overblijft. Je betaalt {answer}.",

    // --- arcade: endless play and pause -----------------------------------------------------------------------------------
    "arcade.paused": "⏸ Pauze — denk rustig na",
    "arcade.pause_button": "⏸ Pauze",
    "arcade.resume_button": "▶ Verder",
    "arcade.pause_hint": "Even nadenken? Druk op Pauze (of P): de vraag en de antwoorden blijven staan.",
    "arcade.run_label": "Hoe lang wil je spelen?",
    "arcade.run_endless": "♾️ Eindeloos",
    "arcade.run_fixed": "{questions} vragen",
    "arcade.endless_how":
      "Eindeloos: geen limiet op het aantal vragen! Na {hearts} goede antwoorden achter elkaar krijg je een ❤️ terug. Je stopt als je hartjes op zijn — of als je zelf op Stoppen drukt.",

    // --- badges, rewards, tiers -----------------------------------------------------------------------------------------------
    "badges.professor.name": "Professor: level 7 beheerst in een spel",
    "badges.genius.name": "Genie: level 8 beheerst in een spel",
    "badges.boss3.name": "Baasjager: drie eindbazen verslagen",
    "badges.boss_all.name": "Eindbaas-kampioen: alle eindbazen verslagen",
    "rewards.tier_boss": "🐲 Eindbaas",
    "rewards.lock_reason_boss": "Te winnen in de Eindbaas-arena",
    "rewards.avatar_professor": "Professor",
    "rewards.avatar_lab_robot": "Laborobot",
    "rewards.avatar_quantum_cat": "Quantumkat",
    "rewards.sticker_pi": "Pi-taart",
    "rewards.sticker_pythagoras": "Pythagoras-driehoek",
    "rewards.gift_golden_calculator": "Gouden rekenmachine",
    "rewards.theme_neon": "Neon",
    "rewards.avatar_3d_genius": "3D Genie",
    "rewards.trophy_boss_3": "Trofee: Octo-Opteller",
    "rewards.trophy_boss_4": "Trofee: Schorpioen Som",
    "rewards.trophy_boss_5": "Trofee: Graaf Getal",
    "rewards.trophy_boss_6": "Trofee: Draak Deler",
    "rewards.trophy_boss_7": "Trofee: Robot Rekenaar",
    "rewards.trophy_boss_8": "Trofee: Professor Pythagoras",
    "rewards.trophy_boss_9": "Trofee: De Eindbaas Oneindig",
    "rewards.sticker_star_lab": "Sterrenlab",
    "rewards.avatar_star_phoenix": "Sterrenfeniks",
    "rewards.theme_starlight": "Sterrenlicht",
    "rewards.avatar_star_robot": "Sterrenrobot",
    "rewards.sticker_star_galaxy": "Sterrenstelsel",

    // --- navigation ---------------------------------------------------------------------------------------------------------------
    "nav.baas": "Eindbaas-arena",
    "nav.readme": "Zo werkt het spel",

    // --- Boss Arena --------------------------------------------------------------------------------------------------------------------
    "boss.title": "Eindbaas-arena",
    "boss.subtitle": "Elke baas stelt vragen van één level, uit alle rekenspellen door elkaar.",
    "boss.intro":
      "Versla de eindbazen! De baas heeft **6 levenspunten**. Elk goed antwoord haalt er één af; elk fout antwoord kost jou een ❤️ (je hebt er **3**). Geen klok — denk rustig na. De **eerste keer** dat je een baas verslaat krijg je munten en een trofee; daarna is vechten oefening. Een baas wordt beschikbaar als je dat level in een rekenspel hebt bereikt.",
    "boss.progress": "{n} van {total} eindbazen verslagen",
    "boss.card_level": "Level {level}",
    "boss.locked": "🔒 Bereik eerst level {level} in een rekenspel",
    "boss.beaten": "✅ Verslagen",
    "boss.fight": "⚔️ Vecht!",
    "boss.rematch": "⚔️ Nog een keer",
    "boss.suggested": "👉 Jouw volgende baas",
    "boss.reward_line": "Beloning: {coins} 🪙 en een trofee",
    "boss.hp_label": "Baas",
    "boss.hearts_label": "Jij",
    "boss.question_n": "Vraag {n}",
    "boss.from_game": "uit {game}",
    "boss.check": "Controleer",
    "boss.next": "Volgende vraag ▶",
    "boss.type_first": "Typ eerst een antwoord.",
    "boss.hit": "💥 Raak! De baas verliest een levenspunt.",
    "boss.miss": "💔 Fout! Je verliest een hartje.",
    "boss.answer_was": "Het antwoord was {answer}.",
    "boss.victory_title": "🏆 Je hebt {boss} verslagen!",
    "boss.victory_first": "De eerste keer! Je krijgt {coins} 🪙 en de trofee “{trophy}”.",
    "boss.victory_again": "Weer gewonnen! Een rematch levert geen munten op, maar wel oefening.",
    "boss.defeat_title": "💪 {boss} was te sterk — deze keer.",
    "boss.defeat_text": "Je had {correct} antwoord(en) goed. Lees de tips en probeer het nog een keer!",
    "boss.back": "Terug naar de arena",
    "boss.again": "Nog een poging",
    "boss.next_boss": "Naar de volgende baas ▶",
    "boss.toast_win": "{boss} verslagen!",
    "boss.name_3": "Octo-Opteller",
    "boss.name_4": "Schorpioen Som",
    "boss.name_5": "Graaf Getal",
    "boss.name_6": "Draak Deler",
    "boss.name_7": "Robot Rekenaar",
    "boss.name_8": "Professor Pythagoras",
    "boss.name_9": "De Eindbaas Oneindig",

    // --- The README page -------------------------------------------------------------------------------------------------------------------------
    "readme.title": "Zo werkt het spel",
    "readme.subtitle": "Alles wat je moet weten — voor kinderen én ouders.",
    "readme.intro":
      "Dit is een verzameling van **26 reken-, lees-, arcade- en denkspellen** met oefeningen voor **groep 1 tot en met 8** en extra uitdagingen voor wie verder wil. Je hoeft niets te installeren, er is geen account en alles wat je invult blijft op jouw apparaat. Hieronder staat hoe het werkt.",
    "readme.s1_title": "🎮 Hoe speel je?",
    "readme.s1_body":
      "* **Kies een spel** in het menu of op de beginpagina. Elk spel stelt een vraag: typ je antwoord en druk op *Controleer*.\n* **Goed antwoord?** Je krijgt punten en 🪙 munten. **Fout?** Je ziet wat het antwoord moest zijn en een tip met de getallen van die vraag.\n* **Elk spel past zich aan:** drie goede antwoorden achter elkaar en je gaat een level omhoog; twee fouten achter elkaar en je gaat een level terug. Je kunt ook zelf een level kiezen.\n* **Taal:** kies Nederlands, English of Tiếng Việt in het menu.",
    "readme.s2_title": "🪜 De levels 0 t/m 9",
    "readme.s2_body":
      "* **Level 0–5:** van warming-up tot expert (groep 6 en 7).\n* **Level 6–7 · Kampioen en Legende:** groep 8 — breuken keer breuken, cirkels, btw, rente, negatieve getallen.\n* **Level 8–9 · Professor en Genie:** maths voor de brugklas en klas 2 (zoals *grade 8*): machten en wortels, Pythagoras, vergelijkingen met x aan beide kanten en stelsels, procenten die op elkaar doorrekenen, kubussen en cilinders, snelheden en verhoudingen.\n* **Level 7 beheersen** telt nu ook als *beheerst*: je krijgt een bonus en sterren, en je gaat door naar level 8. De lees- en taalspellen (Leesdetective, Woordenschat Wizard, Spellingstorm) blijven bij level 7.\n* Een level dat je al **beheerst** betaalt geen munten meer; het spel wijst je dan de weg omhoog.",
    "readme.s3_title": "🕹️ Arcade: Fladdervogel, Sprongheld, Lavatoren, Turbokart",
    "readme.s3_body":
      "* **Fladdervogel en Sprongheld zijn nu eindeloos:** geen limiet op het aantal vragen. Je stopt pas als je geen ❤️ meer hebt of zelf op *Stoppen* drukt. Na **5 goede antwoorden achter elkaar** krijg je een hartje terug, en het tempo loopt langzaam op. Wil je toch een korte ronde? Kies *12 vragen* op het startscherm.\n* **Pauze:** druk op *⏸ Pauze* (of op **P** of **Esc**). Het spel staat stil, maar de vraag en de antwoorden blijven zichtbaar, zodat je rustig kunt nadenken. Bij *▶ Verder* telt het eerst **3, 2, 1** af, zodat je niet midden in een sprong wordt gegooid. Het spel pauzeert ook vanzelf als je naar een ander tabblad gaat.\n* **Een fout antwoord kost nooit een hartje** — alleen botsen doet dat. Lezen mag dus even duren.\n* Alle arcadespellen kennen sommen of woorden: kies bovenaan *Sommen* of *Woorden*.",
    "readme.s4_title": "🧩 Puzzel & strategie",
    "readme.s4_body":
      "Zeven spellen zonder klok, waar de som de manier is om te winnen: **Rekendoku** (kooi-puzzel), **Tafeltactiek** (bordspel tegen de computer), **Pretparkbaas** (bouw een park), **Telduel** (wie het doelgetal zegt wint), **Weegpuzzel** (weegschalen met fruit), **Kapotte Rekenmachine** (zo weinig mogelijk toetsen) en **Getallenbouwer** (bouw het doel van kaarten). Elk heeft een 💡 hint; een winst *mét* hint telt voor de helft en laat je op hetzelfde level.",
    "readme.s5_title": "🐲 Eindbaas-arena",
    "readme.s5_body":
      "Voor elk level van 3 t/m 9 is er een **eindbaas**. Hij stelt vragen van dat level uit alle rekenspellen door elkaar. Elk goed antwoord haalt een van zijn 6 levenspunten weg; elk fout antwoord kost jou een ❤️ (je hebt er 3). De **eerste keer** dat je een baas verslaat krijg je munten en een **trofee**. Een baas is beschikbaar zodra je dat level in een rekenspel hebt bereikt — dus hoger komen = nieuwe bazen!",
    "readme.s6_title": "🌟 Sterren, munten en beloningen",
    "readme.s6_body":
      "* **Munten 🪙** verdien je met goede antwoorden. Besteed ze in de **beloningenwinkel** aan figuren, stickers en kleurthema's. Tik op 🎯 om een spaardoel te kiezen.\n* **Sterren ⭐** krijg je als je een level voor het eerst *beheerst* — hoe hoger het level, hoe meer sterren (level 8 geeft er 5!). Op het **Sterrenpad** haal je er beloningen mee op die je nergens kunt kopen.\n* **Dagelijkse opdrachten, schatkist, dagen-op-rij en 47 badges** houden het leuk om terug te komen. **Rekie**, je rekenmaatje, groeit mee.\n* Niets is te *farmen*: een beheerst level betaalt niet nog een keer, en een eindbaas-trofee krijg je maar één keer.",
    "readme.s7_title": "👪 Voor ouders",
    "readme.s7_body":
      "* Het **Ouder Dashboard** laat per spel de nauwkeurigheid zien, welke levels beheerst zijn en wanneer, en het volledige antwoordenlog (met CSV-export).\n* **Privacy:** er is geen account en geen server. Alles staat in de browser op dit apparaat. Geen advertenties, geen tracking.\n* **Offline:** na één keer openen werkt de app zonder internet, ook op een tablet (zet hem op het beginscherm).\n* Online racen tegen elkaar werkt alleen als je de app zelf host; samen spelen op één apparaat werkt altijd.",
    "readme.s8_title": "🆘 Vastgelopen? Tips",
    "readme.s8_body":
      "* Lees de tip na een fout antwoord: die gebruikt de getallen van jouw vraag.\n* Het **Uitleg**-menu legt de ideeën achter elk spel uit, ook die van Professor en Genie.\n* Te moeilijk? Kies zelf een lager level; je voortgang blijft bewaard.\n* Een idee of een fout gevonden? Mail via de ✉️-link in het menu.",
    "readme.footer": "Veel plezier — en blijf klimmen! 🚀",

    // --- Uitleg: levels 8-9 ---------------------------------------------------------------------------------------------------------------------------------------------------------
    "uitleg.topic_prof": "🔬 Professor & Genie (level 8-9)",
    "uitleg.body_prof":
      "**Machten en wortels** — 2⁵ = 2 × 2 × 2 × 2 × 2 = 32. √144 = 12, want 12 × 12 = 144. ∛343 = 7, want 7 × 7 × 7 = 343. Een negatieve macht is een breuk: 10⁻² = 1 : 100 = 0,01.\n* **Rekenregels:** 2³ × 2⁴ = 2⁷ (exponenten optellen), 2⁷ : 2³ = 2⁴ (aftrekken), (2³)² = 2⁶ (vermenigvuldigen).\n* **Wetenschappelijke notatie:** 45 000 000 = 4,5 × 10⁷.\n\n**Handige trucs** — 99 × 37 = 100 × 37 − 37. 47 × 53 = (50 − 3)(50 + 3) = 50² − 3² = 2491.\n\n**Pythagoras** — in een rechthoekige driehoek geldt a² + b² = c², met c de schuine zijde. 3-4-5, 5-12-13 en 8-15-17 komen vaak voor.\n\n**Vergelijkingen** — haal de x'en naar één kant en de getallen naar de andere: 7x − 2 = 3x + 14 → 4x = 16 → x = 4. Bij een **stelsel** met x en y haal je eerst één onbekende weg (optellen of aftrekken, of invullen).\n\n**Procenten die doorrekenen** — +20% en daarna −20% is *niet* hetzelfde als niets doen: 100 → 120 → 96. Bij een stijging van 25% is de oude prijs de nieuwe prijs : 1,25.\n\n**Snelheid en tempo** — gemiddelde snelheid = totale afstand : totale tijd (niet het gemiddelde van twee snelheden). Samen werken: tel de *deeltjes per uur* op (1/3 + 1/6 = 1/2, dus samen 2 uur).",
  },

  en: {
    // --- levels -------------------------------------------------------------
    "common.difficulty_professor": "Professor (grade 8)",
    "common.difficulty_genius": "Genius (grade 8, top)",
    "home.challenge_secondary":
      "You've mastered level 7 in {game}! Next come the new secondary-school levels: Professor and Genius 🔬",

    // --- the worked-solution tip and shared words ----------------------------
    "g8.tip": "💡 One way to do it: {steps}",
    "g8.so": "so",
    "g8.q_calc": "What is {expr}?",
    "g8.parts": "parts",
    "g8.worker_days": "worker-days",

    // --- Breuken Baas ---------------------------------------------------------
    "g8.q_frac_div": "What is {n1}/{d1} ÷ {n2}/{d2}? Fill in the numerator and the denominator. (Dividing by a fraction is multiplying by its flip.)",
    "g8.q_mixed_add": "What is {w1} {n1}/{d1} + {w2} {n2}/{d2}? Give your answer as one fraction (numerator and denominator), for example 17/6.",
    "g8.q_frac_sub": "What is {n1}/{d1} − {n2}/{d2}? Find a common denominator first.",
    "g8.q_frac_order": "What is {n1}/{d1} + {n2}/{d2} × {n3}/{d3}? Mind the order of operations!",
    "g8.q_frac_three": "What is {n1}/{d1} + {n2}/{d2} − {n3}/{d3}?",
    "g8.q_frac_bracket_div": "What is ({n1}/{d1} + {n2}/{d2}) ÷ {n3}/{d3}? Brackets first!",

    // --- Meten is Weten ----------------------------------------------------------
    "g8.q_night": "A night train leaves at {start} and arrives at {end} the next morning. How many minutes does the journey take?",
    "g8.q_sci_earth_sun": "The distance from the Earth to the Sun is 150 000 000 km = 1.5 × 10ⁿ km. What is n?",
    "g8.q_sci_light": "Light travels 300 000 km per second = 3 × 10ⁿ km per second. What is n?",
    "g8.q_sci_hair": "A hair is 0.00007 m thick = 7 × 10ⁿ m. What is n? (Careful: n is negative!)",
    "g8.q_sci_bacterium": "A bacterium is 0.000002 m long = 2 × 10ⁿ m. What is n? (Careful: n is negative!)",
    "g8.q_sci_moon": "The Moon is on average 384 000 km from the Earth = 3.84 × 10ⁿ km. What is n?",
    "g8.q_sci_world": "The Earth has about 8 000 000 000 people = 8 × 10ⁿ. What is n?",
    "g8.q_density": "A block of {material} of {volume} cm³ has a density of {density} g/cm³. How many grams does the block weigh? (mass = density × volume)",
    "g8.material_aluminium": "aluminium",
    "g8.material_steel": "steel",
    "g8.material_copper": "copper",
    "g8.material_lead": "lead",
    "g8.material_gold": "gold",
    "g8.answer_label_gram": "Weight in grams",
    "g8.q_flow": "A tap gives {n} litres of water per minute. How many m³ of water is that per hour? (1 m³ = 1000 litres)",
    "g8.q_hectare": "A meadow is {l} m by {w} m. How many hectares is that? (1 ha = 10 000 m²)",

    // --- Procenten Puzzel ------------------------------------------------------------
    "g8.q_pct_up_down": "A price of €{base} first goes up {p}% and then down {q}%. What is the new price?",
    "g8.q_reverse_vat": "A coat costs €{incl} including 21% VAT. What does the coat cost without VAT?",
    "g8.q_interest2": "You put €{amount} in a savings account at {pct}% interest a year. How much is in the account after 2 years? (interest on interest)",
    "g8.q_reverse_up": "After a price rise of {p}% a game costs €{now}. What did the game cost before the rise?",
    "g8.q_two_discounts": "A coat gets {p}% off first and then another {q}% off the new price. How many percent off is that altogether?",
    "g8.q_interest3": "You put €{amount} in a savings account at {pct}% interest a year. How much is in the account after 3 years?",
    "g8.q_pct_of_pct": "What is {p}% of {q}% of {n}?",

    // --- Het X-Mysterie -----------------------------------------------------------------
    "g8.q_system_general": "Solve the system: {l1} = {c1} and {l2} = {c2}. What are x and y?",
    "g8.q_system_word":
      "{n1} pens and {m1} notebooks cost €{c1} together. {n2} pens and {m2} notebooks cost €{c2} together. Call the price of a pen x and the price of a notebook y (in whole euros). What are x and y?",
    "g8.q_quadratic": "x² + {b}x = {c}, and x is a positive whole number. What is x?",

    // --- Meetkunde Meesters ----------------------------------------------------------------
    "g8.q_pyth_hyp": "A right-angled triangle has legs of {a} cm and {b} cm. How long is the hypotenuse (in cm)?",
    "g8.q_pyth_leg": "In a right-angled triangle the hypotenuse is {c} cm and one leg is {a} cm. How long is the other leg (in cm)?",
    "g8.q_trapezoid": "A trapezoid has parallel sides of {p} cm and {q} cm and a height of {h} cm. What is its area (in cm²)?",
    "g8.q_polygon_sum": "How many degrees do all the angles of a {n}-sided polygon add up to?",
    "g8.q_polygon_one": "How many degrees is each angle of a regular {n}-sided polygon?",
    "g8.q_cylinder": "A cylinder has a radius of {r} cm and a height of {h} cm. What is its volume in cm³? (use π = 3.14)",
    "g8.q_sphere": "A sphere has a radius of {r} cm. What is its volume in cm³? (4/3 × π × r³, use π = 3.14)",
    "g8.q_diagonal": "A rectangle is {a} cm by {b} cm. How long is the diagonal (in cm)?",
    "g8.q_distance": "How far apart are the points {p1} and {p2} on a coordinate grid? (One square is 1 long.)",
    "g8.q_isosceles": "An isosceles triangle has two sides of {leg} cm and a base of {base} cm. What is its area (in cm²)? Find the height first.",

    // --- Verhoudingen & Snelheid ------------------------------------------------------------------
    "g8.q_inverse": "{n1} workers do a job in {d1} days. How many days do {n2} workers need for the same job? (More workers, fewer days!)",
    "g8.answer_label_days": "Number of days",
    "g8.q_kmh_to_ms": "A cyclist rides at {kmh} km/h. How many metres per second is that?",
    "g8.answer_label_ms": "Metres per second",
    "g8.q_three_parts": "Three friends share €{total} in the ratio {a} : {b} : {c}. How much does the friend with the biggest share get?",
    "g8.q_map_area": "On a map with scale 1 : {scale} a field is {l} cm by {w} cm. How many m² is the field in real life?",
    "g8.answer_label_m2": "Square metres",
    "g8.q_meeting":
      "Two towns are {distance} km apart. At the same moment two cars set off towards each other: one at {v1} km/h and one at {v2} km/h. After how many minutes do they meet?",
    "g8.q_average_speed": "You drive {d} km there at {v1} km/h and the same {d} km back at {v2} km/h. What is your average speed for the whole trip (in km/h)?",
    "g8.q_work_together": "Anna paints a room in {a} hours, Bram paints the same room in {b} hours. How many hours do they need if they paint together?",
    "g8.answer_label_hours": "Number of hours",
    "g8.q_mix": "You mix {l1} litres of juice with {p1}% fruit juice and {l2} litres of juice with {p2}% fruit juice. What percentage fruit juice is in the mix?",

    // --- Getallen Universum -----------------------------------------------------------------------------
    "g8.q_exp_n": "Write {expr} as {base}ⁿ. What is n?",
    "g8.q_sci_exp": "Write {n} as {mantissa} × 10ⁿ. What is n?",
    "g8.q_sci_product": "({m1} × 10{e1}) × ({m2} × 10{e2}) = a × 10ⁿ, where a is between 1 and 10. What is n?",
    "g8.q_sqrt_floor": "√{x} lies between two consecutive whole numbers. What is the smaller of the two?",

    // --- Logica Lab ----------------------------------------------------------------------------------------
    "g8.rule_triangular": "The difference grows by 1 each time (triangular numbers: 1, 3, 6, 10, 15 …).",
    "g8.rule_primes": "They are consecutive prime numbers: only divisible by 1 and themselves.",
    "g8.rule_pow_plus": "They are powers of {base} plus {add}: the differences get {base} times as big each time.",
    "g8.rule_quad": "It is n² + n + {add}: the differences grow by 2 each time.",
    "g8.rule_triple_minus": "Each time × 3 and then − {k}.",
    "g8.rule_cube_plus": "It is n³ + n: a cube plus the number itself.",
    "g8.q_function": "A calculator always does: {rule}. You put in {input}. What comes out?",
    "g8.q_function_back": "A calculator always does: {rule}. {out} comes out. Which number did you put in?",
    "g8.why_function": "Do the steps on {input}: the first step gives {step1}, the second gives {out}.",
    "g8.why_function_back": "Work backwards: undo the last step ({step1}), then divide by {a}: {step1} ÷ {a} = {input}.",
    "g8.q_table": "A table follows a straight line: x = {xs} gives y = {ys}. What is y when x = {x}?",
    "g8.why_table": "Each step in x adds {slope} to y. So y = {slope} × x + ({start}), and at x = {x}: y = {answer}.",

    // --- Getallenjacht -------------------------------------------------------------------------------------------
    "jacht.rule_square_odd": "Tap every ODD SQUARE number (1, 9, 25, 49, ...)",
    "jacht.rule_div_by_9": "Tap every number that divides by 9 (tip: its digits add up to a multiple of 9, too)",
    "jacht.rule_multiple_all": "Tap every number in the {a} times table AND the {b} times table AND the {c} times table",
    "jacht.rule_cube_or_square": "Tap every SQUARE number and every CUBE number",
    "jacht.rule_twin_prime": "Tap every TWIN PRIME (a prime that differs by 2 from another prime)",

    // --- Pretparkbaas -------------------------------------------------------------------------------------------------
    "park.q_breakeven":
      "A new attraction costs €{cost} to build. Every visitor pays {fee} and costs {each} to look after. How many visitors do you need at least to earn the building cost back?",
    "park.why_breakeven": "Per visitor you keep: {fee} − {each}. Divide the building cost (€{cost}) by that and round up: {answer} visitors.",
    "park.q_profitpct": "You buy a cuddly toy for €{buy} and sell it for {sell}. What percentage profit is that?",
    "park.why_profitpct": "Profit percentage = profit ÷ buying price. The profit is {sell} − €{buy}; divide it by €{buy}: {answer}.",
    "park.q_reversevat": "A ticket costs {incl} including 21% VAT. What is the price without VAT?",
    "park.why_reversevat": "{incl} is 121%. Divide by 121 and times 100: without VAT it is {answer}.",
    "park.q_compound": "The park borrows €{amount} at {pct}% interest a year (interest on interest). How much must be paid back after 2 years?",
    "park.why_compound": "Each year {pct}% is added to the amount at that moment, so × (100 + {pct})% twice. After 2 years: {answer}.",
    "park.q_twodiscounts": "A season pass of €{price} gets {p}% off first and then another {q}% off the new price. What do you pay?",
    "park.why_twodiscounts": "First {p}% off, then {q}% of what is left. You pay {answer}.",

    // --- arcade: endless play and pause -----------------------------------------------------------------------------------
    "arcade.paused": "⏸ Paused — take your time",
    "arcade.pause_button": "⏸ Pause",
    "arcade.resume_button": "▶ Resume",
    "arcade.pause_hint": "Need to think? Press Pause (or P): the question and the answers stay put.",
    "arcade.run_label": "How long do you want to play?",
    "arcade.run_endless": "♾️ Endless",
    "arcade.run_fixed": "{questions} questions",
    "arcade.endless_how":
      "Endless: no limit on the number of questions! After {hearts} right answers in a row you get a ❤️ back. You stop when your hearts run out — or when you press Stop yourself.",

    // --- badges, rewards, tiers -----------------------------------------------------------------------------------------------
    "badges.professor.name": "Professor: mastered level 7 in a game",
    "badges.genius.name": "Genius: mastered level 8 in a game",
    "badges.boss3.name": "Boss hunter: three bosses beaten",
    "badges.boss_all.name": "Boss champion: every boss beaten",
    "rewards.tier_boss": "🐲 Boss",
    "rewards.lock_reason_boss": "Won in the Boss Arena",
    "rewards.avatar_professor": "Professor",
    "rewards.avatar_lab_robot": "Lab Robot",
    "rewards.avatar_quantum_cat": "Quantum Cat",
    "rewards.sticker_pi": "Pi Pie",
    "rewards.sticker_pythagoras": "Pythagoras Triangle",
    "rewards.gift_golden_calculator": "Golden Calculator",
    "rewards.theme_neon": "Neon",
    "rewards.avatar_3d_genius": "3D Genius",
    "rewards.trophy_boss_3": "Trophy: Octo-Adder",
    "rewards.trophy_boss_4": "Trophy: Scorpion Sum",
    "rewards.trophy_boss_5": "Trophy: Count Number",
    "rewards.trophy_boss_6": "Trophy: Divider Dragon",
    "rewards.trophy_boss_7": "Trophy: Robo Reckoner",
    "rewards.trophy_boss_8": "Trophy: Professor Pythagoras",
    "rewards.trophy_boss_9": "Trophy: The Infinite Final Boss",
    "rewards.sticker_star_lab": "Star Lab",
    "rewards.avatar_star_phoenix": "Star Phoenix",
    "rewards.theme_starlight": "Starlight",
    "rewards.avatar_star_robot": "Star Robot",
    "rewards.sticker_star_galaxy": "Star Galaxy",

    // --- navigation ---------------------------------------------------------------------------------------------------------------
    "nav.baas": "Boss Arena",
    "nav.readme": "How the game works",

    // --- Boss Arena --------------------------------------------------------------------------------------------------------------------
    "boss.title": "Boss Arena",
    "boss.subtitle": "Each boss asks questions from one level, mixed from all the maths games.",
    "boss.intro":
      "Beat the bosses! A boss has **6 hit points**. Every right answer takes one off; every wrong answer costs you a ❤️ (you have **3**). No clock — take your time. The **first time** you beat a boss you get coins and a trophy; after that, fighting is practice. A boss opens up once you have reached its level in a maths game.",
    "boss.progress": "{n} of {total} bosses beaten",
    "boss.card_level": "Level {level}",
    "boss.locked": "🔒 Reach level {level} in a maths game first",
    "boss.beaten": "✅ Beaten",
    "boss.fight": "⚔️ Fight!",
    "boss.rematch": "⚔️ Again",
    "boss.suggested": "👉 Your next boss",
    "boss.reward_line": "Reward: {coins} 🪙 and a trophy",
    "boss.hp_label": "Boss",
    "boss.hearts_label": "You",
    "boss.question_n": "Question {n}",
    "boss.from_game": "from {game}",
    "boss.check": "Check",
    "boss.next": "Next question ▶",
    "boss.type_first": "Type an answer first.",
    "boss.hit": "💥 Hit! The boss loses a hit point.",
    "boss.miss": "💔 Wrong! You lose a heart.",
    "boss.answer_was": "The answer was {answer}.",
    "boss.victory_title": "🏆 You beat {boss}!",
    "boss.victory_first": "The first time! You get {coins} 🪙 and the trophy “{trophy}”.",
    "boss.victory_again": "Won again! A rematch pays no coins, but it is good practice.",
    "boss.defeat_title": "💪 {boss} was too strong — this time.",
    "boss.defeat_text": "You got {correct} answer(s) right. Read the tips and have another go!",
    "boss.back": "Back to the arena",
    "boss.again": "Try again",
    "boss.next_boss": "On to the next boss ▶",
    "boss.toast_win": "{boss} beaten!",
    "boss.name_3": "Octo-Adder",
    "boss.name_4": "Scorpion Sum",
    "boss.name_5": "Count Number",
    "boss.name_6": "Divider Dragon",
    "boss.name_7": "Robo Reckoner",
    "boss.name_8": "Professor Pythagoras",
    "boss.name_9": "The Infinite Final Boss",

    // --- The README page -------------------------------------------------------------------------------------------------------------------------
    "readme.title": "How the game works",
    "readme.subtitle": "Everything you need to know — for children and parents.",
    "readme.intro":
      "This is a collection of **26 maths, reading, arcade and thinking games** with activities from **preschool to Grade 6** and extra challenges for older players. There is nothing to install, no account, and everything you type stays on your own device. Here is how it works.",
    "readme.s1_title": "🎮 How do you play?",
    "readme.s1_body":
      "* **Pick a game** in the menu or on the home page. Each game asks a question: type your answer and press *Check*.\n* **Right?** You get points and 🪙 coins. **Wrong?** You see what the answer should have been and a tip that uses the numbers of that question.\n* **Every game adapts:** three right answers in a row and you move up a level; two wrong in a row and you move back one. You can also pick a level yourself.\n* **Language:** choose Nederlands, English or Tiếng Việt in the menu.",
    "readme.s2_title": "🪜 Levels 0 to 9",
    "readme.s2_body":
      "* **Levels 0–5:** from warm-up to expert (groep 6 and 7).\n* **Levels 6–7 · Champion and Legend:** groep 8 — fractions times fractions, circles, VAT, interest, negative numbers.\n* **Levels 8–9 · Professor and Genius:** secondary-school maths (about *grade 8*): powers and roots, Pythagoras, equations with x on both sides and systems, percentages that build on each other, cylinders and spheres, speeds and ratios.\n* **Mastering level 7** now counts too: you get the bonus and stars, and you move on to level 8. The reading and language games (Reading Detective, Word Wizard, Spelling Storm) stay at level 7.\n* A level you have already **mastered** pays no more coins; the game points you the way up instead.",
    "readme.s3_title": "🕹️ Arcade: Flutter Bird, Jump Hero, Lava Tower, Turbo Kart",
    "readme.s3_body":
      "* **Flutter Bird and Jump Hero are now endless:** no limit on the number of questions. You only stop when you are out of ❤️ or press *Stop* yourself. After **5 right answers in a row** you win a heart back, and the pace slowly rises. Want a short round after all? Choose *12 questions* on the start screen.\n* **Pause:** press *⏸ Pause* (or **P** or **Esc**). The game stands still but the question and the answers stay visible, so you can think in peace. *▶ Resume* counts **3, 2, 1** first so you are not thrown into the middle of a jump. The game also pauses by itself when you switch to another tab.\n* **A wrong answer never costs a heart** — only crashing does. So reading may take a moment.\n* Every arcade game has sums or words: choose *Sums* or *Words* at the top.",
    "readme.s4_title": "🧩 Puzzles & strategy",
    "readme.s4_body":
      "Seven games without a clock, where the sum is the way to win: **Number Cages** (cage puzzle), **Times-Table Tactics** (board game against the computer), **Theme Park Boss** (build a park), **Count Duel** (whoever says the target wins), **Balance Puzzles** (scales with fruit), **Broken Calculator** (as few keys as possible) and **Number Builder** (build the target from cards). Each has a 💡 hint; a win *with* the hint counts half and keeps you on the same level.",
    "readme.s5_title": "🐲 Boss Arena",
    "readme.s5_body":
      "There is a **boss** for every level from 3 to 9. He asks questions from that level, mixed from all the maths games. Every right answer takes one of his 6 hit points; every wrong answer costs you a ❤️ (you have 3). The **first time** you beat a boss you get coins and a **trophy**. A boss opens up as soon as you have reached that level in a maths game — so climbing higher means new bosses!",
    "readme.s6_title": "🌟 Stars, coins and rewards",
    "readme.s6_body":
      "* **Coins 🪙** come from right answers. Spend them in the **reward shop** on characters, stickers and colour themes. Tap 🎯 to pick a savings goal.\n* **Stars ⭐** come from *mastering* a level for the first time — the higher the level, the more stars (level 8 is worth 5!). On the **Star Road** you claim rewards with them that cannot be bought anywhere.\n* **Daily quests, the treasure chest, days in a row and 47 badges** make it fun to come back. **Rekie**, your maths buddy, grows with you.\n* Nothing can be *farmed*: a mastered level does not pay twice, and a boss trophy comes only once.",
    "readme.s7_title": "👪 For parents",
    "readme.s7_body":
      "* The **Parent Dashboard** shows accuracy per game, which levels were mastered and when, and the full answer log (with CSV export).\n* **Privacy:** there is no account and no server. Everything is stored in the browser on this device. No ads, no tracking.\n* **Offline:** after opening it once the app works without internet, on a tablet too (add it to the home screen).\n* Online racing against each other only works if you host the app yourself; playing together on one device always works.",
    "readme.s8_title": "🆘 Stuck? Tips",
    "readme.s8_body":
      "* Read the tip after a wrong answer: it uses the numbers of your question.\n* The **Explanations** menu explains the ideas behind every game, Professor and Genius included.\n* Too hard? Pick a lower level yourself; your progress is kept.\n* Found a bug or have an idea? Mail us with the ✉️ link in the menu.",
    "readme.footer": "Have fun — and keep climbing! 🚀",

    // --- Uitleg: levels 8-9 ---------------------------------------------------------------------------------------------------------------------------------------------------------
    "uitleg.topic_prof": "🔬 Professor & Genius (levels 8-9)",
    "uitleg.body_prof":
      "**Powers and roots** — 2⁵ = 2 × 2 × 2 × 2 × 2 = 32. √144 = 12, because 12 × 12 = 144. ∛343 = 7, because 7 × 7 × 7 = 343. A negative power is a fraction: 10⁻² = 1 ÷ 100 = 0.01.\n* **Rules:** 2³ × 2⁴ = 2⁷ (add the exponents), 2⁷ ÷ 2³ = 2⁴ (subtract), (2³)² = 2⁶ (multiply).\n* **Scientific notation:** 45 000 000 = 4.5 × 10⁷.\n\n**Handy tricks** — 99 × 37 = 100 × 37 − 37. 47 × 53 = (50 − 3)(50 + 3) = 50² − 3² = 2491.\n\n**Pythagoras** — in a right-angled triangle a² + b² = c², where c is the hypotenuse. 3-4-5, 5-12-13 and 8-15-17 turn up a lot.\n\n**Equations** — move the x's to one side and the numbers to the other: 7x − 2 = 3x + 14 → 4x = 16 → x = 4. With a **system** of x and y, first get rid of one unknown (add or subtract the equations, or substitute).\n\n**Percentages that build on each other** — +20% and then −20% is *not* the same as doing nothing: 100 → 120 → 96. After a rise of 25% the old price is the new price ÷ 1.25.\n\n**Speed and pace** — average speed = total distance ÷ total time (not the average of two speeds). Working together: add the *parts per hour* (1/3 + 1/6 = 1/2, so 2 hours together).",
  },
};
