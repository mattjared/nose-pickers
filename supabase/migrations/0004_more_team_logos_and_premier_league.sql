-- Add MLB and WNBA logos, plus the current Premier League club catalog.
-- Run after 0003_team_logo_url.sql on an existing database.
BEGIN;

UPDATE teams SET logo_url = 'https://img.logo.dev/dbacks.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Arizona Diamondbacks';
UPDATE teams SET logo_url = 'https://img.logo.dev/braves.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Atlanta Braves';
UPDATE teams SET logo_url = 'https://img.logo.dev/orioles.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Baltimore Orioles';
UPDATE teams SET logo_url = 'https://img.logo.dev/redsox.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Boston Red Sox';
UPDATE teams SET logo_url = 'https://img.logo.dev/cubs.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Chicago Cubs';
UPDATE teams SET logo_url = 'https://img.logo.dev/whitesox.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Chicago White Sox';
UPDATE teams SET logo_url = 'https://img.logo.dev/reds.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Cincinnati Reds';
UPDATE teams SET logo_url = 'https://img.logo.dev/cleguardians.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Cleveland Guardians';
UPDATE teams SET logo_url = 'https://img.logo.dev/rockies.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Colorado Rockies';
UPDATE teams SET logo_url = 'https://img.logo.dev/tigers.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Detroit Tigers';
UPDATE teams SET logo_url = 'https://img.logo.dev/astros.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Houston Astros';
UPDATE teams SET logo_url = 'https://img.logo.dev/royals.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Kansas City Royals';
UPDATE teams SET logo_url = 'https://img.logo.dev/angels.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Los Angeles Angels';
UPDATE teams SET logo_url = 'https://img.logo.dev/dodgers.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Los Angeles Dodgers';
UPDATE teams SET logo_url = 'https://img.logo.dev/marlins.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Miami Marlins';
UPDATE teams SET logo_url = 'https://img.logo.dev/brewers.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Milwaukee Brewers';
UPDATE teams SET logo_url = 'https://img.logo.dev/twins.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Minnesota Twins';
UPDATE teams SET logo_url = 'https://img.logo.dev/mets.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'New York Mets';
UPDATE teams SET logo_url = 'https://img.logo.dev/yankees.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'New York Yankees';
UPDATE teams SET logo_url = 'https://img.logo.dev/athletics.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Athletics';
UPDATE teams SET logo_url = 'https://img.logo.dev/phillies.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Philadelphia Phillies';
UPDATE teams SET logo_url = 'https://img.logo.dev/pirates.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Pittsburgh Pirates';
UPDATE teams SET logo_url = 'https://img.logo.dev/padres.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'San Diego Padres';
UPDATE teams SET logo_url = 'https://img.logo.dev/sfgiants.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'San Francisco Giants';
UPDATE teams SET logo_url = 'https://img.logo.dev/mariners.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Seattle Mariners';
UPDATE teams SET logo_url = 'https://img.logo.dev/cardinals.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'St. Louis Cardinals';
UPDATE teams SET logo_url = 'https://img.logo.dev/raysbaseball.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Tampa Bay Rays';
UPDATE teams SET logo_url = 'https://img.logo.dev/texasrangers.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Texas Rangers';
UPDATE teams SET logo_url = 'https://img.logo.dev/bluejays.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Toronto Blue Jays';
UPDATE teams SET logo_url = 'https://img.logo.dev/nationals.com?size=128&format=png' WHERE sport = 'MLB' AND display_name = 'Washington Nationals';

UPDATE teams SET logo_url = 'https://img.logo.dev/dream.wnba.com?size=128&format=png' WHERE sport = 'WNBA' AND display_name = 'Atlanta Dream';
UPDATE teams SET logo_url = 'https://img.logo.dev/sky.wnba.com?size=128&format=png' WHERE sport = 'WNBA' AND display_name = 'Chicago Sky';
UPDATE teams SET logo_url = 'https://img.logo.dev/sun.wnba.com?size=128&format=png' WHERE sport = 'WNBA' AND display_name = 'Connecticut Sun';
UPDATE teams SET logo_url = 'https://img.logo.dev/wings.wnba.com?size=128&format=png' WHERE sport = 'WNBA' AND display_name = 'Dallas Wings';
UPDATE teams SET logo_url = 'https://img.logo.dev/valkyries.wnba.com?size=128&format=png' WHERE sport = 'WNBA' AND display_name = 'Golden State Valkyries';
UPDATE teams SET logo_url = 'https://img.logo.dev/comets.wnba.com?size=128&format=png' WHERE sport = 'WNBA' AND display_name = 'Houston Comets';
UPDATE teams SET logo_url = 'https://img.logo.dev/fever.wnba.com?size=128&format=png' WHERE sport = 'WNBA' AND display_name = 'Indiana Fever';
UPDATE teams SET logo_url = 'https://img.logo.dev/aces.wnba.com?size=128&format=png' WHERE sport = 'WNBA' AND display_name = 'Las Vegas Aces';
UPDATE teams SET logo_url = 'https://img.logo.dev/sparks.wnba.com?size=128&format=png' WHERE sport = 'WNBA' AND display_name = 'Los Angeles Sparks';
UPDATE teams SET logo_url = 'https://img.logo.dev/lynx.wnba.com?size=128&format=png' WHERE sport = 'WNBA' AND display_name = 'Minnesota Lynx';
UPDATE teams SET logo_url = 'https://img.logo.dev/liberty.wnba.com?size=128&format=png' WHERE sport = 'WNBA' AND display_name = 'New York Liberty';
UPDATE teams SET logo_url = 'https://img.logo.dev/mercury.wnba.com?size=128&format=png' WHERE sport = 'WNBA' AND display_name = 'Phoenix Mercury';
UPDATE teams SET logo_url = 'https://img.logo.dev/fire.wnba.com?size=128&format=png' WHERE sport = 'WNBA' AND display_name = 'Portland Fire';
UPDATE teams SET logo_url = 'https://img.logo.dev/storm.wnba.com?size=128&format=png' WHERE sport = 'WNBA' AND display_name = 'Seattle Storm';
UPDATE teams SET logo_url = 'https://img.logo.dev/tempo.wnba.com?size=128&format=png' WHERE sport = 'WNBA' AND display_name = 'Toronto Tempo';
UPDATE teams SET logo_url = 'https://img.logo.dev/mystics.wnba.com?size=128&format=png' WHERE sport = 'WNBA' AND display_name = 'Washington Mystics';

