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
        logoUrl: null,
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
