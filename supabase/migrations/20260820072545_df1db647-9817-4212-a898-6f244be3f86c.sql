-- ===== TEAMS =====
INSERT INTO public.teams (name, short_name, country, accent, flag, t20i_rating) VALUES
('India','IND','India','#1e6fd9','🇮🇳',268),
('Australia','AUS','Australia','#f6c445','🇦🇺',257),
('England','ENG','England','#2fb37a','🏴󠁧󠁢󠁥󠁮󠁧󠁿',252),
('Pakistan','PAK','Pakistan','#0f8a4d','🇵🇰',238),
('New Zealand','NZ','New Zealand','#1f2a33','🇳🇿',245);

-- ===== VENUES =====
INSERT INTO public.venues (name, city, country, avg_first_innings, pace_factor, spin_factor, notes) VALUES
('Narendra Modi Stadium','Ahmedabad','India',176,1.00,1.10,'True surface, holds up well; spinners effective in middle overs'),
('Wankhede Stadium','Mumbai','India',186,0.95,0.90,'High scoring, sea breeze aids swing in the second innings, heavy dew'),
('M. Chinnaswamy Stadium','Bengaluru','India',192,0.90,0.95,'Shortest boundaries in India, batting paradise'),
('Melbourne Cricket Ground','Melbourne','Australia',162,1.15,0.85,'Large square boundaries, hard-length pace bowling rewarded'),
('Sydney Cricket Ground','Sydney','Australia',165,1.00,1.15,'Slower surface, wrist spin effective'),
('Lord''s','London','England',168,1.20,0.80,'Slope assists seam movement, new-ball wickets'),
('Edgbaston','Birmingham','England',178,1.05,0.90,'Good pace and carry, high scoring under lights'),
('Gaddafi Stadium','Lahore','Pakistan',180,1.00,1.00,'Flat batting surface, strong crowd effect'),
('National Stadium','Karachi','Pakistan',170,1.05,1.05,'Two-paced, slower ball effective at death'),
('Eden Park','Auckland','New Zealand',174,1.10,0.85,'Short straight boundaries, wide square boundaries');

