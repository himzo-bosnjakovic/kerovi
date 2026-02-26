// ============================================
// KEROVI - Sve uloge (Town of Salem)
// Bosanski jezik
// ============================================

const FACTIONS = {
  TOWN: { id: 'town', name: 'Grad', color: '#4a90d9', icon: '🏘️' },
  MAFIA: { id: 'mafia', name: 'Mafija', color: '#d94a4a', icon: '🔪' },
  NEUTRAL: { id: 'neutral', name: 'Neutralni', color: '#9e9e9e', icon: '⚖️' },
  COVEN: { id: 'coven', name: 'Koven', color: '#9b59b6', icon: '🔮' }
};

const CATEGORIES = {
  PROTECTIVE: 'Zaštitnik',
  INVESTIGATIVE: 'Istražitelj',
  KILLING: 'Ubica',
  SUPPORT: 'Podrška',
  DECEPTION: 'Obmana',
  BENIGN: 'Dobroćudan',
  EVIL: 'Zao',
  CHAOS: 'Haos'
};

// nightAction types:
// 'kill' - kills a target
// 'heal' - protects/heals a target
// 'investigate' - gets info about target
// 'roleblock' - prevents target from acting
// 'control' - controls target's action
// 'transport' - swaps two targets
// 'self' - self-targeted ability
// 'passive' - no active choice needed
// 'convert' - converts target
// 'douse' - marks target for later kill
// 'hex' - marks target for later kill
// 'poison' - delayed kill
// 'trap' - sets a trap
// 'pirate' - plunder attempt
// 'infect' - spreads plague
// null - no night action

