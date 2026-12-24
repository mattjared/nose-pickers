-- Upgrade the existing text-team model to stable team IDs.
-- Run once after backing up the database. Existing matchup, pick, and final-score values are preserved.
BEGIN;

CREATE TABLE teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sport text NOT NULL,
  display_name text NOT NULL,
  city text NOT NULL DEFAULT '',
  name text NOT NULL DEFAULT '',
  abbreviation text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (sport, display_name)
);

INSERT INTO teams (sport, display_name, city, name, abbreviation) VALUES
  ('NFL', 'Arizona Cardinals', 'Arizona', 'Cardinals', 'ari'),
  ('NFL', 'Atlanta Falcons', 'Atlanta', 'Falcons', 'atl'),
  ('NFL', 'Baltimore Ravens', 'Baltimore', 'Ravens', 'bal'),
  ('NFL', 'Buffalo Bills', 'Buffalo', 'Bills', 'buf'),
  ('NFL', 'Carolina Panthers', 'Carolina', 'Panthers', 'car'),
  ('NFL', 'Chicago Bears', 'Chicago', 'Bears', 'chi'),
  ('NFL', 'Cincinnati Bengals', 'Cincinnati', 'Bengals', 'cin'),
  ('NFL', 'Cleveland Browns', 'Cleveland', 'Browns', 'cle'),
  ('NFL', 'Dallas Cowboys', 'Dallas', 'Cowboys', 'dal'),
  ('NFL', 'Denver Broncos', 'Denver', 'Broncos', 'den'),
  ('NFL', 'Detroit Lions', 'Detroit', 'Lions', 'det'),
  ('NFL', 'Green Bay Packers', 'Green Bay', 'Packers', 'gb'),
  ('NFL', 'Houston Texans', 'Houston', 'Texans', 'hou'),
  ('NFL', 'Indianapolis Colts', 'Indianapolis', 'Colts', 'ind'),
  ('NFL', 'Jacksonville Jaguars', 'Jacksonville', 'Jaguars', 'jax'),
  ('NFL', 'Kansas City Chiefs', 'Kansas City', 'Chiefs', 'kc'),
  ('NFL', 'Las Vegas Raiders', 'Las Vegas', 'Raiders', 'lv'),
  ('NFL', 'Los Angeles Chargers', 'Los Angeles', 'Chargers', 'lac'),
  ('NFL', 'Los Angeles Rams', 'Los Angeles', 'Rams', 'lar'),
  ('NFL', 'Miami Dolphins', 'Miami', 'Dolphins', 'mia'),
  ('NFL', 'Minnesota Vikings', 'Minnesota', 'Vikings', 'min'),
  ('NFL', 'New England Patriots', 'New England', 'Patriots', 'ne'),
  ('NFL', 'New Orleans Saints', 'New Orleans', 'Saints', 'no'),
  ('NFL', 'New York Giants', 'New York', 'Giants', 'nyg'),
  ('NFL', 'New York Jets', 'New York', 'Jets', 'nyj'),
  ('NFL', 'Philadelphia Eagles', 'Philadelphia', 'Eagles', 'phi'),
  ('NFL', 'Pittsburgh Steelers', 'Pittsburgh', 'Steelers', 'pit'),
  ('NFL', 'San Francisco 49ers', 'San Francisco', '49ers', 'sf'),
  ('NFL', 'Seattle Seahawks', 'Seattle', 'Seahawks', 'sea'),
  ('NFL', 'Tampa Bay Buccaneers', 'Tampa Bay', 'Buccaneers', 'tb'),
  ('NFL', 'Tennessee Titans', 'Tennessee', 'Titans', 'ten'),
  ('NFL', 'Washington Commanders', 'Washington', 'Commanders', 'wsh'),
  ('NBA', 'Atlanta Hawks', 'Atlanta', 'Hawks', 'atl'),
  ('NBA', 'Boston Celtics', 'Boston', 'Celtics', 'bos'),
  ('NBA', 'Brooklyn Nets', 'Brooklyn', 'Nets', 'bkn'),
  ('NBA', 'Charlotte Hornets', 'Charlotte', 'Hornets', 'cha'),
  ('NBA', 'Chicago Bulls', 'Chicago', 'Bulls', 'chi'),
  ('NBA', 'Cleveland Cavaliers', 'Cleveland', 'Cavaliers', 'cle'),
  ('NBA', 'Dallas Mavericks', 'Dallas', 'Mavericks', 'dal'),
  ('NBA', 'Denver Nuggets', 'Denver', 'Nuggets', 'den'),
  ('NBA', 'Detroit Pistons', 'Detroit', 'Pistons', 'det'),
  ('NBA', 'Golden State Warriors', 'Golden State', 'Warriors', 'gs'),
  ('NBA', 'Houston Rockets', 'Houston', 'Rockets', 'hou'),
  ('NBA', 'Indiana Pacers', 'Indiana', 'Pacers', 'ind'),
  ('NBA', 'Los Angeles Clippers', 'Los Angeles', 'Clippers', 'lac'),
  ('NBA', 'Los Angeles Lakers', 'Los Angeles', 'Lakers', 'lal'),
  ('NBA', 'Memphis Grizzlies', 'Memphis', 'Grizzlies', 'mem'),
  ('NBA', 'Miami Heat', 'Miami', 'Heat', 'mia'),
  ('NBA', 'Milwaukee Bucks', 'Milwaukee', 'Bucks', 'mil'),
  ('NBA', 'Minnesota Timberwolves', 'Minnesota', 'Timberwolves', 'min'),
  ('NBA', 'New Orleans Pelicans', 'New Orleans', 'Pelicans', 'no'),
  ('NBA', 'New York Knicks', 'New York', 'Knicks', 'ny'),
  ('NBA', 'Oklahoma City Thunder', 'Oklahoma City', 'Thunder', 'okc'),
  ('NBA', 'Orlando Magic', 'Orlando', 'Magic', 'orl'),
  ('NBA', 'Philadelphia 76ers', 'Philadelphia', '76ers', 'phi'),
  ('NBA', 'Phoenix Suns', 'Phoenix', 'Suns', 'phx'),
  ('NBA', 'Portland Trail Blazers', 'Portland', 'Trail Blazers', 'por'),
  ('NBA', 'Sacramento Kings', 'Sacramento', 'Kings', 'sac'),
  ('NBA', 'San Antonio Spurs', 'San Antonio', 'Spurs', 'sa'),
  ('NBA', 'Toronto Raptors', 'Toronto', 'Raptors', 'tor'),
  ('NBA', 'Utah Jazz', 'Utah', 'Jazz', 'utah'),
  ('NBA', 'Washington Wizards', 'Washington', 'Wizards', 'wsh'),
  ('MLB', 'Arizona Diamondbacks', 'Arizona', 'Diamondbacks', 'ari'),
  ('MLB', 'Atlanta Braves', 'Atlanta', 'Braves', 'atl'),
  ('MLB', 'Baltimore Orioles', 'Baltimore', 'Orioles', 'bal'),
  ('MLB', 'Boston Red Sox', 'Boston', 'Red Sox', 'bos'),
  ('MLB', 'Chicago Cubs', 'Chicago', 'Cubs', 'chc'),
  ('MLB', 'Chicago White Sox', 'Chicago', 'White Sox', 'chw'),
  ('MLB', 'Cincinnati Reds', 'Cincinnati', 'Reds', 'cin'),
  ('MLB', 'Cleveland Guardians', 'Cleveland', 'Guardians', 'cle'),
  ('MLB', 'Colorado Rockies', 'Colorado', 'Rockies', 'col'),
  ('MLB', 'Detroit Tigers', 'Detroit', 'Tigers', 'det'),
  ('MLB', 'Houston Astros', 'Houston', 'Astros', 'hou'),
  ('MLB', 'Kansas City Royals', 'Kansas City', 'Royals', 'kc'),
  ('MLB', 'Los Angeles Angels', 'Los Angeles', 'Angels', 'laa'),
  ('MLB', 'Los Angeles Dodgers', 'Los Angeles', 'Dodgers', 'lad'),
  ('MLB', 'Miami Marlins', 'Miami', 'Marlins', 'mia'),
  ('MLB', 'Milwaukee Brewers', 'Milwaukee', 'Brewers', 'mil'),
  ('MLB', 'Minnesota Twins', 'Minnesota', 'Twins', 'min'),
  ('MLB', 'New York Mets', 'New York', 'Mets', 'nym'),
  ('MLB', 'New York Yankees', 'New York', 'Yankees', 'nyy'),
  ('MLB', 'Athletics', '', 'Athletics', 'ath'),
  ('MLB', 'Philadelphia Phillies', 'Philadelphia', 'Phillies', 'phi'),
  ('MLB', 'Pittsburgh Pirates', 'Pittsburgh', 'Pirates', 'pit'),
  ('MLB', 'San Diego Padres', 'San Diego', 'Padres', 'sd'),
  ('MLB', 'San Francisco Giants', 'San Francisco', 'Giants', 'sf'),
  ('MLB', 'Seattle Mariners', 'Seattle', 'Mariners', 'sea'),
  ('MLB', 'St. Louis Cardinals', 'St. Louis', 'Cardinals', 'stl'),
  ('MLB', 'Tampa Bay Rays', 'Tampa Bay', 'Rays', 'tb'),
  ('MLB', 'Texas Rangers', 'Texas', 'Rangers', 'tex'),
  ('MLB', 'Toronto Blue Jays', 'Toronto', 'Blue Jays', 'tor'),
  ('MLB', 'Washington Nationals', 'Washington', 'Nationals', 'wsh'),
  ('NHL', 'Anaheim Ducks', 'Anaheim', 'Ducks', 'ana'),
  ('NHL', 'Boston Bruins', 'Boston', 'Bruins', 'bos'),
  ('NHL', 'Buffalo Sabres', 'Buffalo', 'Sabres', 'buf'),
  ('NHL', 'Calgary Flames', 'Calgary', 'Flames', 'cgy'),
  ('NHL', 'Carolina Hurricanes', 'Carolina', 'Hurricanes', 'car'),
  ('NHL', 'Chicago Blackhawks', 'Chicago', 'Blackhawks', 'chi'),
  ('NHL', 'Colorado Avalanche', 'Colorado', 'Avalanche', 'col'),
  ('NHL', 'Columbus Blue Jackets', 'Columbus', 'Blue Jackets', 'cbj'),
  ('NHL', 'Dallas Stars', 'Dallas', 'Stars', 'dal'),
  ('NHL', 'Detroit Red Wings', 'Detroit', 'Red Wings', 'det'),
  ('NHL', 'Edmonton Oilers', 'Edmonton', 'Oilers', 'edm'),
  ('NHL', 'Florida Panthers', 'Florida', 'Panthers', 'fla'),
  ('NHL', 'Los Angeles Kings', 'Los Angeles', 'Kings', 'la'),
  ('NHL', 'Minnesota Wild', 'Minnesota', 'Wild', 'min'),
  ('NHL', 'Montreal Canadiens', 'Montreal', 'Canadiens', 'mtl'),
  ('NHL', 'Nashville Predators', 'Nashville', 'Predators', 'nsh'),
  ('NHL', 'New Jersey Devils', 'New Jersey', 'Devils', 'nj'),
  ('NHL', 'New York Islanders', 'New York', 'Islanders', 'nyi'),
  ('NHL', 'New York Rangers', 'New York', 'Rangers', 'nyr'),
  ('NHL', 'Ottawa Senators', 'Ottawa', 'Senators', 'ott'),
  ('NHL', 'Philadelphia Flyers', 'Philadelphia', 'Flyers', 'phi'),
  ('NHL', 'Pittsburgh Penguins', 'Pittsburgh', 'Penguins', 'pit'),
  ('NHL', 'San Jose Sharks', 'San Jose', 'Sharks', 'sj'),
  ('NHL', 'Seattle Kraken', 'Seattle', 'Kraken', 'sea'),
  ('NHL', 'St. Louis Blues', 'St. Louis', 'Blues', 'stl'),
  ('NHL', 'Tampa Bay Lightning', 'Tampa Bay', 'Lightning', 'tb'),
  ('NHL', 'Toronto Maple Leafs', 'Toronto', 'Maple Leafs', 'tor'),
  ('NHL', 'Utah Mammoth', 'Utah', 'Mammoth', 'uta'),
  ('NHL', 'Vancouver Canucks', 'Vancouver', 'Canucks', 'van'),
  ('NHL', 'Vegas Golden Knights', 'Vegas', 'Golden Knights', 'vgk'),
  ('NHL', 'Washington Capitals', 'Washington', 'Capitals', 'wsh'),
  ('NHL', 'Winnipeg Jets', 'Winnipeg', 'Jets', 'wpg'),
  ('WNBA', 'Atlanta Dream', 'Atlanta', 'Dream', 'atl'),
  ('WNBA', 'Chicago Sky', 'Chicago', 'Sky', 'chi'),
  ('WNBA', 'Connecticut Sun', 'Connecticut', 'Sun', 'con'),
  ('WNBA', 'Dallas Wings', 'Dallas', 'Wings', 'dal'),
  ('WNBA', 'Golden State Valkyries', 'Golden State', 'Valkyries', 'gs'),
  ('WNBA', 'Indiana Fever', 'Indiana', 'Fever', 'ind'),
  ('WNBA', 'Las Vegas Aces', 'Las Vegas', 'Aces', 'lv'),
  ('WNBA', 'Los Angeles Sparks', 'Los Angeles', 'Sparks', 'la'),
  ('WNBA', 'Minnesota Lynx', 'Minnesota', 'Lynx', 'min'),
  ('WNBA', 'New York Liberty', 'New York', 'Liberty', 'ny'),
  ('WNBA', 'Phoenix Mercury', 'Phoenix', 'Mercury', 'phx'),
  ('WNBA', 'Portland Fire', 'Portland', 'Fire', 'por'),
  ('WNBA', 'Seattle Storm', 'Seattle', 'Storm', 'sea'),
  ('WNBA', 'Toronto Tempo', 'Toronto', 'Tempo', 'tor'),
  ('WNBA', 'Washington Mystics', 'Washington', 'Mystics', 'wsh')