-- ===== PLAYERS + LAST 3Y T20I RECORD (staging) =====
CREATE TEMP TABLE seed_p (
  team TEXT, name TEXT, role public.player_role, bat TEXT, bowl TEXT, dob DATE, capt BOOLEAN,
  mat INT, inns INT, runs INT, bf INT, hs INT, f50 INT, f100 INT,
  wkts INT, bb INT, rc INT, best TEXT, ct INT
);
INSERT INTO seed_p VALUES
-- INDIA
('IND','Suryakumar Yadav','batter','Right-hand bat',NULL,'1990-09-14',true,   58,55,1704,1064,117,13,3,0,0,0,'-',24),
('IND','Hardik Pandya','all-rounder','Right-hand bat','Right-arm fast-medium','1993-10-11',false, 46,38,668,470,71,2,0,44,780,1010,'4/16',15),
('IND','Jasprit Bumrah','bowler','Right-hand bat','Right-arm fast','1993-12-06',false, 26,5,12,16,4,0,0,38,570,600,'3/7',5),
('IND','Rishabh Pant','wicketkeeper','Left-hand bat',NULL,'1997-10-04',false, 28,25,455,335,53,1,0,0,0,0,'-',18),
('IND','Shubman Gill','batter','Right-hand bat',NULL,'1999-09-08',false, 32,30,921,610,126,6,1,0,0,0,'-',11),
('IND','Yashasvi Jaiswal','batter','Left-hand bat',NULL,'2001-12-28',false, 23,22,723,441,100,4,1,0,0,0,'-',7),
('IND','Abhishek Sharma','batter','Left-hand bat','Left-arm orthodox','2000-09-04',false, 21,21,635,320,100,3,2,3,90,140,'1/8',6),
('IND','Tilak Varma','batter','Left-hand bat',NULL,'2002-11-08',false, 25,23,749,505,120,4,2,0,0,0,'-',8),
('IND','Sanju Samson','wicketkeeper','Right-hand bat',NULL,'1994-11-11',false, 26,24,610,398,111,1,3,0,0,0,'-',14),
('IND','Axar Patel','all-rounder','Left-hand bat','Left-arm orthodox','1994-01-20',false, 44,26,318,225,65,1,0,42,910,1030,'3/9',12),
('IND','Kuldeep Yadav','bowler','Left-hand bat','Left-arm wrist-spin','1994-12-14',false, 25,4,15,20,6,0,0,39,540,540,'5/17',4),
('IND','Arshdeep Singh','bowler','Left-hand bat','Left-arm fast-medium','1999-02-05',false, 48,6,20,25,9,0,0,72,1010,1330,'4/9',9),
('IND','Ravi Bishnoi','bowler','Right-hand bat','Right-arm legbreak','2000-09-05',false, 32,3,8,12,5,0,0,42,690,780,'4/16',5),
('IND','Shivam Dube','all-rounder','Left-hand bat','Right-arm medium','1993-06-26',false, 22,19,321,215,54,1,0,8,180,240,'2/15',4),
-- AUSTRALIA
('AUS','Travis Head','batter','Left-hand bat','Right-arm offbreak','1993-12-29',false, 34,33,1010,610,102,6,1,4,120,180,'1/14',12),
('AUS','Mitchell Marsh','all-rounder','Right-hand bat','Right-arm fast-medium','1991-10-20',true, 32,30,760,540,71,4,0,10,220,300,'2/12',10),
('AUS','Glenn Maxwell','all-rounder','Right-hand bat','Right-arm offbreak','1988-10-14',false, 41,37,900,540,120,3,2,22,540,700,'3/10',18),
('AUS','Josh Inglis','wicketkeeper','Right-hand bat',NULL,'1995-03-04',false, 29,27,640,410,110,3,1,0,0,0,'-',22),
('AUS','Tim David','batter','Right-hand bat','Right-arm offbreak','1996-03-16',false, 30,27,550,330,83,2,0,3,90,130,'1/12',9),
('AUS','Marcus Stoinis','all-rounder','Right-hand bat','Right-arm fast-medium','1989-08-16',false, 33,30,700,450,61,3,0,20,420,590,'3/19',11),
('AUS','Matthew Short','batter','Right-hand bat','Right-arm offbreak','1996-01-25',false, 21,20,430,300,66,2,0,7,180,240,'2/21',6),
('AUS','Cameron Green','all-rounder','Right-hand bat','Right-arm fast-medium','1999-06-03',false, 18,15,300,205,61,1,0,9,240,330,'2/24',5),
('AUS','Pat Cummins','bowler','Right-hand bat','Right-arm fast','1993-05-06',false, 21,8,60,50,17,0,0,25,420,560,'3/12',5),
('AUS','Josh Hazlewood','bowler','Left-hand bat','Right-arm fast-medium','1991-01-08',false, 26,5,12,14,5,0,0,36,570,660,'4/12',4),
('AUS','Adam Zampa','bowler','Right-hand bat','Right-arm legbreak','1992-03-31',false, 33,4,10,15,5,0,0,45,720,830,'4/12',7),
('AUS','Nathan Ellis','bowler','Right-hand bat','Right-arm fast-medium','1994-09-22',false, 27,6,25,22,9,0,0,35,570,720,'3/20',5),
-- ENGLAND
('ENG','Phil Salt','batter','Right-hand bat',NULL,'1996-08-28',false, 35,34,1040,620,119,5,3,0,0,0,'-',13),
('ENG','Jos Buttler','wicketkeeper','Right-hand bat',NULL,'1990-09-08',true, 38,36,1080,720,101,8,1,0,0,0,'-',25),
('ENG','Will Jacks','all-rounder','Right-hand bat','Right-arm offbreak','1998-11-21',false, 24,22,520,340,68,3,0,12,290,390,'3/29',8),
('ENG','Harry Brook','batter','Right-hand bat',NULL,'1999-02-22',false, 30,28,720,470,81,5,0,0,0,0,'-',12),
('ENG','Liam Livingstone','all-rounder','Right-hand bat','Right-arm legbreak','1993-08-04',false, 32,28,560,340,87,2,0,18,430,600,'3/26',9),
('ENG','Jacob Bethell','all-rounder','Left-hand bat','Left-arm orthodox','2003-10-23',false, 16,14,300,190,58,1,0,6,150,200,'2/20',5),
('ENG','Sam Curran','all-rounder','Left-hand bat','Left-arm fast-medium','1998-06-03',false, 29,20,290,215,35,0,0,26,510,680,'3/28',7),
('ENG','Jofra Archer','bowler','Right-hand bat','Right-arm fast','1995-04-01',false, 22,5,20,18,7,0,0,28,450,570,'3/25',4),
('ENG','Adil Rashid','bowler','Right-hand bat','Right-arm legbreak','1988-02-17',false, 36,6,18,20,6,0,0,44,780,860,'4/2',6),
('ENG','Mark Wood','bowler','Right-hand bat','Right-arm fast','1990-01-11',false, 20,4,14,12,6,0,0,26,400,520,'3/24',3),
('ENG','Reece Topley','bowler','Right-hand bat','Left-arm fast-medium','1994-02-21',false, 24,4,8,10,4,0,0,32,480,610,'3/22',3),
('ENG','Brydon Carse','bowler','Right-hand bat','Right-arm fast','1995-07-31',false, 15,7,55,42,20,0,0,17,290,400,'3/23',3),
-- PAKISTAN
('PAK','Babar Azam','batter','Right-hand bat',NULL,'1994-10-15',false, 45,43,1240,940,79,10,0,0,0,0,'-',15),
('PAK','Mohammad Rizwan','wicketkeeper','Right-hand bat',NULL,'1992-06-01',false, 40,39,1180,880,88,9,0,0,0,0,'-',28),
('PAK','Fakhar Zaman','batter','Left-hand bat',NULL,'1990-04-10',false, 28,27,620,420,74,3,0,0,0,0,'-',9),
('PAK','Saim Ayub','batter','Left-hand bat','Right-arm offbreak','2002-05-05',false, 27,26,560,390,98,3,0,8,180,250,'2/16',7),
('PAK','Salman Ali Agha','all-rounder','Right-hand bat','Right-arm offbreak','1993-11-23',true, 30,27,600,430,64,3,0,14,320,420,'2/17',9),
('PAK','Usman Khan','wicketkeeper','Right-hand bat',NULL,'1995-10-05',false, 14,13,290,190,60,1,0,0,0,0,'-',8),
('PAK','Iftikhar Ahmed','all-rounder','Right-hand bat','Right-arm offbreak','1990-09-03',false, 26,23,450,300,60,2,0,10,240,320,'2/22',7),
('PAK','Shadab Khan','all-rounder','Right-hand bat','Right-arm legbreak','1998-10-04',false, 38,25,330,230,40,0,0,42,780,910,'4/8',12),
('PAK','Shaheen Shah Afridi','bowler','Left-hand bat','Left-arm fast','2000-04-06',false, 36,10,90,70,20,0,0,52,780,960,'4/22',6),
('PAK','Haris Rauf','bowler','Right-hand bat','Right-arm fast','1993-11-07',false, 32,5,25,20,9,0,0,45,690,900,'4/18',5),
('PAK','Naseem Shah','bowler','Right-hand bat','Right-arm fast','2003-02-15',false, 22,6,40,32,15,0,0,26,420,540,'3/18',4),
('PAK','Abrar Ahmed','bowler','Right-hand bat','Right-arm legbreak','1998-10-04',false, 18,3,6,8,3,0,0,24,390,450,'4/26',3),
-- NEW ZEALAND
('NZ','Devon Conway','batter','Left-hand bat',NULL,'1991-07-08',false, 24,23,610,450,92,4,0,0,0,0,'-',9),
('NZ','Finn Allen','batter','Right-hand bat',NULL,'1999-04-22',false, 28,27,780,440,137,4,1,0,0,0,'-',10),
('NZ','Kane Williamson','batter','Right-hand bat',NULL,'1990-08-08',false, 26,25,640,470,73,4,0,0,0,0,'-',12),
('NZ','Daryl Mitchell','all-rounder','Right-hand bat','Right-arm fast-medium','1991-05-20',false, 33,31,780,540,72,4,0,12,270,370,'2/19',13),
('NZ','Glenn Phillips','all-rounder','Right-hand bat','Right-arm offbreak','1996-12-06',false, 36,33,830,540,104,5,1,14,300,400,'3/23',24),
('NZ','Mark Chapman','batter','Left-hand bat','Left-arm orthodox','1994-06-27',false, 30,28,650,440,84,3,0,4,110,150,'1/17',9),
('NZ','Rachin Ravindra','all-rounder','Left-hand bat','Left-arm orthodox','1999-11-18',false, 20,18,420,290,68,2,0,6,150,200,'2/23',6),
('NZ','Mitchell Santner','all-rounder','Left-hand bat','Left-arm orthodox','1992-02-05',true, 40,24,290,220,37,0,0,46,900,990,'4/11',14),
('NZ','Lockie Ferguson','bowler','Right-hand bat','Right-arm fast','1991-06-13',false, 26,5,18,16,8,0,0,34,540,690,'5/21',4),
('NZ','Tim Southee','bowler','Right-hand bat','Right-arm fast-medium','1988-12-11',false, 28,8,60,45,18,0,0,33,540,730,'3/17',6),
('NZ','Matt Henry','bowler','Right-hand bat','Right-arm fast-medium','1991-12-14',false, 20,4,15,14,7,0,0,26,420,540,'3/20',4),
('NZ','Ish Sodhi','bowler','Right-hand bat','Right-arm legbreak','1992-10-31',false, 30,5,20,22,8,0,0,36,630,760,'4/28',5);

