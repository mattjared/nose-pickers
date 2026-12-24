export const PRO_SPORTS = ["NFL", "NBA", "MLB", "NHL", "WNBA", "Premier League"] as const

export type ProSport = (typeof PRO_SPORTS)[number]

export type Team = {
  sport: ProSport
  city: string
  name: string
  abbr: string
  label: string
  logoUrl: string | null
}

/** [city, nickname, ESPN abbreviation, extra names people actually type] */
const ROSTER: Record<ProSport, [string, string, string, string[]?][]> = {
  NFL: [
    ["Arizona", "Cardinals", "ari", ["cards"]],
    ["Atlanta", "Falcons", "atl"],
    ["Baltimore", "Ravens", "bal"],
    ["Buffalo", "Bills", "buf"],
    ["Carolina", "Panthers", "car"],
    ["Chicago", "Bears", "chi"],
    ["Cincinnati", "Bengals", "cin"],
    ["Cleveland", "Browns", "cle"],
    ["Dallas", "Cowboys", "dal"],
    ["Denver", "Broncos", "den"],
    ["Detroit", "Lions", "det"],
    ["Green Bay", "Packers", "gb"],
    ["Houston", "Texans", "hou"],
    ["Indianapolis", "Colts", "ind"],
    ["Jacksonville", "Jaguars", "jax"],
    ["Kansas City", "Chiefs", "kc"],
    ["Las Vegas", "Raiders", "lv"],
    ["Los Angeles", "Chargers", "lac"],
    ["Los Angeles", "Rams", "lar"],
    ["Miami", "Dolphins", "mia"],
    ["Minnesota", "Vikings", "min"],
    ["New England", "Patriots", "ne", ["pats"]],
    ["New Orleans", "Saints", "no"],
    ["New York", "Giants", "nyg"],
    ["New York", "Jets", "nyj"],
    ["Philadelphia", "Eagles", "phi"],
    ["Pittsburgh", "Steelers", "pit"],
    ["San Francisco", "49ers", "sf", ["niners"]],
    ["Seattle", "Seahawks", "sea"],
    ["Tampa Bay", "Buccaneers", "tb", ["bucs"]],
    ["Tennessee", "Titans", "ten"],
    ["Washington", "Commanders", "wsh"],
  ],
  NBA: [
    ["Atlanta", "Hawks", "atl"],
    ["Boston", "Celtics", "bos"],
    ["Brooklyn", "Nets", "bkn"],
    ["Charlotte", "Hornets", "cha"],
    ["Chicago", "Bulls", "chi"],
    ["Cleveland", "Cavaliers", "cle", ["cavs"]],
    ["Dallas", "Mavericks", "dal", ["mavs"]],
    ["Denver", "Nuggets", "den"],
    ["Detroit", "Pistons", "det"],
    ["Golden State", "Warriors", "gs", ["dubs"]],
    ["Houston", "Rockets", "hou"],
    ["Indiana", "Pacers", "ind"],
    ["Los Angeles", "Clippers", "lac"],
    ["Los Angeles", "Lakers", "lal"],
    ["Memphis", "Grizzlies", "mem"],
    ["Miami", "Heat", "mia"],
    ["Milwaukee", "Bucks", "mil"],
    ["Minnesota", "Timberwolves", "min", ["wolves"]],
    ["New Orleans", "Pelicans", "no"],
    ["New York", "Knicks", "ny"],
    ["Oklahoma City", "Thunder", "okc"],
    ["Orlando", "Magic", "orl"],
    ["Philadelphia", "76ers", "phi", ["sixers"]],
    ["Phoenix", "Suns", "phx"],
    ["Portland", "Trail Blazers", "por", ["blazers"]],
    ["Sacramento", "Kings", "sac"],
    ["San Antonio", "Spurs", "sa"],
    ["Toronto", "Raptors", "tor"],
    ["Utah", "Jazz", "utah"],
    ["Washington", "Wizards", "wsh"],
  ],
  MLB: [
    ["Arizona", "Diamondbacks", "ari", ["dbacks"]],
    ["Atlanta", "Braves", "atl"],
    ["Baltimore", "Orioles", "bal"],
    ["Boston", "Red Sox", "bos"],
    ["Chicago", "Cubs", "chc"],
    ["Chicago", "White Sox", "chw"],
    ["Cincinnati", "Reds", "cin"],
    ["Cleveland", "Guardians", "cle"],
    ["Colorado", "Rockies", "col"],
    ["Detroit", "Tigers", "det"],
    ["Houston", "Astros", "hou"],
    ["Kansas City", "Royals", "kc"],
    ["Los Angeles", "Angels", "laa"],
    ["Los Angeles", "Dodgers", "lad"],
    ["Miami", "Marlins", "mia"],
    ["Milwaukee", "Brewers", "mil"],
    ["Minnesota", "Twins", "min"],
    ["New York", "Mets", "nym"],
    ["New York", "Yankees", "nyy"],
    ["", "Athletics", "ath", ["a's", "as", "oakland athletics", "oakland a's"]],
    ["Philadelphia", "Phillies", "phi"],
    ["Pittsburgh", "Pirates", "pit"],
    ["San Diego", "Padres", "sd"],
    ["San Francisco", "Giants", "sf"],
    ["Seattle", "Mariners", "sea"],
    ["St. Louis", "Cardinals", "stl", ["cards"]],
    ["Tampa Bay", "Rays", "tb"],
    ["Texas", "Rangers", "tex"],
    ["Toronto", "Blue Jays", "tor"],
    ["Washington", "Nationals", "wsh", ["nats"]],
  ],
  NHL: [
    ["Anaheim", "Ducks", "ana"],
    ["Boston", "Bruins", "bos"],
    ["Buffalo", "Sabres", "buf"],
    ["Calgary", "Flames", "cgy"],
    ["Carolina", "Hurricanes", "car", ["canes"]],
    ["Chicago", "Blackhawks", "chi"],
    ["Colorado", "Avalanche", "col", ["avs"]],
    ["Columbus", "Blue Jackets", "cbj"],
    ["Dallas", "Stars", "dal"],
    ["Detroit", "Red Wings", "det"],
    ["Edmonton", "Oilers", "edm"],
    ["Florida", "Panthers", "fla"],
    ["Los Angeles", "Kings", "la"],
    ["Minnesota", "Wild", "min"],
    ["Montreal", "Canadiens", "mtl", ["habs"]],
    ["Nashville", "Predators", "nsh", ["preds"]],
    ["New Jersey", "Devils", "nj"],
    ["New York", "Islanders", "nyi"],
    ["New York", "Rangers", "nyr"],
    ["Ottawa", "Senators", "ott", ["sens"]],
    ["Philadelphia", "Flyers", "phi"],
    ["Pittsburgh", "Penguins", "pit", ["pens"]],
    ["San Jose", "Sharks", "sj"],
    ["Seattle", "Kraken", "sea"],
    ["St. Louis", "Blues", "stl"],
    ["Tampa Bay", "Lightning", "tb", ["bolts"]],
    ["Toronto", "Maple Leafs", "tor", ["leafs"]],
    ["Utah", "Mammoth", "uta"],
    ["Vancouver", "Canucks", "van"],
    ["Vegas", "Golden Knights", "vgk", ["knights"]],
    ["Washington", "Capitals", "wsh", ["caps"]],
    ["Winnipeg", "Jets", "wpg"],
  ],
  WNBA: [
    ["Atlanta", "Dream", "atl"],
    ["Chicago", "Sky", "chi"],
    ["Connecticut", "Sun", "con"],
    ["Dallas", "Wings", "dal"],
    ["Golden State", "Valkyries", "gs"],
    ["Houston", "Comets", "hou"],
    ["Indiana", "Fever", "ind"],
    ["Las Vegas", "Aces", "lv"],
    ["Los Angeles", "Sparks", "la"],
    ["Minnesota", "Lynx", "min"],
    ["New York", "Liberty", "ny"],
    ["Phoenix", "Mercury", "phx"],
    ["Portland", "Fire", "por"],
    ["Seattle", "Storm", "sea"],
    ["Toronto", "Tempo", "tor"],
    ["Washington", "Mystics", "wsh"],
  ],
  "Premier League": [
    ["", "AFC Bournemouth", "bou"],
    ["", "Arsenal", "ars"],
    ["", "Aston Villa", "avl"],
    ["", "Brentford", "bre"],
    ["", "Brighton & Hove Albion", "bha"],
    ["", "Chelsea", "che"],
    ["", "Coventry City", "cov"],
    ["", "Crystal Palace", "cry"],
    ["", "Everton", "eve"],
    ["", "Fulham", "ful"],
    ["", "Hull City", "hul"],
    ["", "Ipswich Town", "ips"],
    ["", "Leeds United", "lee"],
    ["", "Liverpool", "liv"],
    ["", "Manchester City", "mci"],
    ["", "Manchester United", "mun"],
    ["", "Newcastle United", "new"],
    ["", "Nottingham Forest", "nfo"],
    ["", "Sunderland", "sun"],
    ["", "Tottenham Hotspur", "tot", ["spurs"]],
  ],
}