ON CONFLICT (sport, display_name) DO UPDATE SET
  city = EXCLUDED.city, name = EXCLUDED.name, abbreviation = EXCLUDED.abbreviation;

-- Preserve any existing game or pick labels that are outside the bundled pro-team catalog.
INSERT INTO teams (sport, display_name, name)
SELECT sport, display_name, display_name FROM (
  SELECT sport, home_team AS display_name FROM games
  UNION SELECT sport, away_team FROM games
  UNION SELECT g.sport, p.picked_team FROM picks p JOIN games g ON g.id = p.game_id
) existing
ON CONFLICT (sport, display_name) DO NOTHING;

ALTER TABLE games ADD COLUMN home_team_id uuid;
ALTER TABLE games ADD COLUMN away_team_id uuid;
ALTER TABLE games ADD COLUMN result_team_id uuid;
ALTER TABLE picks ADD COLUMN picked_team_id uuid;

UPDATE games g SET home_team_id = t.id FROM teams t WHERE t.sport = g.sport AND t.display_name = g.home_team;
UPDATE games g SET away_team_id = t.id FROM teams t WHERE t.sport = g.sport AND t.display_name = g.away_team;
UPDATE picks p SET picked_team_id = t.id FROM games g, teams t WHERE g.id = p.game_id AND t.sport = g.sport AND t.display_name = p.picked_team;
UPDATE games SET result_team_id = CASE WHEN home_score > away_score THEN home_team_id WHEN away_score > home_score THEN away_team_id ELSE NULL END WHERE home_score IS NOT NULL AND away_score IS NOT NULL;