const ROLES = [
  // ==================== GRAD (TOWN) ====================
  {
    id: 'bodyguard',
    name: 'Bodyguard',
    faction: 'town',
    category: CATEGORIES.PROTECTIVE,
    ability: 'Zaštiti jednu osobu od smrti svake noći. Ako je tvoja meta napadnuta, ubijaš napadača ali i ti možeš poginuti.',
    nightAction: 'heal',
    priority: 3,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'doctor',
    name: 'Doctor',
    faction: 'town',
    category: CATEGORIES.PROTECTIVE,
    ability: 'Izliječi jednu osobu svake noći, spriječavajući njenu smrt. Možeš izliječiti sebe jednom.',
    nightAction: 'heal',
    priority: 3,
    targetCount: 1,
    canTargetSelf: true,
    selfHealLimit: 1
  },
  {
    id: 'crusader',
    name: 'Crusader',
    faction: 'town',
    category: CATEGORIES.PROTECTIVE,
    ability: 'Zaštiti jednu osobu tokom noći. Ako neko posjeti tvoju metu, možeš ga napasti.',
    nightAction: 'heal',
    priority: 3,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'trapper',
    name: 'Trapper',
    faction: 'town',
    category: CATEGORIES.PROTECTIVE,
    ability: 'Postavi zamku kod kuće drugog igrača. Zamka će zaštititi igrača i otkriti napadača.',
    nightAction: 'trap',
    priority: 2,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'escort',
    name: 'Escort',
    faction: 'town',
    category: CATEGORIES.SUPPORT,
    ability: 'Ometaj nekoga svake noći, spriječavajući ga da koristi svoju sposobnost.',
    nightAction: 'roleblock',
    priority: 1,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'investigator',
    name: 'Investigator',
    faction: 'town',
    category: CATEGORIES.INVESTIGATIVE,
    ability: 'Istraži jednu osobu svake noći za trag o njenoj ulozi.',
    nightAction: 'investigate',
    priority: 4,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'jailor',
    name: 'Jailor',
    faction: 'town',
    category: CATEGORIES.KILLING,
    ability: 'Izaberi jednu osobu tokom dana da je zatvoriš za noć. Možeš je pogubiti u zatvoru.',
    nightAction: 'kill',
    priority: 1,
    targetCount: 1,
    canTargetSelf: false,
    dayAction: true
  },
  {
    id: 'lookout',
    name: 'Lookout',
    faction: 'town',
    category: CATEGORIES.INVESTIGATIVE,
    ability: 'Posmatraj jednu osobu noću da vidiš ko je posjećuje.',
    nightAction: 'investigate',
    priority: 4,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'mayor',
    name: 'Mayor',
    faction: 'town',
    category: CATEGORIES.SUPPORT,
    ability: 'Otkrij se kao Gradonačelnik grada. Tvoj glas vrijedi 3 puta više prilikom glasanja.',
    nightAction: null,
    priority: 0,
    targetCount: 0,
    canTargetSelf: false,
    dayAction: true
  },
  {
    id: 'medium',
    name: 'Medium',
    faction: 'town',
    category: CATEGORIES.SUPPORT,
    ability: 'Razgovaraj s mrtvima. Nakon smrti, možeš jednom razgovarati sa živom osobom.',
    nightAction: null,
    priority: 0,
    targetCount: 0,
    canTargetSelf: false
  },
  {
    id: 'retributionist',
    name: 'Retributionist',
    faction: 'town',
    category: CATEGORIES.SUPPORT,
    ability: 'Podigni mrtvog člana Grada i koristi njegovu sposobnost na igraču.',
    nightAction: 'control',
    priority: 2,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'sheriff',
    name: 'Sheriff',
    faction: 'town',
    category: CATEGORIES.INVESTIGATIVE,
    ability: 'Provjeri jednu osobu svake noći za sumnjive aktivnosti.',
    nightAction: 'investigate',
    priority: 4,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'spy',
    name: 'Spy',
    faction: 'town',
    category: CATEGORIES.INVESTIGATIVE,
    ability: 'Postavi prisluškivač u kuću igrača da vidiš šta mu se dešava te noći.',
    nightAction: 'investigate',
    priority: 4,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'tracker',
    name: 'Tracker',
    faction: 'town',
    category: CATEGORIES.INVESTIGATIVE,
    ability: 'Prati jednu osobu noću da vidiš koga posjećuje.',
    nightAction: 'investigate',
    priority: 4,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'psychic',
    name: 'Psychic',
    faction: 'town',
    category: CATEGORIES.INVESTIGATIVE,
    ability: 'Primi viziju svake noći. Neparnih noći dobijaš 3 imena od kojih je bar jedno zlo. Parnih noći 2 imena od kojih je bar jedno dobro.',
    nightAction: 'passive',
    priority: 4,
    targetCount: 0,
    canTargetSelf: false
  },
  {
    id: 'transporter',
    name: 'Transporter',
    faction: 'town',
    category: CATEGORIES.SUPPORT,
    ability: 'Izaberi dvije osobe da ih zamijeniš noću. Sve akcije usmjerene na jednu idu na drugu i obrnuto.',
    nightAction: 'transport',
    priority: 1,
    targetCount: 2,
    canTargetSelf: true
  },
  {
    id: 'vampire_hunter',
    name: 'Vampire Hunter',
    faction: 'town',
    category: CATEGORIES.KILLING,
    ability: 'Provjeri da li je neko vampir svake noći. Ako te vampir posjeti, ubijaš ga.',
    nightAction: 'investigate',
    priority: 4,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'veteran',
    name: 'Veteran',
    faction: 'town',
    category: CATEGORIES.KILLING,
    ability: 'Odluči da li ćeš biti na oprezu. Na oprezu ubijaš sve koji te posjete. Imaš 3 opreznosti.',
    nightAction: 'self',
    priority: 5,
    targetCount: 0,
    canTargetSelf: true,
    charges: 3
  },
  {
    id: 'vigilante',
    name: 'Vigilante',
    faction: 'town',
    category: CATEGORIES.KILLING,
    ability: 'Uzmi pravdu u svoje ruke i upucaj nekoga noću. Imaš 3 metka. Ako ubiješ člana Grada, ubijaš se od krivice sljedeću noć.',
    nightAction: 'kill',
    priority: 5,
    targetCount: 1,
    canTargetSelf: false,
    charges: 3
  },

  // ==================== MAFIJA (MAFIA) ====================
  {
    id: 'godfather',
    name: 'Godfather',
    faction: 'mafia',
    category: CATEGORIES.KILLING,
    ability: 'Ubij nekoga svake noći. Pojavljuješ se kao nevin kod Šerifa. Ako je Mafiozo živ, on izvršava tvoje naredbe.',
    nightAction: 'kill',
    priority: 5,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'mafioso',
    name: 'Mafioso',
    faction: 'mafia',
    category: CATEGORIES.KILLING,
    ability: 'Izvrši naredbe Kuma. Ako Kum umre, postaneš novi Kum.',
    nightAction: 'kill',
    priority: 5,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'blackmailer',
    name: 'Blackmailer',
    faction: 'mafia',
    category: CATEGORIES.SUPPORT,
    ability: 'Izaberi jednu osobu svake noći da je ucijeniš. Ucijenjeni igrač ne može govoriti tokom diskusije.',
    nightAction: 'control',
    priority: 2,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'consigliere',
    name: 'Consigliere',
    faction: 'mafia',
    category: CATEGORIES.SUPPORT,
    ability: 'Provjeri jednu osobu za njenu tačnu ulogu svake noći.',
    nightAction: 'investigate',
    priority: 4,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'consort',
    name: 'Consort',
    faction: 'mafia',
    category: CATEGORIES.SUPPORT,
    ability: 'Ometaj nekoga svake noći, spriječavajući ga da koristi svoju sposobnost.',
    nightAction: 'roleblock',
    priority: 1,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'disguiser',
    name: 'Disguiser',
    faction: 'mafia',
    category: CATEGORIES.DECEPTION,
    ability: 'Izaberi metu u koju ćeš se prerušiti. Istraživači će te vidjeti kao tu osobu.',
    nightAction: 'control',
    priority: 2,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'forger',
    name: 'Forger',
    faction: 'mafia',
    category: CATEGORIES.DECEPTION,
    ability: 'Prepiši nečiju oporuku noću. Imaš 3 falsifikata.',
    nightAction: 'control',
    priority: 6,
    targetCount: 1,
    canTargetSelf: false,
    charges: 3
  },
  {
    id: 'framer',
    name: 'Framer',
    faction: 'mafia',
    category: CATEGORIES.DECEPTION,
    ability: 'Izaberi nekoga da ga namjestiš noću. Namještena osoba izgleda sumnjivo kod Šerifa.',
    nightAction: 'control',
    priority: 2,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'janitor',
    name: 'Janitor',
    faction: 'mafia',
    category: CATEGORIES.DECEPTION,
    ability: 'Izaberi osobu da je očistiš noću. Ako umre, njena uloga ostaje skrivena. Imaš 3 čišćenja.',
    nightAction: 'control',
    priority: 6,
    targetCount: 1,
    canTargetSelf: false,
    charges: 3
  },
  {
    id: 'hypnotist',
    name: 'Hypnotist',
    faction: 'mafia',
    category: CATEGORIES.DECEPTION,
    ability: 'Ušunjaj se u nečiju kuću i postavi lažno sjećanje. Meta prima lažnu poruku ujutro.',
    nightAction: 'control',
    priority: 2,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'ambusher',
    name: 'Ambusher',
    faction: 'mafia',
    category: CATEGORIES.SUPPORT,
    ability: 'Postavi zasjedu ispred kuće mete. Napadaš jednog posjetitelja i svi posjetioci vide tvoje ime.',
    nightAction: 'kill',
    priority: 5,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'bootlegger',
    name: 'Bootlegger',
    faction: 'mafia',
    category: CATEGORIES.DECEPTION,
    ability: 'Izaberi metu u koju ćeš se prerušiti. Možeš imitirati ulogu mete.',
    nightAction: 'control',
    priority: 2,
    targetCount: 1,
    canTargetSelf: false
  },

  // ==================== NEUTRALNI (NEUTRAL) ====================
  {
    id: 'amnesiac',
    name: 'Amnesiac',
    faction: 'neutral',
    category: CATEGORIES.BENIGN,
    ability: 'Izaberi ulogu s groblja da se sjetiš ko si bio. Postaneš ta uloga.',
    nightAction: 'self',
    priority: 0,
    targetCount: 0,
    canTargetSelf: false
  },
  {
    id: 'arsonist',
    name: 'Arsonist',
    faction: 'neutral',
    category: CATEGORIES.KILLING,
    ability: 'Polij nekoga benzinom ili zapali sve polivene mete. Pobjeđuješ ako svi drugi umru.',
    nightAction: 'douse',
    priority: 5,
    targetCount: 1,
    canTargetSelf: true,
    winCondition: 'Preživjeti dok svi drugi ne umru.'
  },
  {
    id: 'executioner',
    name: 'Executioner',
    faction: 'neutral',
    category: CATEGORIES.EVIL,
    ability: 'Navedi Grad da linčuje tvoju metu. Pojavljuješ se kao nevin kod Šerifa.',
    nightAction: null,
    priority: 0,
    targetCount: 0,
    canTargetSelf: false,
    winCondition: 'Tvoja meta mora biti linčovana.'
  },
  {
    id: 'guardian_angel',
    name: 'Guardian Angel',
    faction: 'neutral',
    category: CATEGORIES.BENIGN,
    ability: 'Zaštiti svoju metu od smrti. Pobjeđuješ ako tvoja meta preživi do kraja igre.',
    nightAction: 'heal',
    priority: 3,
    targetCount: 1,
    canTargetSelf: false,
    winCondition: 'Tvoja meta mora preživjeti.'
  },
  {
    id: 'jester',
    name: 'Jester',
    faction: 'neutral',
    category: CATEGORIES.EVIL,
    ability: 'Navedi Grad da glasaju protiv tebe i linčuju te. Ako te linčuju, pobjeđuješ i možeš ubiti jednog glasača.',
    nightAction: null,
    priority: 0,
    targetCount: 0,
    canTargetSelf: false,
    winCondition: 'Moraš biti linčovan.'
  },
  {
    id: 'juggernaut',
    name: 'Juggernaut',
    faction: 'neutral',
    category: CATEGORIES.KILLING,
    ability: 'Napadni igrača za vrijeme punog mjeseca. Svakim ubojstvom postaneš jači.',
    nightAction: 'kill',
    priority: 5,
    targetCount: 1,
    canTargetSelf: false,
    winCondition: 'Preživjeti dok svi drugi ne umru.'
  },
  {
    id: 'pirate',
    name: 'Pirate',
    faction: 'neutral',
    category: CATEGORIES.CHAOS,
    ability: 'Izaberi igrača da ga opljačkaš svake noći. Pobjeđuješ duel da bi ga ubio.',
    nightAction: 'pirate',
    priority: 5,
    targetCount: 1,
    canTargetSelf: false,
    winCondition: 'Uspješno opljačkaj 2 igrača.'
  },
  {
    id: 'plaguebearer',
    name: 'Plaguebearer',
    faction: 'neutral',
    category: CATEGORIES.CHAOS,
    ability: 'Zarazi igrača kugom svake noći. Kad sve žive zaraziš, postaneš Pestilencija.',
    nightAction: 'infect',
    priority: 2,
    targetCount: 1,
    canTargetSelf: false,
    winCondition: 'Zaraziti sve žive igrače.'
  },
  {
    id: 'serial_killer',
    name: 'Serial Killer',
    faction: 'neutral',
    category: CATEGORIES.KILLING,
    ability: 'Ubij nekoga svake noći. Ako te neko pokuša blokirati, ubijaš i njega.',
    nightAction: 'kill',
    priority: 5,
    targetCount: 1,
    canTargetSelf: false,
    winCondition: 'Preživjeti dok svi drugi ne umru.'
  },
  {
    id: 'survivor',
    name: 'Survivor',
    faction: 'neutral',
    category: CATEGORIES.BENIGN,
    ability: 'Stavi neprobojni prsluk noću da preživiš napade. Imaš 4 prsluka.',
    nightAction: 'self',
    priority: 3,
    targetCount: 0,
    canTargetSelf: true,
    charges: 4,
    winCondition: 'Preživjeti do kraja igre.'
  },
  {
    id: 'vampire',
    name: 'Vampire',
    faction: 'neutral',
    category: CATEGORIES.CHAOS,
    ability: 'Pretvori druge u Vampire noću. Najstariji vampir bira metu.',
    nightAction: 'convert',
    priority: 5,
    targetCount: 1,
    canTargetSelf: false,
    winCondition: 'Pretvoriti dovoljno igrača u Vampire.'
  },
  {
    id: 'werewolf',
    name: 'Werewolf',
    faction: 'neutral',
    category: CATEGORIES.EVIL,
    ability: 'Transformiši se u Vukodlaka za vrijeme punog mjeseca. Napada metu i sve njene posjetitelje.',
    nightAction: 'kill',
    priority: 5,
    targetCount: 1,
    canTargetSelf: true,
    winCondition: 'Preživjeti dok svi drugi ne umru.'
  },
  {
    id: 'witch',
    name: 'Witch',
    faction: 'neutral',
    category: CATEGORIES.EVIL,
    ability: 'Kontroliši nekoga svake noći. Biraš ko koristi svoju sposobnost i na koga.',
    nightAction: 'control',
    priority: 1,
    targetCount: 2,
    canTargetSelf: false,
    winCondition: 'Preživjeti do kraja igre dok Grad izgubi.'
  },

  // ==================== KOVEN (COVEN) ====================
  {
    id: 'coven_leader',
    name: 'Coven Leader',
    faction: 'coven',
    category: CATEGORIES.KILLING,
    ability: 'Kontroliši nekoga svake noći. Sa Knjigom Mraka, tvoja kontrola postaje smrtonosna.',
    nightAction: 'control',
    priority: 1,
    targetCount: 2,
    canTargetSelf: false
  },
  {
    id: 'potion_master',
    name: 'Potion Master',
    faction: 'coven',
    category: CATEGORIES.KILLING,
    ability: 'Koristi napitak na igraču svake noći. Imaš napitak za liječenje, otkrivanje i ubijanje.',
    nightAction: 'kill',
    priority: 4,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'hex_master',
    name: 'Hex Master',
    faction: 'coven',
    category: CATEGORIES.KILLING,
    ability: 'Baci urok na igrača svake noći. Kad su svi živi uročeni, svi umiru.',
    nightAction: 'hex',
    priority: 2,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'necromancer',
    name: 'Necromancer',
    faction: 'coven',
    category: CATEGORIES.SUPPORT,
    ability: 'Oživljaj mrtve igrače i koristi njihove sposobnosti.',
    nightAction: 'control',
    priority: 2,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'poisoner',
    name: 'Poisoner',
    faction: 'coven',
    category: CATEGORIES.KILLING,
    ability: 'Otruj igrača svake noći. Otrov ubija sljedeću noć ako nije izliječen.',
    nightAction: 'poison',
    priority: 2,
    targetCount: 1,
    canTargetSelf: false
  },
  {
    id: 'medusa',
    name: 'Medusa',
    faction: 'coven',
    category: CATEGORIES.KILLING,
    ability: 'Pretvori sve posjetitelje u kamen pogledom. Kameni igrači umiru.',
    nightAction: 'self',
    priority: 5,
    targetCount: 0,
    canTargetSelf: true
  }
];

