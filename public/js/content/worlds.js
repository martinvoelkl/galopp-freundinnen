'use strict';
// ===================== Länder (Welten) =====================
// exp: Expeditions-Land – wird im Takt (DROP_DAYS) freigeschaltet
const WORLDS = [
  { id: 'farm', n: 'Bauernhof', land: 'Deutschland', sky: ['#69bff2', '#dff3ff'], sun: '#fff6c2', far: { st: 'peaks', c: '#a7c0dc', snow: '#f3f7fb', A: 120 }, mid: { st: 'hills', c: '#86cc63', A: 60 }, gr: { top: '#62bb47', top2: '#4fa43a', dirt: '#a67a4d', track: '#cfa673' },
    decor: ['barn', 'appletree', 'appletree', 'hay', 'maypole', 'tree'], land_m: ['church'], part: 'butterfly',
    obs: { low: ['bale', '#e9c46a'], fence: ['fence', '#ffffff'], high: ['fence', '#9a6a40', 1], wide: ['bale2', '#e9c46a'], gap: ['water', '#5aa9e6'], mover: ['bird', '#ffffff', 'chicken'] },
    rivals: ['Vroni', 'Toni'], lv: ['Morgentau-Runde', 'Hühnerhof-Sprint', 'Heuballen-Hüpfer', 'Mühlbach-Galopp', 'Großes Hoffest'],
    story: ['Servus! Ich bin Vroni. Auf unserem Hof sind die Hühner frech – einfach drüberspringen! Und wisch nach rechts, wenn du mehr Münzen willst.', 'Wahnsinn, du reitest wie der Wind! Grüß mir die Steppe in der Mongolei – da ist der Himmel riesig.'] },
  { id: 'steppe', n: 'Steppe', land: 'Mongolei', sky: ['#5ea9e8', '#f3e6c4'], sun: '#fff3c0', far: { st: 'hills', c: '#b49a78', A: 90 }, mid: { st: 'hills', c: '#d2b56c', A: 40 }, gr: { top: '#d6b762', top2: '#c4a24d', dirt: '#9a7448', track: '#c9a777' },
    decor: ['yurt', 'grass', 'ovoo', 'grass', 'yurt', 'horsefar'], land_m: [], part: 'wind',
    obs: { low: ['rock', '#9b8d7e'], fence: ['fence', '#a0703f'], high: ['fence', '#7d5530', 1], wide: ['log', '#8b5a2b'], gap: ['water', '#6ab0d6'], mover: ['roller', '#c9a35a', 'tumble'] },
    rivals: ['Saraa', 'Bat'], lv: ['Weites Grasland', 'Jurten-Slalom', 'Adlerflug', 'Steppenwind', 'Naadam-Fest'],
    story: ['Sain baina uu! Ich bin Saraa. Hier wachsen Kinder praktisch auf dem Pferderücken auf. Mal sehen, ob du mithältst!', 'Beim Naadam-Fest hättest du einen Pokal bekommen! Nimm diesen Glücksstein mit in die Wüste.'] },
  { id: 'desert', n: 'Wüste', land: 'Ägypten', sky: ['#f6a254', '#ffe6b0'], sun: '#fff1c9', far: { st: 'dunes', c: '#e9b874', A: 70 }, mid: { st: 'dunes', c: '#f0c27f', A: 40 }, gr: { top: '#f3cd8a', top2: '#e7b971', dirt: '#c98f4f', track: '#ecc68c' },
    decor: ['palm', 'camel', 'palm', 'rockd'], land_m: ['pyramid', 'pyramid2'], part: 'sand', hot: 1,
    obs: { low: ['pot', '#d08a4a'], fence: ['fence', '#b8865a'], high: ['column', '#e2c08a'], wide: ['block', '#d9b077'], gap: ['water', '#3fb6c8'], mover: ['roller', '#b98c4f', 'tumble'] },
    rivals: ['Amira', 'Karim'], lv: ['Oasen-Lauf', 'Dünen-Wellen', 'Pyramiden-Blick', 'Sandsturm', 'Pharaonen-Pokal'],
    story: ['Marhaba! Ich bin Amira. In der Wüste ist es heiß – pass auf deine Ausdauer auf und nimm jede Karotte mit!', 'Die Pyramiden haben schon viele Reiterinnen gesehen, aber keine wie dich. Ab ans Meer!'] },
  { id: 'beach', n: 'Traumstrand', land: 'Karibik', sky: ['#3fb8f0', '#c9f1ff'], sun: '#fffbd0', far: { st: 'sea', c: '#2bb5c9', A: 40 }, mid: { st: 'flat', c: '#f4dca3', A: 8 }, gr: { top: '#f7e2a8', top2: '#eed08a', dirt: '#d9b46c', track: '#f2d898' },
    decor: ['palm', 'umbrella', 'palm', 'hut'], land_m: ['lighthouse', 'boat'], part: 'gull',
    obs: { low: ['castle', '#e8c780'], fence: ['fence', '#c9a06e'], high: ['board', '#ff6b9a'], wide: ['log', '#a77a4f'], gap: ['water', '#28c2d6'], mover: ['crab', '#ff6b4a'] },
    rivals: ['Kiana', 'Malik'], lv: ['Muschel-Sprint', 'Palmen-Paradies', 'Krabben-Chaos', 'Wellenreiter', 'Sonnenuntergangs-Cup'],
    story: ['Hey! Ich bin Kiana. Am Strand reiten ist das Schönste der Welt – nur die Krabben sind schnell!', 'Was für ein Ritt! Nimm eine Muschel als Andenken mit nach Schottland.'] },
  { id: 'scot', n: 'Highlands', land: 'Schottland', sky: ['#8aa7c4', '#e3ebf2'], sun: '#ffffff', far: { st: 'hills', c: '#8e86a8', A: 120 }, mid: { st: 'hills', c: '#7aa35f', A: 60 }, gr: { top: '#6fa155', top2: '#5c8b45', dirt: '#7d6450', track: '#a98d6f' },
    decor: ['heather', 'stonewall', 'pine', 'heather'], land_m: ['castle'], part: 'rain',
    obs: { low: ['barrel', '#8b5a2b'], fence: ['fence', '#d8d2c4'], high: ['wall', '#9a948a'], wide: ['bale2', '#d9c27a'], gap: ['water', '#4f7fa8'], mover: ['quad', '#f4f1ea', 'sheep'] },
    rivals: ['Isla', 'Callum'], lv: ['Nebelmorgen', 'Heidekraut-Pfad', 'Burgruinen-Ritt', 'Loch-Ness-Lauf', 'Highland-Games'],
    story: ['Hallo! Ich bin Isla. Bei uns nieselt es oft – aber die Burgen sind wie im Märchen. Vorsicht vor den Schafen!', 'Du hast die Highland-Games gewonnen! Nessie hat bestimmt zugeschaut. Weiter in die Toskana!'] },
  { id: 'tusc', n: 'Toskana', land: 'Italien', sky: ['#f08a6a', '#ffe0b5'], sun: '#fff0c9', far: { st: 'hills', c: '#c79a8f', A: 80 }, mid: { st: 'hills', c: '#a9b96a', A: 50 }, gr: { top: '#b7c26c', top2: '#9fae58', dirt: '#b57a52', track: '#d6a679' },
    decor: ['cypress', 'cypress', 'villa', 'vines', 'olive'], land_m: ['tower'], part: 'firefly',
    obs: { low: ['barrel', '#9b4f2b'], fence: ['fence', '#c9a06e'], high: ['wall', '#d9b98e'], wide: ['block', '#d4b28a'], gap: ['water', '#5aa9c6'], mover: ['quad', '#efe6d6', 'goat'] },
    rivals: ['Giulia', 'Matteo'], lv: ['Zypressen-Allee', 'Weinberg-Galopp', 'Olivenhain', 'Abendrot', 'Palio-Rennen'],
    story: ['Ciao! Ich bin Giulia. Siehst du den schiefen Turm dahinten? Bei uns geht die Sonne am schönsten unter.', 'Bravissima! Beim Palio würdest du ganz vorne reiten. Zieh dich warm an – es geht nach Norwegen!'] },
  { id: 'norway', n: 'Polarlicht', land: 'Norwegen', night: 1, sky: ['#0d1b3e', '#2b4a7a'], sun: '#f4f1d8', far: { st: 'peaks', c: '#3b5683', snow: '#e8f1ff', A: 150 }, mid: { st: 'hills', c: '#d9e6f5', A: 50 }, gr: { top: '#eef5fc', top2: '#d6e4f2', dirt: '#8aa0b8', track: '#dbe6f1' },
    decor: ['pineS', 'cabin', 'pineS', 'pineS'], land_m: [], part: 'snow', aurora: 1, snow: 1,
    obs: { low: ['ice', '#bfe6ff'], fence: ['fence', '#8b5a2b'], high: ['snowman', '#ffffff'], wide: ['logs', '#7d5530'], gap: ['water', '#2f5f8f'], mover: ['roller', '#ffffff', 'snow'] },
    rivals: ['Ingrid', 'Lars'], lv: ['Fjord-Funkeln', 'Elch-Pfad', 'Schneegestöber', 'Nordlicht-Nacht', 'Trollberg-Trophäe'],
    story: ['Hei! Ich bin Ingrid. Schau nach oben – das grüne Leuchten ist das Polarlicht! Die Schneebälle rollen übrigens auf dich zu.', 'Die Trolle sind beeindruckt! Jetzt wird es heiß: Ab in den Wilden Westen.'] },
  { id: 'west', n: 'Wilder Westen', land: 'USA', sky: ['#4fa3e3', '#ffd9a8'], sun: '#fff1c9', far: { st: 'mesa', c: '#c9604a', A: 130 }, mid: { st: 'mesa', c: '#d88a5a', A: 60 }, gr: { top: '#e0a46a', top2: '#cf8f56', dirt: '#a8603c', track: '#e3b07c' },
    decor: ['cactus', 'cactus', 'rockd', 'ranch'], land_m: [], part: 'dust', hot: 1,
    obs: { low: ['barrel', '#8b5a2b'], fence: ['fence', '#9a6a40'], high: ['cactusO', '#3f9a5a'], wide: ['bale2', '#e3c57a'], gap: ['canyon', '#5b2c1c'], mover: ['roller', '#b98c4f', 'tumble'] },
    rivals: ['Daisy', 'Cody'], lv: ['Kaktus-Korridor', 'Ranch-Rodeo', 'Canyon-Sprung', 'Goldrausch', 'Sheriff-Stern'],
    story: ['Howdy! Ich bin Daisy. Hier gibt es Canyons – fällst du rein, kostet das ein Herz. Also: rechtzeitig springen, Partner!', 'Yeehaw! Du bekommst den Sheriff-Stern. Nächster Halt: Kirschblüten in Japan.'] },
  { id: 'japan', n: 'Kirschblüte', land: 'Japan', sky: ['#9fd3f5', '#ffe9f2'], sun: '#ffffff', far: { st: 'fuji', c: '#8ea6cf', snow: '#ffffff', A: 170 }, mid: { st: 'hills', c: '#9ccf8a', A: 40 }, gr: { top: '#8fd07a', top2: '#7bbd67', dirt: '#9a7458', track: '#d9b897' },
    decor: ['sakura', 'sakura', 'pagoda', 'torii', 'sakura'], land_m: [], part: 'petal',
    obs: { low: ['lantern', '#b9b4a8'], fence: ['bamboo', '#7fb85a'], high: ['bamboo', '#6aa84a', 1], wide: ['logs', '#7fb85a'], gap: ['water', '#5fb3d6', 'koi'], mover: ['roller', '#ff6b9a', 'temari'] },
    rivals: ['Yuki', 'Haruto'], lv: ['Sakura-Spaziergang', 'Tempel-Treppen', 'Koi-Teich', 'Fuji-Panorama', 'Kirschblüten-Kaiserpreis'],
    story: ['Konnichiwa! Ich bin Yuki. Die Kirschblüten blühen nur kurz – genieß jeden Moment. Pass bei den Koi-Teichen auf!', 'Sugoi! Der Kaiserpreis gehört dir. In Kenia warten Giraffen auf dich.'] },
  { id: 'kenya', n: 'Savanne', land: 'Kenia', sky: ['#f39a4a', '#ffe3a1'], sun: '#fff0b0', far: { st: 'kili', c: '#a77b6a', snow: '#ffffff', A: 140 }, mid: { st: 'hills', c: '#c9a85a', A: 30 }, gr: { top: '#d4b45a', top2: '#c09d45', dirt: '#a4673b', track: '#d6a96d' },
    decor: ['acacia', 'grass', 'giraffe', 'acacia', 'elephant'], land_m: [], part: 'none', hot: 1,
    obs: { low: ['mound', '#b5703f'], fence: ['branch', '#7a4f2b'], high: ['mound', '#a8653a', 1], wide: ['log', '#6b4423'], gap: ['water', '#7a9a6a'], mover: ['quad', '#8a6a55', 'warthog'] },
    rivals: ['Amani', 'Jabari'], lv: ['Akazien-Allee', 'Giraffen-Gruß', 'Wasserloch', 'Löwenmut', 'Kilimandscharo-Krone'],
    story: ['Jambo! Ich bin Amani. Die Warzenschweine hier sind frech und flink. Hinten siehst du den Kilimandscharo!', 'Asante sana! Du bist mutig wie eine Löwin. Weiter in den Regenwald!'] },
  { id: 'jungle', n: 'Regenwald', land: 'Brasilien', sky: ['#5bbf9a', '#d9f7e6'], sun: '#ffffff', far: { st: 'jungle', c: '#2f7d55', A: 140 }, mid: { st: 'jungle', c: '#3f9a5f', A: 70 }, gr: { top: '#4fae5a', top2: '#3d9649', dirt: '#6b4a32', track: '#8a6a4a' },
    decor: ['jtree', 'fern', 'jtree', 'waterfall', 'fern'], land_m: [], part: 'drops',
    obs: { low: ['root', '#6b4a32'], fence: ['bamboo', '#9ccf5a'], high: ['stump', '#7a5236'], wide: ['log', '#5a3a22'], gap: ['water', '#3fa3a0'], mover: ['frog', '#4cd964'] },
    rivals: ['Luana', 'Davi'], lv: ['Papageien-Pfad', 'Lianen-Lauf', 'Wasserfall-Sprint', 'Amazonas-Abenteuer', 'Karnevals-Krone'],
    story: ['Olá! Ich bin Luana. Im Regenwald hüpfen die Frösche – manchmal genau in deinen Weg!', 'Que incrível! Jetzt bist du bereit für das große Finale in Paris.'] },
  { id: 'paris', n: 'Paris bei Nacht', land: 'Frankreich', night: 1, sky: ['#1b1440', '#5a3a7a'], sun: '#fff6d8', far: { st: 'city', c: '#3a2d5e', A: 110 }, mid: { st: 'city', c: '#4b3a72', A: 60 }, gr: { top: '#7da36a', top2: '#6a8f58', dirt: '#6b5a6a', track: '#b8a89a' },
    decor: ['lamp', 'tree', 'bench', 'lamp', 'cafe'], land_m: ['eiffel'], part: 'firefly',
    obs: { low: ['planter', '#9a6ad0'], fence: ['iron', '#2b2b3a'], high: ['column', '#d9c8a8', 'morris'], wide: ['benchO', '#6b4a2b'], gap: ['water', '#4a6ad0'], mover: ['bird', '#9aa0b5', 'pigeon'] },
    rivals: ['Chloé', 'Louis'], lv: ['Seine-Ufer', 'Montmartre-Treppen', 'Lichterglanz', 'Champs-Élysées', 'Großes Weltfinale'],
    story: ['Bonsoir! Ich bin Chloé. Paris leuchtet nachts wie ein Schmuckkasten. Bereit für das Weltfinale?', 'Du hast die Welt erobert! Aber es gibt noch mehr zu entdecken: Die Expedition beginnt!'] },
  // ---------- Expedition (kommt nach und nach) ----------
  { id: 'iceland', exp: 1, n: 'Vulkaninsel', land: 'Island', sky: ['#7fb6e0', '#e8f2f8'], sun: '#ffffff', far: { st: 'peaks', c: '#4a5a6a', snow: '#f0f4f8', A: 140 }, mid: { st: 'hills', c: '#6f9a5a', A: 50 }, gr: { top: '#6b9a4f', top2: '#58864a', dirt: '#3a3a40', track: '#5a5a62' },
    decor: ['geysir', 'lavarock', 'turfhouse', 'lavarock'], land_m: ['volcano'], part: 'wind', snow: 1,
    obs: { low: ['rock', '#4a4a52'], fence: ['fence', '#8b5a2b'], high: ['wall', '#5a5a62'], wide: ['logs', '#7d5530'], gap: ['water', '#7fd6e0'], mover: ['bird', '#2a2a30', 'puffin'] },
    rivals: ['Sigrún', 'Einar'], lv: ['Geysir-Galopp', 'Lavafeld', 'Papageitaucher-Pfad', 'Heiße Quellen', 'Vulkan-Pokal'],
    story: ['Halló! Ich bin Sigrún. Hier gibt es die Islandpferde mit dem Tölt – und Geysire, die plötzlich in die Luft spritzen!', 'Du hast den Vulkan-Pokal! Jetzt wird es grün: Irland wartet.'] },
  { id: 'ireland', exp: 1, n: 'Grüne Insel', land: 'Irland', sky: ['#9cc4e4', '#eef6f0'], sun: '#ffffff', far: { st: 'hills', c: '#6aa868', A: 110 }, mid: { st: 'hills', c: '#58a050', A: 60 }, gr: { top: '#4fae4a', top2: '#3f9a3c', dirt: '#6b5a40', track: '#9a8a62' },
    decor: ['cottage', 'stonewall', 'sheepD', 'stonewall', 'tree'], land_m: ['cliffs'], part: 'rain', rainbow: 1,
    obs: { low: ['wall', '#a8a294'], fence: ['fence', '#ffffff'], high: ['wall', '#8f897c', 1], wide: ['bale2', '#e3d07a'], gap: ['water', '#4f86a8'], mover: ['quad', '#f4f1ea', 'sheep'] },
    rivals: ['Aoife', 'Liam'], lv: ['Kleeblatt-Wiese', 'Steinmauer-Sprint', 'Klippen-Ritt', 'Regenbogen-Jagd', 'Goldtopf-Trophäe'],
    story: ['Dia duit! Ich bin Aoife. Am Ende des Regenbogens soll ein Goldtopf stehen. Vielleicht findest du ihn!', 'Das Gold gehört dir! Weiter zu den Windmühlen in Holland.'] },
  { id: 'nl', exp: 1, n: 'Tulpenland', land: 'Niederlande', sky: ['#8fc8f0', '#f2f8ff'], sun: '#fff6c2', far: { st: 'flat', c: '#9fc7a0', A: 10 }, mid: { st: 'tulips', c: '#7bbf5a', A: 26 }, gr: { top: '#6ab84f', top2: '#58a440', dirt: '#8a6a4a', track: '#c9a77a' },
    decor: ['windmill', 'tulips', 'tree', 'tulips'], land_m: ['windmillBig'], part: 'petal', petal: ['#ff6b9a', '#ffd23f', '#ff8a2a'],
    obs: { low: ['clog', '#ffd23f'], fence: ['fence', '#ffffff'], high: ['fence', '#ff8a2a', 1], wide: ['cheese', '#ffcf3f'], gap: ['water', '#5a9ad0'], mover: ['bird', '#ffffff', 'duck'] },
    rivals: ['Femke', 'Daan'], lv: ['Tulpenmeer', 'Windmühlen-Wind', 'Kanal-Sprung', 'Käsemarkt', 'Oranje-Pokal'],
    story: ['Hoi! Ich bin Femke. Die Tulpen hier sind in allen Farben – und an den Kanälen musst du gut springen!', 'Lekker geritten! Ab in die Berge – die Schweiz ruft.'] },
  { id: 'swiss', exp: 1, n: 'Alpen', land: 'Schweiz', sky: ['#5fb0ee', '#e6f4ff'], sun: '#ffffff', far: { st: 'peaks', c: '#8aa0c0', snow: '#ffffff', A: 190 }, mid: { st: 'hills', c: '#7cc860', A: 70 }, gr: { top: '#6fc252', top2: '#5aac44', dirt: '#8a6a4a', track: '#c9a77a' },
    decor: ['chalet', 'pine', 'cow', 'pine', 'alpflowers'], land_m: ['matterhorn'], part: 'butterfly',
    obs: { low: ['pot', '#c0c6cf', 'can'], fence: ['fence', '#8b5a2b'], high: ['fence', '#c0392b', 1], wide: ['logs', '#8b5a2b'], gap: ['water', '#7fc6f0'], mover: ['quad', '#ffffff', 'goat'] },
    rivals: ['Heidi', 'Luca'], lv: ['Almwiese', 'Kuhglocken-Klang', 'Gipfelblick', 'Bergbach', 'Matterhorn-Medaille'],
    story: ['Grüezi! Ich bin Heidi. Hörst du die Kuhglocken? Die Ziegen hier klettern überall – auch auf die Strecke!', 'Super! Die Matterhorn-Medaille ist deine. Jetzt geht es ans blaue Meer nach Griechenland.'] },
  { id: 'greece', exp: 1, n: 'Blaue Inseln', land: 'Griechenland', sky: ['#3aa6f0', '#d9f2ff'], sun: '#fffbd0', far: { st: 'sea', c: '#1f8fd0', A: 46 }, mid: { st: 'hills', c: '#e9dcc0', A: 40 }, gr: { top: '#e6d6a8', top2: '#d8c690', dirt: '#b8956a', track: '#e8d2a0' },
    decor: ['whitehouse', 'olive', 'whitehouse', 'cypress'], land_m: ['temple'], part: 'gull',
    obs: { low: ['pot', '#d08a4a'], fence: ['wall', '#ffffff'], high: ['column', '#f2ece0'], wide: ['block', '#efe6d2'], gap: ['water', '#1f8fd0'], mover: ['quad', '#efe6d6', 'goat'] },
    rivals: ['Eleni', 'Nikos'], lv: ['Weiße Gassen', 'Olivenpfad', 'Tempel-Treppe', 'Ägäis-Blau', 'Olymp-Lorbeer'],
    story: ['Yassou! Ich bin Eleni. Die Häuser hier sind weiß mit blauen Dächern – und überall stehen alte Säulen.', 'Der Olymp-Lorbeer gehört dir! Pack deine Jacke ein: Kanada im Herbst ist wunderschön.'] },
  { id: 'canada', exp: 1, n: 'Ahornwald', land: 'Kanada', sky: ['#78b4e8', '#f6e8d6'], sun: '#fff3c0', far: { st: 'peaks', c: '#7a8aa8', snow: '#ffffff', A: 170 }, mid: { st: 'jungle', c: '#d8742e', A: 60 }, gr: { top: '#a8b85a', top2: '#94a44a', dirt: '#7a5a3a', track: '#b89a6a' },
    decor: ['maple', 'pine', 'cabin', 'maple', 'moose'], land_m: [], part: 'leaves',
    obs: { low: ['log', '#7a5236'], fence: ['fence', '#8b5a2b'], high: ['branch', '#6b4423', 1], wide: ['logs', '#7a5236'], gap: ['water', '#3f8fc0'], mover: ['quad', '#8a8a92', 'raccoon'] },
    rivals: ['Maple', 'Noah'], lv: ['Ahorn-Allee', 'Biberbach', 'Elch-Lichtung', 'Rocky-Mountains', 'Ahornsirup-Pokal'],
    story: ['Hi! Ich bin Maple – ja, wie der Baum! Im Herbst leuchten unsere Wälder rot und orange. Die Waschbären klauen gern Kekse.', 'Sweet! Der Ahornsirup-Pokal ist deiner. Weiter in die Pampa von Argentinien!'] },
  { id: 'pampa', exp: 1, n: 'Pampa', land: 'Argentinien', sky: ['#6ab4ee', '#f2ecd6'], sun: '#fff3c0', far: { st: 'peaks', c: '#9a8aa8', snow: '#ffffff', A: 160 }, mid: { st: 'hills', c: '#b8c26a', A: 30 }, gr: { top: '#b8c060', top2: '#a4ac50', dirt: '#8a6a4a', track: '#c9a777' },
    decor: ['ombu', 'grass', 'estancia', 'grass', 'horsefar'], land_m: [], part: 'wind',
    obs: { low: ['rock', '#a89a8a'], fence: ['fence', '#8b5a2b'], high: ['fence', '#5a3a22', 1], wide: ['bale2', '#e3c57a'], gap: ['water', '#5a9ad0'], mover: ['bird', '#a89a8a', 'rhea'] },
    rivals: ['Sofía', 'Mateo'], lv: ['Gaucho-Galopp', 'Estancia-Runde', 'Anden-Blick', 'Nandu-Jagd', 'Pampa-Poncho'],
    story: ['¡Hola! Ich bin Sofía. Die Gauchos hier sind die besten Reiter Südamerikas. Und die Nandus laufen schneller, als du denkst!', '¡Increíble! Du bekommst den Pampa-Poncho. Weiter ins rote Outback!'] },
  { id: 'outback', exp: 1, n: 'Outback', land: 'Australien', sky: ['#4aa8ee', '#ffe2c0'], sun: '#fff1c9', far: { st: 'hills', c: '#c87a5a', A: 60 }, mid: { st: 'dunes', c: '#d8743e', A: 30 }, gr: { top: '#d8784a', top2: '#c4683e', dirt: '#9a4a2a', track: '#e09a6a' },
    decor: ['eucalyptus', 'rockd', 'kangaroo', 'eucalyptus'], land_m: ['uluru'], part: 'dust', hot: 1,
    obs: { low: ['rock', '#b5563c'], fence: ['fence', '#9a6a40'], high: ['mound', '#b8643a', 1], wide: ['log', '#8a6a4a'], gap: ['water', '#5a9a8a'], mover: ['roo', '#c88a5a'] },
    rivals: ['Matilda', 'Jack'], lv: ['Roter Sand', 'Eukalyptus-Hain', 'Känguru-Sprünge', 'Billabong', 'Uluru-Pokal'],
    story: ['G’day! Ich bin Matilda. Die Kängurus hier hüpfen einfach über die Strecke – manchmal genau auf dich zu!', 'Fair dinkum! Der Uluru-Pokal ist deiner. Nächstes Ziel: Indien.'] },
  { id: 'india', exp: 1, n: 'Palastgärten', land: 'Indien', sky: ['#f6a07a', '#ffe8c8'], sun: '#fff0c0', far: { st: 'hills', c: '#c8a0a8', A: 60 }, mid: { st: 'hills', c: '#9cbf6a', A: 30 }, gr: { top: '#a8c66a', top2: '#94b25a', dirt: '#a46a4a', track: '#e0b080' },
    decor: ['palm', 'elephant', 'palace', 'palm'], land_m: ['taj'], part: 'petal', petal: ['#ff9f43', '#ffd23f', '#ff6b9a'], hot: 1,
    obs: { low: ['pot', '#d4a03a', 'brass'], fence: ['iron', '#c0392b'], high: ['column', '#f0d8c8'], wide: ['block', '#e8c8b8'], gap: ['water', '#3aa6b0', 'lotus'], mover: ['bird', '#2a6ab0', 'peacock'] },
    rivals: ['Priya', 'Arjun'], lv: ['Ringelblumen-Weg', 'Pfauen-Garten', 'Lotusteich', 'Palast-Tor', 'Maharani-Krone'],
    story: ['Namaste! Ich bin Priya. In unseren Palastgärten stolzieren Pfauen – und sie gehen niemandem aus dem Weg!', 'Shabash! Die Maharani-Krone gehört dir. Weiter zu den Nebelbergen in China.'] },
  { id: 'guilin', exp: 1, n: 'Nebelberge', land: 'China', sky: ['#a8c8d8', '#eef4f2'], sun: '#ffffff', far: { st: 'karst', c: '#9ab4b0', A: 170 }, mid: { st: 'karst', c: '#6a9a80', A: 100 }, gr: { top: '#7ab86a', top2: '#68a458', dirt: '#7a6a5a', track: '#c0a888' },
    decor: ['bambooD', 'pagoda', 'lanterns', 'bambooD'], land_m: [], part: 'petal',
    obs: { low: ['lantern', '#c0392b'], fence: ['bamboo', '#8cc06a'], high: ['bamboo', '#6aa84a', 1], wide: ['logs', '#8cc06a'], gap: ['water', '#6ab0c0', 'koi'], mover: ['quad', '#ffffff', 'panda'] },
    rivals: ['Mei', 'Jun'], lv: ['Bambus-Pfad', 'Laternen-Lauf', 'Panda-Wiese', 'Li-Fluss', 'Drachenpokal'],
    story: ['Nǐ hǎo! Ich bin Mei. Die Berge hier sehen aus wie im Nebel gemalt. Und die Pandas sind viel zu süß zum Ausweichen!', 'Lìhài! Der Drachenpokal ist deiner. Jetzt wird es magisch …'] },
  { id: 'forest', exp: 1, n: 'Zauberwald', land: 'Fantasia', night: 1, sky: ['#2a1a4a', '#7a4a8a'], sun: '#fff0ff', far: { st: 'jungle', c: '#3a2a5a', A: 130 }, mid: { st: 'jungle', c: '#4a3a6a', A: 70 }, gr: { top: '#5a8a6a', top2: '#4a7a5a', dirt: '#4a3a4a', track: '#8a7a9a' },
    decor: ['mushroom', 'crystal', 'jtreeM', 'mushroom'], land_m: ['fairycastle'], part: 'firefly',
    obs: { low: ['mushroomO', '#ff6fa8'], fence: ['fence', '#7fdcc4'], high: ['crystalO', '#a78bff'], wide: ['log', '#5a4a6a'], gap: ['water', '#7a5ad0', 'glow'], mover: ['frog', '#b48cff'] },
    rivals: ['Fee Lumina', 'Elfe Nyra'], lv: ['Glühpilz-Pfad', 'Kristallhain', 'Feentanz', 'Mondsee', 'Zauberkrone'],
    story: ['Psst … ich bin die Fee Lumina. In meinem Wald leuchten die Pilze und Kristalle. Nur wer ein reines Herz hat, findet hindurch.', 'Du hast die Zauberkrone! Ein letztes Abenteuer wartet – hoch über den Wolken.'] },
  { id: 'clouds', exp: 1, n: 'Wolkenreich', land: 'Himmel', sky: ['#9ad0ff', '#ffe6f6'], sun: '#ffffff', far: { st: 'clouds', c: '#ffffff', A: 90 }, mid: { st: 'clouds', c: '#ffe8f4', A: 50 }, gr: { top: '#ffffff', top2: '#f6eaff', dirt: '#e6d8f8', track: '#fff4fb' },
    decor: ['cloudcastle', 'rainbowD', 'starlamp', 'rainbowD'], land_m: ['islands'], part: 'sparkle', rainbow: 1,
    obs: { low: ['cloudO', '#ffffff'], fence: ['rainbowO', '#ff6b9a'], high: ['starO', '#ffd23f'], wide: ['cloudO', '#ffe8f4', 1], gap: ['cloudgap', '#9ad0ff'], mover: ['roller', '#ffd23f', 'star'] },
    rivals: ['Pegasus-Prinzessin Aurelia', 'Sternenreiterin Vega'], lv: ['Wolkenwiese', 'Regenbogenbrücke', 'Sternenstaub', 'Himmelsschloss', 'Krone der Lüfte'],
    story: ['Willkommen im Wolkenreich! Ich bin Aurelia. Hier reiten nur die allerbesten Reiterinnen – auf Wolken!', 'Du bist die Königin der Lüfte! Danke, dass du die ganze Welt mit uns bereist hast.'] }
];
const LPW = 5;
const BASE_WORLDS = WORLDS.filter(w => !w.exp).length;
const NLEV = WORLDS.length * LPW; // Rennen der Weltreise. Alle Schwierigkeits-Rechnungen beziehen sich auf diese Zahl.
// Die Städtereise ist eingebaut, bleibt aber bis Version 3.0 zu: Sie startet erst mit dem neuen Ausrüstungs-System.
let CITY_SOON = false;
// Die Städtereise hängt hinten an: Welt CITY0 und Rennen CL0 sind ihre ersten.
const CITY0 = WORLDS.length, CL0 = NLEV; WORLDS.push(...CITIES);
// Danach kommt das Riesenhaus ab Welt HAUS0 und Rennen HL0
const HAUS0 = WORLDS.length, HL0 = HAUS0 * LPW; WORLDS.push(...HAUS);
const NCITY = CITIES.length * LPW, NALL = WORLDS.length * LPW, CITY_NEED = BASE_WORLDS * LPW; // ab diesem Fortschritt offen: Paris bei Nacht geschafft
WORLDS.forEach(w => w.look2 = 1); // alle Länder benutzen die gemalte Kulisse
const isCity = L => L >= CL0 && L < HL0, isHaus = L => L >= HL0 && L < NALL, cityOpen = () => !CITY_SOON && S.maxL >= CITY_NEED;
// Im Riesenhaus zählen die bestätigten Helfersterne pro Raum. Sie werden nie weniger, also geht auch nichts wieder zu.
const roomStars = wi => (S.help && S.help.rooms && S.help.rooms[WORLDS[wi].room]) || 0, hausN = wi => feat('helfen') ? HAUS_AT.filter(n => roomStars(wi) >= n).length : 0, hausOpen = wi => hausN(wi) > 0;
const lvOpen = L => isHaus(L) ? L % LPW < hausN(Math.floor(L / LPW)) && (L % LPW === 0 || feat('profi') || !!S.lv[L - 1]) : isCity(L) ? cityOpen() && L - CL0 <= S.maxC : L <= S.maxL;
const trkOf = L => isHaus(L) ? 'h' : isCity(L) ? 'c' : 'w';
const trackOf = wi => wi >= HAUS0 ? [HAUS0, WORLDS.length - 1] : wi >= CITY0 ? [CITY0, HAUS0 - 1] : [0, CITY0 - 1]; // erste und letzte Welt derselben Karte
const hausRank = k => 12 + k % LPW * 9; // Riesenhaus: Jeder Raum fängt leicht an, egal wie weit die Weltreise ist (12 bis 48)
const cityRank = k => 62 + k * .6; // so schwer wie dieses Rennen der Weltreise (62 bis 115)