ALTER TABLE games ALTER COLUMN home_team_id SET NOT NULL;
ALTER TABLE games ALTER COLUMN away_team_id SET NOT NULL;
ALTER TABLE picks ALTER COLUMN picked_team_id SET NOT NULL;
ALTER TABLE games ADD CONSTRAINT games_home_team_fk FOREIGN KEY (home_team_id) REFERENCES teams(id);
ALTER TABLE games ADD CONSTRAINT games_away_team_fk FOREIGN KEY (away_team_id) REFERENCES teams(id);
ALTER TABLE games ADD CONSTRAINT games_result_team_fk FOREIGN KEY (result_team_id) REFERENCES teams(id);
ALTER TABLE games ADD CONSTRAINT games_distinct_teams CHECK (home_team_id <> away_team_id);
ALTER TABLE games ADD CONSTRAINT games_result_is_participant CHECK (result_team_id IS NULL OR result_team_id IN (home_team_id, away_team_id));
ALTER TABLE games ADD CONSTRAINT games_score_pair CHECK ((home_score IS NULL) = (away_score IS NULL));
ALTER TABLE picks ADD CONSTRAINT picks_team_fk FOREIGN KEY (picked_team_id) REFERENCES teams(id);

ALTER TABLE games DROP COLUMN home_team;
ALTER TABLE games DROP COLUMN away_team;
ALTER TABLE picks DROP COLUMN picked_team;

CREATE INDEX teams_sport_active_idx ON teams (sport, is_active, display_name);
CREATE INDEX games_season_label_idx ON games (season_label);
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;

COMMIT;