// Role presets for quick game setup
const ROLE_PRESETS = {
  classic: {
    name: 'Klasična Igra',
    description: 'Osnovna igra sa Gradom i Mafijom (8-10 igrača)',
    roles: ['sheriff', 'doctor', 'investigator', 'escort', 'lookout', 'medium', 'veteran', 'godfather', 'mafioso', 'framer']
  },
  mafia_vs_town: {
    name: 'Mafija vs Grad',
    description: 'Velika borba Grada protiv Mafije (12-15 igrača)',
    roles: ['sheriff', 'doctor', 'investigator', 'escort', 'lookout', 'bodyguard', 'jailor', 'vigilante', 'spy', 'transporter', 'godfather', 'mafioso', 'consigliere', 'consort', 'janitor']
  },
  coven: {
    name: 'Koven Mod',
    description: 'Igra sa Kovenom (10-15 igrača)',
    roles: ['sheriff', 'doctor', 'psychic', 'tracker', 'crusader', 'trapper', 'jailor', 'vigilante', 'coven_leader', 'potion_master', 'hex_master', 'necromancer', 'poisoner', 'medusa', 'serial_killer']
  },
  chaos: {
    name: 'Totalni Haos',
    description: 'Sve frakcije, totalni haos! (10-15 igrača)',
    roles: ['sheriff', 'doctor', 'jailor', 'lookout', 'vigilante', 'godfather', 'mafioso', 'janitor', 'serial_killer', 'arsonist', 'werewolf', 'witch', 'jester', 'survivor', 'vampire']
  },
  quick: {
    name: 'Brza Igra',
    description: 'Kratka igra za malo igrača (5-7 igrača)',
    roles: ['sheriff', 'doctor', 'vigilante', 'godfather', 'mafioso', 'jester', 'serial_killer']
  }
};