// ---------- Monats-Events ----------
const EVENTS = [
  { id: 'winter', m: 1, n: 'Winterzauber', base: 'norway', mod: { night: 0, sky: ['#9ac8f0', '#eef6ff'], aurora: 0 }, decorAdd: ['snowmanD'], motif: 'snowflake', col: '#7fb6e0', lv: ['Pulverschnee', 'Schlittenhügel', 'Eispalast'] },
  { id: 'herz', m: 2, n: 'Herzklopfen', base: 'farm', mod: { sky: ['#ff9ec7', '#ffe6f0'], part: 'hearts' }, decorAdd: ['balloon'], motif: 'heart', col: '#ff6fa8', lv: ['Herzchen-Wiese', 'Freundschaftspfad', 'Liebesbrief-Lauf'], note: 'Doppelte Freundschaftspunkte für Geschenke!' },
  { id: 'fruehling', m: 3, n: 'Frühlingserwachen', base: 'japan', mod: { sky: ['#a8dcff', '#f6fff0'] }, decorAdd: ['tulips'], motif: 'blossom', col: '#7fdc8c', lv: ['Knospen-Runde', 'Vogelgezwitscher', 'Blütenregen'] },
  { id: 'ostern', m: 4, n: 'Osterhasen-Ritt', base: 'farm', mod: { sky: ['#bfe6ff', '#fff6d8'] }, decorAdd: ['eggD'], obsMod: { low: ['egg', '#c9a7f0'], mover: ['bunny', '#ffffff'] }, motif: 'egg', col: '#c9a7f0', lv: ['Eiersuche', 'Hasensprünge', 'Ostergarten'] },
  { id: 'bluete', m: 5, n: 'Blütenfest', base: 'tusc', mod: { sky: ['#9fd8f0', '#fff0f6'], part: 'petal' }, decorAdd: ['sunflower'], motif: 'flower', col: '#ff9ec7', lv: ['Mohnfeld', 'Rosenbogen', 'Blumenkorso'] },
  { id: 'mittsommer', m: 6, n: 'Mittsommernacht', base: 'scot', mod: { night: 1, sky: ['#2a2a6a', '#e89a7a'], part: 'firefly' }, decorAdd: ['bonfire'], motif: 'sun', col: '#ffb34d', lv: ['Sonnwendfeuer', 'Glühwürmchen-Tanz', 'Hellste Nacht'] },
  { id: 'meer', m: 7, n: 'Sommer am Meer', base: 'beach', mod: {}, decorAdd: ['umbrella'], motif: 'shell', col: '#2bb5c9', lv: ['Strandkorb-Sprint', 'Wellenritt', 'Eiscreme-Pokal'] },
  { id: 'sterne', m: 8, n: 'Sternschnuppen', base: 'steppe', mod: { night: 1, sky: ['#0d1440', '#3a3a7a'], part: 'shooting' }, decorAdd: [], motif: 'shooting', col: '#3a3a7a', lv: ['Wunschnacht', 'Milchstraße', 'Sternenregen'] },
  { id: 'ernte', m: 9, n: 'Erntefest', base: 'farm', mod: { sky: ['#f0b070', '#fff0d0'], part: 'leaves' }, decorAdd: ['pumpkinD', 'sunflower'], obsMod: { low: ['pumpkin', '#ff8a2a'] }, motif: 'apple', col: '#e8902a', lv: ['Apfelgarten', 'Kürbisfeld', 'Erntedank-Pokal'] },
  { id: 'grusel', m: 10, n: 'Gruselritt', base: 'forest', mod: { sky: ['#1a1030', '#6a3a5a'] }, decorAdd: ['pumpkinD'], obsMod: { low: ['pumpkin', '#ff8a2a'], mover: ['roller', '#ff8a2a', 'pumpkin'] }, motif: 'pumpkin', col: '#ff8a2a', lv: ['Kürbislaternen', 'Fledermaus-Flug', 'Geisterstunde'] },
  { id: 'laterne', m: 11, n: 'Laternenzauber', base: 'farm', mod: { night: 1, sky: ['#14183a', '#3a3a6a'], part: 'firefly' }, decorAdd: ['lanterns'], motif: 'lantern', col: '#7b61ff', lv: ['Laternenumzug', 'Sankt-Martins-Ritt', 'Lichtermeer'] },
  { id: 'advent', m: 12, n: 'Adventszauber', base: 'norway', mod: { aurora: 1 }, decorAdd: ['xmastree'], obsMod: { low: ['giftbox', '#e63946'] }, motif: 'tree', col: '#c0392b', lv: ['Plätzchen-Pfad', 'Glöckchen-Galopp', 'Heiliger Abend'] }
];
SETS.forEach(s => { if (s.ev) s.n = EVENTS.find(e => e.id === s.ev).n + '-Set'; });
function eventNow(d) { d = d || new Date(); return EVENTS[d.getMonth()]; }
function eventWorld(ev) {
  const b = WORLDS.find(w => w.id === ev.base);
  const w = Object.assign({}, b, ev.mod, { id: 'ev_' + ev.id, n: ev.n, land: 'Event', exp: 0, ev: ev.id });
  w.decor = b.decor.concat(ev.decorAdd, ev.decorAdd);
  w.obs = Object.assign({}, b.obs, ev.obsMod || {});
  if (ev.id === 'winter' || ev.id === 'advent') w.part = 'snow';
  return w;
}