INSERT INTO public.players (team_id, full_name, country, role, batting_style, bowling_style, dob, is_captain)
SELECT t.id, s.name, t.country, s.role, s.bat, s.bowl, s.dob, s.capt
FROM seed_p s JOIN public.teams t ON t.short_name = s.team;

-- last 3 years record
INSERT INTO public.player_stats (player_id, span, matches, innings, runs, balls_faced, high_score,
  batting_avg, strike_rate, fifties, hundreds, wickets, balls_bowled, runs_conceded, economy, bowling_avg, best_bowling, catches)
SELECT p.id, 'last_3y', s.mat, s.inns, s.runs, s.bf, s.hs,
  CASE WHEN s.inns > 0 THEN ROUND(s.runs::numeric / GREATEST(s.inns - GREATEST(s.inns/6,1), 1), 2) ELSE 0 END,
  CASE WHEN s.bf > 0 THEN ROUND(s.runs::numeric * 100 / s.bf, 2) ELSE 0 END,
  s.f50, s.f100, s.wkts, s.bb, s.rc,
  CASE WHEN s.bb > 0 THEN ROUND(s.rc::numeric * 6 / s.bb, 2) ELSE 0 END,
  CASE WHEN s.wkts > 0 THEN ROUND(s.rc::numeric / s.wkts, 2) ELSE 0 END,
  s.best, s.ct