function logoDev(domain: string) {
  return `https://img.logo.dev/${domain}?size=128&format=png`
}

const LOGO_URLS: Partial<Record<ProSport, Record<string, string>>> = {
  "NFL": {
    ari: logoDev("azcardinals.com"),
    atl: logoDev("atlantafalcons.com"),
    bal: logoDev("baltimoreravens.com"),
    buf: logoDev("buffalobills.com"),
    car: logoDev("panthers.com"),
    chi: logoDev("chicagobears.com"),
    cin: logoDev("bengals.com"),
    cle: logoDev("clevelandbrowns.com"),
    dal: logoDev("dallascowboys.com"),
    den: logoDev("denverbroncos.com"),
    det: logoDev("detroitlions.com"),
    gb: logoDev("packers.com"),
    hou: logoDev("houstontexans.com"),
    ind: logoDev("colts.com"),
    jax: logoDev("jaguars.com"),
    kc: logoDev("chiefs.com"),
    lv: logoDev("raiders.com"),
    lac: logoDev("chargers.com"),
    lar: logoDev("therams.com"),
    mia: logoDev("miamidolphins.com"),
    min: logoDev("vikings.com"),
    ne: logoDev("patriots.com"),
    no: logoDev("neworleanssaints.com"),
    nyg: logoDev("giants.com"),
    nyj: logoDev("newyorkjets.com"),
    phi: logoDev("philadelphiaeagles.com"),
    pit: logoDev("steelers.com"),
    sf: logoDev("49ers.com"),
    sea: logoDev("seahawks.com"),
    tb: logoDev("buccaneers.com"),
    ten: logoDev("titansonline.com"),
    wsh: logoDev("commanders.com"),
  },
  "MLB": {
    ari: logoDev("dbacks.com"),
    atl: logoDev("braves.com"),
    bal: logoDev("orioles.com"),
    bos: logoDev("redsox.com"),
    chc: logoDev("cubs.com"),
    chw: logoDev("whitesox.com"),
    cin: logoDev("reds.com"),
    cle: logoDev("cleguardians.com"),
    col: logoDev("rockies.com"),
    det: logoDev("tigers.com"),
    hou: logoDev("astros.com"),
    kc: logoDev("royals.com"),
    laa: logoDev("angels.com"),
    lad: logoDev("dodgers.com"),
    mia: logoDev("marlins.com"),
    mil: logoDev("brewers.com"),
    min: logoDev("twins.com"),
    nym: logoDev("mets.com"),
    nyy: logoDev("yankees.com"),
    ath: logoDev("athletics.com"),
    phi: logoDev("phillies.com"),
    pit: logoDev("pirates.com"),
    sd: logoDev("padres.com"),
    sf: logoDev("sfgiants.com"),
    sea: logoDev("mariners.com"),
    stl: logoDev("cardinals.com"),
    tb: logoDev("raysbaseball.com"),
    tex: logoDev("texasrangers.com"),
    tor: logoDev("bluejays.com"),
    wsh: logoDev("nationals.com"),
  },
  "WNBA": {
    atl: logoDev("dream.wnba.com"),
    chi: logoDev("sky.wnba.com"),
    con: logoDev("sun.wnba.com"),
    dal: logoDev("wings.wnba.com"),
    gs: logoDev("valkyries.wnba.com"),
    hou: logoDev("comets.wnba.com"),
    ind: logoDev("fever.wnba.com"),
    lv: logoDev("aces.wnba.com"),
    la: logoDev("sparks.wnba.com"),
    min: logoDev("lynx.wnba.com"),
    ny: logoDev("liberty.wnba.com"),
    phx: logoDev("mercury.wnba.com"),
    por: logoDev("fire.wnba.com"),
    sea: logoDev("storm.wnba.com"),
    tor: logoDev("tempo.wnba.com"),
    wsh: logoDev("mystics.wnba.com"),
  },
  "Premier League": {
    bou: logoDev("afcb.co.uk"),
    ars: logoDev("arsenal.com"),
    avl: logoDev("avfc.co.uk"),
    bre: logoDev("brentfordfc.com"),
    bha: logoDev("brightonandhovealbion.com"),
    che: logoDev("chelseafc.com"),
    cov: logoDev("coventrycityfc.co.uk"),
    cry: logoDev("cpfc.co.uk"),
    eve: logoDev("evertonfc.com"),
    ful: logoDev("fulhamfc.com"),
    hul: logoDev("hullcitytigers.com"),
    ips: logoDev("itfc.co.uk"),
    lee: logoDev("leedsunited.com"),
    liv: logoDev("liverpoolfc.com"),
    mci: logoDev("mancity.com"),
    mun: logoDev("manutd.com"),
    new: logoDev("newcastleunited.com"),
    nfo: logoDev("nottinghamforest.co.uk"),
    sun: logoDev("safc.com"),
    tot: logoDev("tottenhamhotspur.com"),
  },
  "NBA": {
    atl: "https://cdn.nba.com/logos/nba/1610612737/primary/L/logo.svg",
    bos: "https://cdn.nba.com/logos/nba/1610612738/primary/L/logo.svg",
    bkn: "https://cdn.nba.com/logos/nba/1610612751/primary/L/logo.svg",
    cha: "https://cdn.nba.com/logos/nba/1610612766/primary/L/logo.svg",
    chi: "https://cdn.nba.com/logos/nba/1610612741/primary/L/logo.svg",
    cle: "https://cdn.nba.com/logos/nba/1610612739/primary/L/logo.svg",
    dal: "https://cdn.nba.com/logos/nba/1610612742/primary/L/logo.svg",
    den: "https://cdn.nba.com/logos/nba/1610612743/primary/L/logo.svg",
    det: "https://cdn.nba.com/logos/nba/1610612765/primary/L/logo.svg",
    gs: "https://cdn.nba.com/logos/nba/1610612744/primary/L/logo.svg",
    hou: "https://cdn.nba.com/logos/nba/1610612745/primary/L/logo.svg",
    ind: "https://cdn.nba.com/logos/nba/1610612754/primary/L/logo.svg",
    lac: "https://cdn.nba.com/logos/nba/1610612746/primary/L/logo.svg",
    lal: "https://cdn.nba.com/logos/nba/1610612747/primary/L/logo.svg",
    mem: "https://cdn.nba.com/logos/nba/1610612763/primary/L/logo.svg",
    mia: "https://cdn.nba.com/logos/nba/1610612748/primary/L/logo.svg",
    mil: "https://cdn.nba.com/logos/nba/1610612749/primary/L/logo.svg",
    min: "https://cdn.nba.com/logos/nba/1610612750/primary/L/logo.svg",
    no: "https://cdn.nba.com/logos/nba/1610612740/primary/L/logo.svg",
    ny: "https://cdn.nba.com/logos/nba/1610612752/primary/L/logo.svg",
    okc: "https://cdn.nba.com/logos/nba/1610612760/primary/L/logo.svg",
    orl: "https://cdn.nba.com/logos/nba/1610612753/primary/L/logo.svg",
    phi: "https://cdn.nba.com/logos/nba/1610612755/primary/L/logo.svg",
    phx: "https://cdn.nba.com/logos/nba/1610612756/primary/L/logo.svg",
    por: "https://cdn.nba.com/logos/nba/1610612757/primary/L/logo.svg",
    sac: "https://cdn.nba.com/logos/nba/1610612758/primary/L/logo.svg",
    sa: "https://cdn.nba.com/logos/nba/1610612759/primary/L/logo.svg",
    tor: "https://cdn.nba.com/logos/nba/1610612761/primary/L/logo.svg",
    utah: "https://cdn.nba.com/logos/nba/1610612762/primary/L/logo.svg",
    wsh: "https://cdn.nba.com/logos/nba/1610612764/primary/L/logo.svg",
  },
}
function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’.]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
}