INSERT INTO teams (sport, display_name, city, name, abbreviation, logo_url) VALUES
  ('WNBA', 'Houston Comets', 'Houston', 'Comets', 'hou', 'https://img.logo.dev/comets.wnba.com?size=128&format=png'),
  ('Premier League', 'AFC Bournemouth', '', 'AFC Bournemouth', 'bou', 'https://img.logo.dev/afcb.co.uk?size=128&format=png'),
  ('Premier League', 'Arsenal', '', 'Arsenal', 'ars', 'https://img.logo.dev/arsenal.com?size=128&format=png'),
  ('Premier League', 'Aston Villa', '', 'Aston Villa', 'avl', 'https://img.logo.dev/avfc.co.uk?size=128&format=png'),
  ('Premier League', 'Brentford', '', 'Brentford', 'bre', 'https://img.logo.dev/brentfordfc.com?size=128&format=png'),
  ('Premier League', 'Brighton & Hove Albion', '', 'Brighton & Hove Albion', 'bha', 'https://img.logo.dev/brightonandhovealbion.com?size=128&format=png'),
  ('Premier League', 'Chelsea', '', 'Chelsea', 'che', 'https://img.logo.dev/chelseafc.com?size=128&format=png'),
  ('Premier League', 'Coventry City', '', 'Coventry City', 'cov', 'https://img.logo.dev/coventrycityfc.co.uk?size=128&format=png'),
  ('Premier League', 'Crystal Palace', '', 'Crystal Palace', 'cry', 'https://img.logo.dev/cpfc.co.uk?size=128&format=png'),
  ('Premier League', 'Everton', '', 'Everton', 'eve', 'https://img.logo.dev/evertonfc.com?size=128&format=png'),
  ('Premier League', 'Fulham', '', 'Fulham', 'ful', 'https://img.logo.dev/fulhamfc.com?size=128&format=png'),
  ('Premier League', 'Hull City', '', 'Hull City', 'hul', 'https://img.logo.dev/hullcitytigers.com?size=128&format=png'),
  ('Premier League', 'Ipswich Town', '', 'Ipswich Town', 'ips', 'https://img.logo.dev/itfc.co.uk?size=128&format=png'),
  ('Premier League', 'Leeds United', '', 'Leeds United', 'lee', 'https://img.logo.dev/leedsunited.com?size=128&format=png'),
  ('Premier League', 'Liverpool', '', 'Liverpool', 'liv', 'https://img.logo.dev/liverpoolfc.com?size=128&format=png'),
  ('Premier League', 'Manchester City', '', 'Manchester City', 'mci', 'https://img.logo.dev/mancity.com?size=128&format=png'),
  ('Premier League', 'Manchester United', '', 'Manchester United', 'mun', 'https://img.logo.dev/manutd.com?size=128&format=png'),
  ('Premier League', 'Newcastle United', '', 'Newcastle United', 'new', 'https://img.logo.dev/newcastleunited.com?size=128&format=png'),
  ('Premier League', 'Nottingham Forest', '', 'Nottingham Forest', 'nfo', 'https://img.logo.dev/nottinghamforest.co.uk?size=128&format=png'),
  ('Premier League', 'Sunderland', '', 'Sunderland', 'sun', 'https://img.logo.dev/safc.com?size=128&format=png'),
  ('Premier League', 'Tottenham Hotspur', '', 'Tottenham Hotspur', 'tot', 'https://img.logo.dev/tottenhamhotspur.com?size=128&format=png')
ON CONFLICT (sport, display_name) DO UPDATE SET city = EXCLUDED.city, name = EXCLUDED.name, abbreviation = EXCLUDED.abbreviation, logo_url = EXCLUDED.logo_url, is_active = true;

COMMIT;