// Level-Werte
function levelInfo(L) {
  if (L >= 1000) { // Event-Rennen
    const ei = Math.floor((L - 1000) / 10), k = (L - 1000) % 10, ev = EVENTS[ei], w = eventWorld(ev); w.evk = k;
    const base = Math.max(3, Math.min((S ? S.maxL : 0), NLEV - 1)) + k * 2, li = levelInfo(Math.min(base, NLEV - 1));
    return Object.assign({}, li, { L, w, wi: -1, li: k, name: ev.lv[k], ev, cv: li.cv * 1.15, len: Math.round(li.len * .8) });
  }
  const wi = Math.floor(L / LPW), li = L % LPW, w = WORLDS[wi], q = isHaus(L) ? hausRank(L - HL0) : isCity(L) ? cityRank(L - CL0) : L; // q: Schwierigkeit in Weltreise-Rennen
  const lq = L >= BASE_WORLDS * LPW && q > 60 ? 60 + (q - 60) * .25 : q; // ab der Vulkaninsel kaum noch länger: Dort braucht man viele Versuche
  return {
    L, wi, li, w, q, name: w.lv[li],
    len: Math.round(480 + lq * 13) * 20,
    cv: 1 + (L >= CL0 ? q / LPW : wi) * .02, // Münzwert: wächst nur leicht, spätere Rennen sind ohnehin länger
    finish: Math.round(40 + q * 3),
    r1: 172 + q * 1.2, r2: 158 + q * 1.05,
    D: q / (NLEV - 1)
  };
}
// Wann wird ein Expeditions-Land freigeschaltet?
function worldReleaseDay(wi) {
  const w = WORLDS[wi]; if (!w.exp || !CFG.dropDays || !CFG.seasonStart) return null;
  const k = wi - BASE_WORLDS + 1, d = new Date(CFG.seasonStart + 'T12:00:00'); d.setDate(d.getDate() + k * CFG.dropDays);
  return dayKey(d);
}
function worldReleased(wi) { const r = worldReleaseDay(wi); return !r || r <= dayKey(); }