function buildTeams() {
  const teams: Team[] = []
  const index = new Map<string, Team>()

  for (const sport of PRO_SPORTS) {
    for (const [city, name, abbr, extra = []] of ROSTER[sport]) {
      const label = city ? `${city} ${name}` : name
      const team: Team = {
        sport,
        city,
        name,
        abbr,
        label,
        logoUrl: LOGO_URLS[sport]?.[abbr] ?? null,
      }
      teams.push(team)
      for (const key of [label, name, abbr, ...extra]) {
        const normalized = normalize(key)
        if (normalized) index.set(`${sport}:${normalized}`, team)
      }
    }
  }

  return { teams, index }
}

const { teams: TEAMS, index: TEAM_INDEX } = buildTeams()

export function isProSport(sport: string): sport is ProSport {
  return (PRO_SPORTS as readonly string[]).includes(sport)
}

export function teamsForSport(sport: string) {
  if (!isProSport(sport)) return []
  return TEAMS.filter((team) => team.sport === sport).sort((a, b) => a.label.localeCompare(b.label))
}

export function findTeam(sport: string, label: string) {
  const key = normalize(label)
  if (!key) return undefined
  if (isProSport(sport)) {
    const direct = TEAM_INDEX.get(`${sport}:${key}`)
    if (direct) return direct
  }
  const matches = TEAMS.filter((team) => TEAM_INDEX.get(`${team.sport}:${key}`) === team)
  return matches.length === 1 ? matches[0] : undefined
}