// Investigation results for Investigator role
const INVESTIGATION_GROUPS = [
  { roles: ['bodyguard', 'godfather', 'arsonist', 'crusader'], result: 'Tvoja meta može biti Bodyguard, Godfather, Arsonist ili Crusader.' },
  { roles: ['doctor', 'disguiser', 'serial_killer', 'potion_master'], result: 'Tvoja meta može biti Doctor, Disguiser, Serial Killer ili Potion Master.' },
  { roles: ['investigator', 'consigliere', 'mayor', 'tracker'], result: 'Tvoja meta može biti Investigator, Consigliere, Mayor ili Tracker.' },
  { roles: ['sheriff', 'executioner', 'werewolf', 'poisoner'], result: 'Tvoja meta može biti Sheriff, Executioner, Werewolf ili Poisoner.' },
  { roles: ['escort', 'consort', 'transporter'], result: 'Tvoja meta može biti Escort, Consort ili Transporter.' },
  { roles: ['lookout', 'forger', 'ambusher', 'juggernaut'], result: 'Tvoja meta može biti Lookout, Forger, Ambusher ili Juggernaut.' },
  { roles: ['spy', 'blackmailer', 'jailor', 'guardian_angel'], result: 'Tvoja meta može biti Spy, Blackmailer, Jailor ili Guardian Angel.' },
  { roles: ['medium', 'janitor', 'retributionist', 'necromancer'], result: 'Tvoja meta može biti Medium, Janitor, Retributionist ili Necromancer.' },
  { roles: ['veteran', 'mafioso', 'pirate', 'ambusher'], result: 'Tvoja meta može biti Veteran, Mafioso, Pirate ili Ambusher.' },
  { roles: ['vigilante', 'vampire', 'witch', 'coven_leader'], result: 'Tvoja meta može biti Vigilante, Vampire, Witch ili Coven Leader.' },
  { roles: ['psychic', 'hypnotist', 'hex_master', 'plaguebearer'], result: 'Tvoja meta može biti Psychic, Hypnotist, Hex Master ili Plaguebearer.' },
  { roles: ['trapper', 'framer', 'vampire_hunter', 'medusa'], result: 'Tvoja meta može biti Trapper, Framer, Vampire Hunter ili Medusa.' },
  { roles: ['survivor', 'amnesiac', 'bootlegger', 'jester'], result: 'Tvoja meta može biti Survivor, Amnesiac, Bootlegger ili Jester.' }
];

function getRoleById(id) {
  return ROLES.find(r => r.id === id);
}

function getRolesByFaction(faction) {
  return ROLES.filter(r => r.faction === faction);
}

function getInvestigationResult(roleId) {
  const group = INVESTIGATION_GROUPS.find(g => g.roles.includes(roleId));
  return group ? group.result : 'Nema rezultata istrage.';
}