FROM seed_p s
JOIN public.teams t ON t.short_name = s.team
JOIN public.players p ON p.full_name = s.name AND p.team_id = t.id;

-- career record (last 3 years plus prior international career, scaled by age)
INSERT INTO public.player_stats (player_id, span, matches, innings, runs, balls_faced, high_score,
  batting_avg, strike_rate, fifties, hundreds, wickets, balls_bowled, runs_conceded, economy, bowling_avg, best_bowling, catches)
SELECT p.id, 'career',
  ROUND(s.mat * f)::int, ROUND(s.inns * f)::int, ROUND(s.runs * f)::int, ROUND(s.bf * f)::int, s.hs,
  CASE WHEN s.inns > 0 THEN ROUND(s.runs::numeric / GREATEST(s.inns - GREATEST(s.inns/6,1), 1), 2) ELSE 0 END,
  CASE WHEN s.bf > 0 THEN ROUND(s.runs::numeric * 100 / s.bf, 2) ELSE 0 END,
  ROUND(s.f50 * f)::int, ROUND(s.f100 * f)::int,
  ROUND(s.wkts * f)::int, ROUND(s.bb * f)::int, ROUND(s.rc * f)::int,
  CASE WHEN s.bb > 0 THEN ROUND(s.rc::numeric * 6 / s.bb, 2) ELSE 0 END,
  CASE WHEN s.wkts > 0 THEN ROUND(s.rc::numeric / s.wkts, 2) ELSE 0 END,
  s.best, ROUND(s.ct * f)::int
FROM seed_p s
JOIN public.teams t ON t.short_name = s.team
JOIN public.players p ON p.full_name = s.name AND p.team_id = t.id
CROSS JOIN LATERAL (SELECT 1 + LEAST(GREATEST(EXTRACT(YEAR FROM age(s.dob))::numeric - 24, 0) * 0.16, 1.6) AS f) k;

-- phase-wise batting breakdown derived from each player's real aggregate strike rate
INSERT INTO public.player_phase_stats (player_id, phase, vs_type, runs, balls, strike_rate, dismissals)
SELECT p.id, ph.phase, vs.vs_type,
  GREATEST(ROUND(s.runs * ph.share * vs.share)::int, 0),
  GREATEST(ROUND(s.bf * ph.share * vs.share / ph.sr_mod / vs.sr_mod)::int, 1),
  ROUND(CASE WHEN s.bf > 0 THEN (s.runs::numeric * 100 / s.bf) * ph.sr_mod * vs.sr_mod ELSE 0 END, 2),
  GREATEST(ROUND(s.inns * ph.share * vs.share * 0.75)::int, 0)
FROM seed_p s
JOIN public.teams t ON t.short_name = s.team
JOIN public.players p ON p.full_name = s.name AND p.team_id = t.id
CROSS JOIN (VALUES ('powerplay',0.30,0.92),('middle',0.45,0.95),('death',0.25,1.28)) AS ph(phase, share, sr_mod)
CROSS JOIN (VALUES ('pace',0.62,1.04),('spin',0.38,0.94)) AS vs(vs_type, share, sr_mod)
WHERE s.bf > 30;