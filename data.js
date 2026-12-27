/* =========================================================================
   GRIDIRON LEGENDS — STATIC DATA (data.js)
   Edit players, packs, variants, events, recipes, trophies, and trivia here.
   ========================================================================= */

const PLAYERS = [
      { id: 'brady', name: 'Tom Brady', num: 12, pos: 'QB', team: 'NE / TB', era: 'G.O.A.T.', ovr: 99, rarity: 'goat', c1: '#002244', c2: '#C60C30', stats: [['SPD',76],['PWR',94],['IQ',99],['CLU',99]], bio: '7-time Super Bowl champion and 5-time Super Bowl MVP. The undisputed gold standard of championship football.' },
      { id: 'rice', name: 'Jerry Rice', num: 80, pos: 'WR', team: 'SF', era: 'G.O.A.T.', ovr: 99, rarity: 'goat', c1: '#AA0000', c2: '#B3995D', stats: [['SPD',94],['PWR',88],['IQ',99],['CLU',99]], bio: 'All-time leader in receptions, receiving yards, and receiving TDs. Pure route-running perfection.' },
      { id: 'lt', name: 'Lawrence Taylor', num: 56, pos: 'DEF', team: 'NYG', era: 'G.O.A.T.', ovr: 99, rarity: 'goat', c1: '#0B2265', c2: '#A71930', stats: [['SPD',95],['PWR',99],['IQ',96],['CLU',98]], bio: 'Changed defense forever and won unanimous NFL MVP in 1986 as an unstoppable edge force.' },
      { id: 'mahomes', name: 'Patrick Mahomes', num: 15, pos: 'QB', team: 'KC', era: '2026', ovr: 98, rarity: 'goat', c1: '#E31837', c2: '#FFB81C', stats: [['SPD',89],['PWR',96],['IQ',98],['CLU',99]], bio: 'Three-time Super Bowl MVP dazzling with no-look passes, improvisation, and relentless postseason poise.' },
      { id: 'brown', name: 'Jim Brown', num: 32, pos: 'RB', team: 'CLE', era: 'G.O.A.T.', ovr: 98, rarity: 'goat', c1: '#311D00', c2: '#FF3C00', stats: [['SPD',96],['PWR',99],['IQ',95],['CLU',97]], bio: 'Three-time MVP who led the NFL in rushing in 8 of 9 seasons, averaging over 104 yards per game.' },
      { id: 'reggie', name: 'Reggie White', num: 92, pos: 'DEF', team: 'PHI / GB', era: 'G.O.A.T.', ovr: 98, rarity: 'goat', c1: '#203731', c2: '#FFB612', stats: [['SPD',88],['PWR',99],['IQ',96],['CLU',97]], bio: 'The Minister of Defense racked up 198 career sacks with his iconic hump move.' },
      { id: 'peyton', name: 'Peyton Manning', num: 18, pos: 'QB', team: 'IND / DEN', era: 'G.O.A.T.', ovr: 97, rarity: 'goat', c1: '#002C5F', c2: '#A2AAAD', stats: [['SPD',71],['PWR',93],['IQ',99],['CLU',97]], bio: 'Record 5-time NFL MVP and master tactician whose pre-snap genius transformed offenses.' },
      { id: 'montana', name: 'Joe Montana', num: 16, pos: 'QB', team: 'SF', era: 'G.O.A.T.', ovr: 97, rarity: 'goat', c1: '#AA0000', c2: '#B3995D', stats: [['SPD',83],['PWR',89],['IQ',98],['CLU',99]], bio: 'Joe Cool finished 4-0 in Super Bowls with zero interceptions and legendary clutch drives.' },
      { id: 'barry', name: 'Barry Sanders', num: 20, pos: 'RB', team: 'DET', era: 'G.O.A.T.', ovr: 97, rarity: 'goat', c1: '#0076B6', c2: '#B0B7BC', stats: [['SPD',98],['PWR',82],['IQ',95],['CLU',97]], bio: 'The most elusive ball carrier ever, leaving defenders grasping at air with impossible cuts.' },
      { id: 'moss', name: 'Randy Moss', num: 84, pos: 'WR', team: 'MIN / NE', era: 'G.O.A.T.', ovr: 97, rarity: 'goat', c1: '#4F2683', c2: '#FFC62F', stats: [['SPD',99],['PWR',88],['IQ',92],['CLU',97]], bio: 'Unstoppable deep threat who set the single-season TD catch record (23) in 2007.' },
      { id: 'deion', name: 'Deion Sanders', num: 21, pos: 'DEF', team: 'DAL / SF', era: 'LEGEND', ovr: 96, rarity: 'legend', c1: '#041E42', c2: '#869397', stats: [['SPD',99],['PWR',79],['IQ',95],['CLU',96]], bio: 'Prime Time locked down half the field and turned every pick into a house call.' },
      { id: 'adonald', name: 'Aaron Donald', num: 99, pos: 'DEF', team: 'LAR', era: 'LEGEND', ovr: 96, rarity: 'legend', c1: '#003594', c2: '#FFA300', stats: [['SPD',90],['PWR',99],['IQ',96],['CLU',96]], bio: 'Three-time Defensive Player of the Year who blew up plays from the interior.' },
      { id: 'raylewis', name: 'Ray Lewis', num: 52, pos: 'DEF', team: 'BAL', era: 'LEGEND', ovr: 95, rarity: 'legend', c1: '#241773', c2: '#9E7C0C', stats: [['SPD',89],['PWR',96],['IQ',98],['CLU',97]], bio: 'Two-time DPOY and Super Bowl MVP whose intensity anchored Baltimore\'s dynasty defense.' },
      { id: 'megatron', name: 'Calvin Johnson', num: 81, pos: 'WR', team: 'DET', era: 'LEGEND', ovr: 95, rarity: 'legend', c1: '#0076B6', c2: '#B0B7BC', stats: [['SPD',96],['PWR',95],['IQ',90],['CLU',95]], bio: 'Megatron posted an NFL-record 1,964 receiving yards in 2012 with video-game size and speed.' },
      { id: 'rodgers', name: 'Aaron Rodgers', num: 12, pos: 'QB', team: 'GB / NYJ', era: 'LEGEND', ovr: 95, rarity: 'legend', c1: '#203731', c2: '#FFB612', stats: [['SPD',84],['PWR',95],['IQ',97],['CLU',96]], bio: 'Four-time MVP famous for effortless flick-of-the-wrist lasers and Hail Mary magic.' },
      { id: 'payton', name: 'Walter Payton', num: 34, pos: 'RB', team: 'CHI', era: 'LEGEND', ovr: 95, rarity: 'legend', c1: '#0B162A', c2: '#C83803', stats: [['SPD',93],['PWR',95],['IQ',96],['CLU',96]], bio: 'Sweetness blended power, grace, and fearless blocking into a timeless Bears legacy.' },
      { id: 'emmitt', name: 'Emmitt Smith', num: 22, pos: 'RB', team: 'DAL', era: 'LEGEND', ovr: 94, rarity: 'legend', c1: '#041E42', c2: '#869397', stats: [['SPD',90],['PWR',92],['IQ',97],['CLU',97]], bio: 'The NFL\'s all-time rushing leader (18,355 yards) with three Super Bowl rings.' },
      { id: 'jjefferson', name: 'Justin Jefferson', num: 18, pos: 'WR', team: 'MIN', era: '2026', ovr: 95, rarity: 'legend', c1: '#4F2683', c2: '#FFC62F', stats: [['SPD',94],['PWR',85],['IQ',96],['CLU',96]], bio: 'Premier route technician shattering early-career receiving records every season.' },
      { id: 'lamar', name: 'Lamar Jackson', num: 8, pos: 'QB', team: 'BAL', era: '2026', ovr: 95, rarity: 'legend', c1: '#241773', c2: '#9E7C0C', stats: [['SPD',98],['PWR',86],['IQ',94],['CLU',95]], bio: 'Multi-time MVP dual-threat superstar who forces impossible choices on every snap.' },
      { id: 'jallen', name: 'Josh Allen', num: 17, pos: 'QB', team: 'BUF', era: '2026', ovr: 94, rarity: 'legend', c1: '#00338D', c2: '#C60C30', stats: [['SPD',89],['PWR',96],['IQ',92],['CLU',94]], bio: 'Rocket-armed franchise quarterback who hurdles defenders and fires 65-yard strikes.' },
      { id: 'kelce', name: 'Travis Kelce', num: 87, pos: 'TE', team: 'KC', era: '2026', ovr: 94, rarity: 'legend', c1: '#E31837', c2: '#FFB81C', stats: [['SPD',86],['PWR',90],['IQ',97],['CLU',96]], bio: 'Dominant playoff tight end with unmatched zone-beating instincts.' },
      { id: 'tyreek', name: 'Tyreek Hill', num: 10, pos: 'WR', team: 'MIA', era: '2026', ovr: 93, rarity: 'legend', c1: '#008E97', c2: '#FC4C02', stats: [['SPD',99],['PWR',78],['IQ',90],['CLU',92]], bio: 'The Cheetah brings world-class track speed that stretches defenses vertically.' },
      { id: 'cmc', name: 'Christian McCaffrey', num: 23, pos: 'RB', team: 'SF', era: '2026', ovr: 93, rarity: 'legend', c1: '#AA0000', c2: '#B3995D', stats: [['SPD',92],['PWR',87],['IQ',95],['CLU',93]], bio: 'Complete dual-threat back dominating between the tackles and out of the slot.' },
      { id: 'tjwatt', name: 'T.J. Watt', num: 90, pos: 'DEF', team: 'PIT', era: '2026', ovr: 93, rarity: 'legend', c1: '#101820', c2: '#FFB612', stats: [['SPD',90],['PWR',95],['IQ',94],['CLU',95]], bio: 'Relentless edge wrecker with a knack for game-sealing strip-sacks.' },
      { id: 'henry', name: 'Derrick Henry', num: 22, pos: 'RB', team: 'BAL', era: '2026', ovr: 91, rarity: 'epic', c1: '#241773', c2: '#9E7C0C', stats: [['SPD',91],['PWR',98],['IQ',88],['CLU',90]], bio: 'King Henry punishes defenders with a trademark stiff-arm and breakaway speed.' },
      { id: 'garrett', name: 'Myles Garrett', num: 95, pos: 'DEF', team: 'CLE', era: '2026', ovr: 91, rarity: 'epic', c1: '#311D00', c2: '#FF3C00', stats: [['SPD',91],['PWR',97],['IQ',89],['CLU',91]], bio: 'Freakish edge athlete capable of bending past any offensive tackle.' },
      { id: 'chase', name: "Ja'Marr Chase", num: 1, pos: 'WR', team: 'CIN', era: '2026', ovr: 91, rarity: 'epic', c1: '#FB4F14', c2: '#000000', stats: [['SPD',95],['PWR',89],['IQ',90],['CLU',92]], bio: 'Explosive YAC star who turns short slants into 70-yard touchdowns.' },
      { id: 'burrow', name: 'Joe Burrow', num: 9, pos: 'QB', team: 'CIN', era: '2026', ovr: 90, rarity: 'epic', c1: '#FB4F14', c2: '#000000', stats: [['SPD',80],['PWR',86],['IQ',95],['CLU',94]], bio: 'Surgical pocket passer with icy composure on crucial third downs.' },
      { id: 'lamb', name: 'CeeDee Lamb', num: 88, pos: 'WR', team: 'DAL', era: '2026', ovr: 90, rarity: 'epic', c1: '#041E42', c2: '#869397', stats: [['SPD',92],['PWR',83],['IQ',91],['CLU',90]], bio: 'Dynamic WR1 who wins from the slot or outside with smooth body control.' },
      { id: 'saquon', name: 'Saquon Barkley', num: 26, pos: 'RB', team: 'PHI', era: '2026', ovr: 90, rarity: 'epic', c1: '#004C54', c2: '#A5ACAF', stats: [['SPD',95],['PWR',91],['IQ',88],['CLU',90]], bio: 'Highlight-reel runner with reverse hurdles and home-run explosiveness.' },
      { id: 'kittle', name: 'George Kittle', num: 85, pos: 'TE', team: 'SF', era: '2026', ovr: 90, rarity: 'epic', c1: '#AA0000', c2: '#B3995D', stats: [['SPD',88],['PWR',94],['IQ',90],['CLU',89]], bio: 'Tone-setting tight end who blocks like a lineman and runs like a truck.' },
      { id: 'parsons', name: 'Micah Parsons', num: 11, pos: 'DEF', team: 'DAL', era: '2026', ovr: 90, rarity: 'epic', c1: '#041E42', c2: '#869397', stats: [['SPD',95],['PWR',90],['IQ',90],['CLU',90]], bio: 'Blazing first step with the versatility to rush from anywhere on the front.' },
      { id: 'hurts', name: 'Jalen Hurts', num: 1, pos: 'QB', team: 'PHI', era: '2026', ovr: 89, rarity: 'epic', c1: '#004C54', c2: '#A5ACAF', stats: [['SPD',90],['PWR',89],['IQ',88],['CLU',92]], bio: 'Poised dual-threat leader known for deep moonballs and short-yardage power.' },
      { id: 'sauce', name: 'Sauce Gardner', num: 1, pos: 'DEF', team: 'NYJ', era: '2026', ovr: 89, rarity: 'epic', c1: '#125740', c2: '#FFFFFF', stats: [['SPD',93],['PWR',78],['IQ',91],['CLU',90]], bio: 'Long-armed lockdown corner who rarely allows separation downfield.' },
      { id: 'warner', name: 'Fred Warner', num: 54, pos: 'DEF', team: 'SF', era: '2026', ovr: 89, rarity: 'epic', c1: '#AA0000', c2: '#B3995D', stats: [['SPD',88],['PWR',87],['IQ',96],['CLU',91]], bio: 'Gold standard middle linebacker who erases seams and rallies to the ball.' },
      { id: 'amonra', name: 'Amon-Ra St. Brown', num: 14, pos: 'WR', team: 'DET', era: '2026', ovr: 88, rarity: 'epic', c1: '#0076B6', c2: '#B0B7BC', stats: [['SPD',88],['PWR',82],['IQ',92],['CLU',91]], bio: 'Sun God delivers clutch third-down catches week after week.' },
      { id: 'stroud', name: 'C.J. Stroud', num: 7, pos: 'QB', team: 'HOU', era: '2026', ovr: 86, rarity: 'rare', c1: '#03202F', c2: '#A71930', stats: [['SPD',79],['PWR',85],['IQ',88],['CLU',86]], bio: 'Rising franchise passer with effortless layered throws to all levels.' },
      { id: 'jayden', name: 'Jayden Daniels', num: 5, pos: 'QB', team: 'WAS', era: '2026', ovr: 86, rarity: 'rare', c1: '#5A1414', c2: '#FFB612', stats: [['SPD',94],['PWR',79],['IQ',86],['CLU',88]], bio: 'Electric dual-threat phenom tearing up defenses with poise and speed.' },
      { id: 'bijan', name: 'Bijan Robinson', num: 7, pos: 'RB', team: 'ATL', era: '2026', ovr: 86, rarity: 'rare', c1: '#A71930', c2: '#000000', stats: [['SPD',91],['PWR',84],['IQ',86],['CLU',85]], bio: 'Smooth, sudden runner who makes defenders miss in a phone booth.' },
      { id: 'puka', name: 'Puka Nacua', num: 17, pos: 'WR', team: 'LAR', era: '2026', ovr: 86, rarity: 'rare', c1: '#003594', c2: '#FFA300', stats: [['SPD',86],['PWR',84],['IQ',87],['CLU',86]], bio: 'Fearless receiver who smashed rookie reception and yardage records.' },
      { id: 'bowers', name: 'Brock Bowers', num: 89, pos: 'TE', team: 'LV', era: '2026', ovr: 85, rarity: 'rare', c1: '#000000', c2: '#A5ACAF', stats: [['SPD',87],['PWR',83],['IQ',85],['CLU',85]], bio: 'Explosive tight end who moves like a wideout after the catch.' },
      { id: 'ajbrown', name: 'A.J. Brown', num: 11, pos: 'WR', team: 'PHI', era: '2026', ovr: 85, rarity: 'rare', c1: '#004C54', c2: '#A5ACAF', stats: [['SPD',89],['PWR',91],['IQ',84],['CLU',86]], bio: 'Physical alpha receiver who dominates contested catches over the middle.' },
      { id: 'bosa', name: 'Nick Bosa', num: 97, pos: 'DEF', team: 'SF', era: '2026', ovr: 85, rarity: 'rare', c1: '#AA0000', c2: '#B3995D', stats: [['SPD',84],['PWR',91],['IQ',89],['CLU',85]], bio: 'Edge technician with relentless hand-fighting and nonstop motor.' },
      { id: 'surtain', name: 'Patrick Surtain II', num: 2, pos: 'DEF', team: 'DEN', era: '2026', ovr: 85, rarity: 'rare', c1: '#FB4F14', c2: '#002244', stats: [['SPD',89],['PWR',76],['IQ',89],['CLU',86]], bio: 'Patient shadow corner who thrives in press-man coverage.' },
      { id: 'dak', name: 'Dak Prescott', num: 4, pos: 'QB', team: 'DAL', era: '2026', ovr: 79, rarity: 'common', c1: '#041E42', c2: '#869397', stats: [['SPD',74],['PWR',80],['IQ',83],['CLU',78]], bio: 'Veteran pocket passer and steady leader for America\'s Team.' },
      { id: 'baker', name: 'Baker Mayfield', num: 6, pos: 'QB', team: 'TB', era: '2026', ovr: 78, rarity: 'common', c1: '#D50A0A', c2: '#34302B', stats: [['SPD',73],['PWR',78],['IQ',79],['CLU',82]], bio: 'Fiery competitor delivering big throws in Tampa Bay.' },
      { id: 'gibbs', name: 'Jahmyr Gibbs', num: 26, pos: 'RB', team: 'DET', era: '2026', ovr: 79, rarity: 'common', c1: '#0076B6', c2: '#B0B7BC', stats: [['SPD',93],['PWR',70],['IQ',79],['CLU',80]], bio: 'Jet-fast change-of-pace back built for explosive outside runs.' },
      { id: 'london', name: 'Drake London', num: 5, pos: 'WR', team: 'ATL', era: '2026', ovr: 77, rarity: 'common', c1: '#A71930', c2: '#000000', stats: [['SPD',80],['PWR',82],['IQ',77],['CLU',79]], bio: 'Big-bodied target who shields defenders in the red zone.' },
      { id: 'wilson', name: 'Garrett Wilson', num: 5, pos: 'WR', team: 'NYJ', era: '2026', ovr: 78, rarity: 'common', c1: '#125740', c2: '#FFFFFF', stats: [['SPD',86],['PWR',73],['IQ',81],['CLU',80]], bio: 'Dynamic young receiver with crisp breaks and body control.' },
      { id: 'laporta', name: 'Sam LaPorta', num: 87, pos: 'TE', team: 'DET', era: '2026', ovr: 78, rarity: 'common', c1: '#0076B6', c2: '#B0B7BC', stats: [['SPD',80],['PWR',76],['IQ',81],['CLU',79]], bio: 'Reliable chain-mover over the middle with strong hands.' },
      { id: 'njoku', name: 'David Njoku', num: 85, pos: 'TE', team: 'CLE', era: '2026', ovr: 75, rarity: 'common', c1: '#311D00', c2: '#FF3C00', stats: [['SPD',80],['PWR',84],['IQ',74],['CLU',75]], bio: 'Athletic tight end who powers through arm tackles.' },
      { id: 'crosby', name: 'Maxx Crosby', num: 98, pos: 'DEF', team: 'LV', era: '2026', ovr: 79, rarity: 'common', c1: '#000000', c2: '#A5ACAF', stats: [['SPD',80],['PWR',82],['IQ',81],['CLU',80]], bio: 'Mad Maxx brings nonstop intensity every defensive snap.' },
      { id: 'gronk', name: 'Rob Gronkowski', num: 87, pos: 'TE', team: 'NE / TB', era: 'G.O.A.T.', ovr: 97, rarity: 'goat', c1: '#002244', c2: '#C60C30', stats: [['SPD',84],['PWR',99],['IQ',92],['CLU',97]], bio: '4-time Super Bowl champ and unstoppable red-zone titan with legendary Gronk Spikes.' },
      { id: 'reed', name: 'Ed Reed', num: 20, pos: 'DEF', team: 'BAL', era: 'G.O.A.T.', ovr: 97, rarity: 'goat', c1: '#241773', c2: '#9E7C0C', stats: [['SPD',94],['PWR',82],['IQ',99],['CLU',98]], bio: 'Ball-hawking safety who baited quarterbacks into iconic interception returns.' },
      { id: 'tony', name: 'Tony Gonzalez', num: 88, pos: 'TE', team: 'KC / ATL', era: 'LEGEND', ovr: 95, rarity: 'legend', c1: '#E31837', c2: '#FFB81C', stats: [['SPD',85],['PWR',91],['IQ',96],['CLU',95]], bio: 'Redefined the tight end position with 1,325 career catches and Hall of Fame durability.' },
      { id: 'favre', name: 'Brett Favre', num: 4, pos: 'QB', team: 'GB', era: 'LEGEND', ovr: 94, rarity: 'legend', c1: '#203731', c2: '#FFB612', stats: [['SPD',77],['PWR',97],['IQ',91],['CLU',95]], bio: 'Three-time MVP gunslinger famous for ironman toughness and rocket throws.' },
      { id: 'fitz', name: 'Larry Fitzgerald', num: 11, pos: 'WR', team: 'ARI', era: 'LEGEND', ovr: 94, rarity: 'legend', c1: '#97233F', c2: '#000000', stats: [['SPD',89],['PWR',90],['IQ',96],['CLU',97]], bio: 'All-time great hands — more career tackles than dropped passes.' },
      { id: 'polamalu', name: 'Troy Polamalu', num: 43, pos: 'DEF', team: 'PIT', era: 'LEGEND', ovr: 94, rarity: 'legend', c1: '#101820', c2: '#FFB612', stats: [['SPD',92],['PWR',90],['IQ',95],['CLU',96]], bio: 'Fearless leaping safety who timed snap counts like a magician.' },
      { id: 'lt21', name: 'LaDainian Tomlinson', num: 21, pos: 'RB', team: 'SD', era: 'LEGEND', ovr: 95, rarity: 'legend', c1: '#0080C6', c2: '#FFC20E', stats: [['SPD',94],['PWR',90],['IQ',96],['CLU',95]], bio: 'MVP running back who scored an NFL-record 31 touchdowns in 2006.' },
      { id: 'ap', name: 'Adrian Peterson', num: 28, pos: 'RB', team: 'MIN', era: 'LEGEND', ovr: 94, rarity: 'legend', c1: '#4F2683', c2: '#FFC62F', stats: [['SPD',95],['PWR',97],['IQ',89],['CLU',93]], bio: 'All Day powered through defenders on his way to a 2,097-yard MVP season.' },
      { id: 'brees', name: 'Drew Brees', num: 9, pos: 'QB', team: 'NO', era: 'LEGEND', ovr: 95, rarity: 'legend', c1: '#D3BC8D', c2: '#101820', stats: [['SPD',74],['PWR',89],['IQ',98],['CLU',97]], bio: 'Pinpoint accuracy master and Super Bowl XLIV MVP for New Orleans.' },
      { id: 'evans', name: 'Mike Evans', num: 13, pos: 'WR', team: 'TB', era: '2026', ovr: 89, rarity: 'epic', c1: '#D50A0A', c2: '#34302B', stats: [['SPD',86],['PWR',92],['IQ',89],['CLU',91]], bio: 'Mr. 1,000 Yards — towering jump-ball threat and Super Bowl champion.' },
      { id: 'joshjacobs', name: 'Josh Jacobs', num: 8, pos: 'RB', team: 'GB', era: '2026', ovr: 88, rarity: 'epic', c1: '#203731', c2: '#FFB612', stats: [['SPD',88],['PWR',91],['IQ',86],['CLU',88]], bio: 'Physical downhill runner who racks up yards after contact.' },
      { id: 'marv', name: 'Marvin Harrison Jr.', num: 18, pos: 'WR', team: 'ARI', era: '2026', ovr: 86, rarity: 'rare', c1: '#97233F', c2: '#000000', stats: [['SPD',90],['PWR',82],['IQ',86],['CLU',85]], bio: 'Smooth route runner carrying on a Hall of Fame receiver legacy.' },
      { id: 'caleb', name: 'Caleb Williams', num: 18, pos: 'QB', team: 'CHI', era: '2026', ovr: 85, rarity: 'rare', c1: '#0B162A', c2: '#C83803', stats: [['SPD',87],['PWR',86],['IQ',84],['CLU',86]], bio: 'Creative playmaker who thrives off-script with arm talent.' },
      { id: 'kyren', name: 'Kyren Williams', num: 23, pos: 'RB', team: 'LAR', era: '2026', ovr: 85, rarity: 'rare', c1: '#003594', c2: '#FFA300', stats: [['SPD',86],['PWR',82],['IQ',88],['CLU',87]], bio: 'Patient runner with great vision and a nose for the end zone.' },
      { id: 'andrews', name: 'Mark Andrews', num: 89, pos: 'TE', team: 'BAL', era: '2026', ovr: 86, rarity: 'rare', c1: '#241773', c2: '#9E7C0C', stats: [['SPD',82],['PWR',87],['IQ',88],['CLU',87]], bio: 'Go-to red-zone target with reliable hands in tight windows.' },
      { id: 'herbert', name: 'Justin Herbert', num: 10, pos: 'QB', team: 'LAC', era: '2026', ovr: 88, rarity: 'epic', c1: '#0080C6', c2: '#FFC20E', stats: [['SPD',83],['PWR',93],['IQ',89],['CLU',87]], bio: 'Huge arm talent firing lasers across the field under pressure.' },
      { id: 'kyleh', name: 'Kyle Hamilton', num: 14, pos: 'DEF', team: 'BAL', era: '2026', ovr: 89, rarity: 'epic', c1: '#241773', c2: '#9E7C0C', stats: [['SPD',89],['PWR',88],['IQ',92],['CLU',89]], bio: 'Versatile chess-piece safety who covers tight ends and blitzes the edge.' },
      { id: 'bo_nix', name: 'Bo Nix', num: 10, pos: 'QB', team: 'DEN', era: '2026', ovr: 79, rarity: 'common', c1: '#FB4F14', c2: '#002244', stats: [['SPD',81],['PWR',77],['IQ',80],['CLU',79]], bio: 'Smart, mobile young quarterback keeping drives alive.' },
      { id: 'bruce', name: 'Bruce Smith', num: 78, pos: 'DEF', team: 'BUF', era: 'G.O.A.T.', ovr: 97, rarity: 'goat', c1: '#00338D', c2: '#C60C30', stats: [['SPD',88],['PWR',98],['IQ',95],['CLU',97]], bio: 'NFL all-time sack leader with 200 career sacks and relentless edge dominance.' },
      { id: 'woodson', name: 'Charles Woodson', num: 24, pos: 'DEF', team: 'OAK / GB', era: 'LEGEND', ovr: 95, rarity: 'legend', c1: '#000000', c2: '#A5ACAF', stats: [['SPD',94],['PWR',82],['IQ',97],['CLU',96]], bio: 'Heisman winner and Super Bowl champ who terrorized quarterbacks for 18 seasons.' },
      { id: 'elway', name: 'John Elway', num: 7, pos: 'QB', team: 'DEN', era: 'LEGEND', ovr: 95, rarity: 'legend', c1: '#FB4F14', c2: '#002244', stats: [['SPD',84],['PWR',96],['IQ',95],['CLU',98]], bio: 'Rocket-armed legend famous for "The Drive" and back-to-back Super Bowl titles.' },
      { id: 'marino', name: 'Dan Marino', num: 13, pos: 'QB', team: 'MIA', era: 'LEGEND', ovr: 95, rarity: 'legend', c1: '#008E97', c2: '#FC4C02', stats: [['SPD',75],['PWR',97],['IQ',96],['CLU',94]], bio: 'Quickest release in NFL history — shattered passing records with 5,084 yards in 1984.' },
      { id: 'steve_young', name: 'Steve Young', num: 8, pos: 'QB', team: 'SF', era: 'LEGEND', ovr: 94, rarity: 'legend', c1: '#AA0000', c2: '#B3995D', stats: [['SPD',91],['PWR',88],['IQ',95],['CLU',95]], bio: 'Left-handed dual-threat Hall of Famer who threw 6 TDs in Super Bowl XXIX.' },
      { id: 'terrell', name: 'Terrell Owens', num: 81, pos: 'WR', team: 'SF / PHI', era: 'LEGEND', ovr: 94, rarity: 'legend', c1: '#AA0000', c2: '#B3995D', stats: [['SPD',93],['PWR',94],['IQ',90],['CLU',93]], bio: 'Fearless physical wideout who racked up over 15,900 receiving yards.' },
      { id: 'dickerson', name: 'Eric Dickerson', num: 29, pos: 'RB', team: 'LAR', era: 'LEGEND', ovr: 94, rarity: 'legend', c1: '#003594', c2: '#FFA300', stats: [['SPD',96],['PWR',91],['IQ',91],['CLU',93]], bio: 'Still holds the single-season NFL rushing record with 2,105 yards in 1984.' },
      { id: 'gates', name: 'Antonio Gates', num: 85, pos: 'TE', team: 'SD', era: 'LEGEND', ovr: 93, rarity: 'legend', c1: '#0080C6', c2: '#FFC20E', stats: [['SPD',83],['PWR',90],['IQ',95],['CLU',94]], bio: 'Former basketball star who became the all-time leader in TD catches by a tight end.' },
      { id: 'shannon', name: 'Shannon Sharpe', num: 84, pos: 'TE', team: 'DEN / BAL', era: 'LEGEND', ovr: 93, rarity: 'legend', c1: '#FB4F14', c2: '#002244', stats: [['SPD',85],['PWR',88],['IQ',94],['CLU',95]], bio: 'Three-time Super Bowl champion who pioneered the athletic receiving tight end.' },
      { id: 'kuechly', name: 'Luke Kuechly', num: 59, pos: 'DEF', team: 'CAR', era: 'LEGEND', ovr: 93, rarity: 'legend', c1: '#0085CA', c2: '#101820', stats: [['SPD',89],['PWR',87],['IQ',99],['CLU',94]], bio: 'Genius middle linebacker who diagnosed plays before the ball was even snapped.' },
      { id: 'diggs', name: 'Stefon Diggs', num: 1, pos: 'WR', team: 'HOU', era: '2026', ovr: 89, rarity: 'epic', c1: '#03202F', c2: '#A71930', stats: [['SPD',90],['PWR',80],['IQ',91],['CLU',92]], bio: 'Sharp route-runner famous for the Minneapolis Miracle walk-off touchdown.' },
      { id: 'nico', name: 'Nico Collins', num: 12, pos: 'WR', team: 'HOU', era: '2026', ovr: 89, rarity: 'epic', c1: '#03202F', c2: '#A71930', stats: [['SPD',90],['PWR',91],['IQ',88],['CLU',89]], bio: 'Big-bodied deep threat dominating downfield matchups in Houston.' },
      { id: 'devonta', name: 'DeVonta Smith', num: 6, pos: 'WR', team: 'PHI', era: '2026', ovr: 88, rarity: 'epic', c1: '#004C54', c2: '#A5ACAF', stats: [['SPD',91],['PWR',76],['IQ',90],['CLU',90]], bio: 'The Slim Reaper creates effortless separation with silky footwork.' },
      { id: 'breece', name: 'Breece Hall', num: 20, pos: 'RB', team: 'NYJ', era: '2026', ovr: 88, rarity: 'epic', c1: '#125740', c2: '#FFFFFF', stats: [['SPD',92],['PWR',85],['IQ',86],['CLU',86]], bio: 'Home-run hitting running back who excels as both runner and receiver.' },
      { id: 'hendrickson', name: 'Trey Hendrickson', num: 91, pos: 'DEF', team: 'CIN', era: '2026', ovr: 88, rarity: 'epic', c1: '#FB4F14', c2: '#000000', stats: [['SPD',86],['PWR',90],['IQ',89],['CLU',89]], bio: 'Nonstop motor edge rusher racking up double-digit sack seasons.' },
      { id: 'purdy', name: 'Brock Purdy', num: 13, pos: 'QB', team: 'SF', era: '2026', ovr: 86, rarity: 'rare', c1: '#AA0000', c2: '#B3995D', stats: [['SPD',79],['PWR',80],['IQ',90],['CLU',87]], bio: 'From Mr. Irrelevant to poised franchise quarterback leading San Francisco.' },
      { id: 'love', name: 'Jordan Love', num: 10, pos: 'QB', team: 'GB', era: '2026', ovr: 86, rarity: 'rare', c1: '#203731', c2: '#FFB612', stats: [['SPD',81],['PWR',89],['IQ',86],['CLU',86]], bio: 'Confident gunslinger keeping Green Bay\'s quarterback tradition alive.' },
      { id: 'mcbride', name: 'Trey McBride', num: 85, pos: 'TE', team: 'ARI', era: '2026', ovr: 85, rarity: 'rare', c1: '#97233F', c2: '#000000', stats: [['SPD',84],['PWR',85],['IQ',86],['CLU',86]], bio: 'Tough-nosed tight end who fights for extra yards on every catch.' },
      { id: 'achane', name: "De'Von Achane", num: 28, pos: 'RB', team: 'MIA', era: '2026', ovr: 79, rarity: 'common', c1: '#008E97', c2: '#FC4C02', stats: [['SPD',97],['PWR',67],['IQ',79],['CLU',80]], bio: 'Blazing track-speed running back who can score from anywhere on the field.' },
      { id: 'maye', name: 'Drake Maye', num: 10, pos: 'QB', team: 'NE', era: '2026', ovr: 78, rarity: 'common', c1: '#002244', c2: '#C60C30', stats: [['SPD',82],['PWR',84],['IQ',77],['CLU',77]], bio: 'Big-armed young passer bringing athleticism and upside to New England.' },
      { id: 'lott', name: 'Ronnie Lott', num: 42, pos: 'DEF', team: 'SF', era: 'G.O.A.T.', ovr: 97, rarity: 'goat', c1: '#AA0000', c2: '#B3995D', stats: [['SPD',91],['PWR',96],['IQ',98],['CLU',97]], bio: 'Fearless Hall of Fame safety and 4-time Super Bowl champ who set the tone for San Francisco.' },
      { id: 'bradshaw', name: 'Terry Bradshaw', num: 12, pos: 'QB', team: 'PIT', era: 'LEGEND', ovr: 94, rarity: 'legend', c1: '#101820', c2: '#FFB612', stats: [['SPD',76],['PWR',95],['IQ',91],['CLU',98]], bio: '4-time Super Bowl champion and 2-time Super Bowl MVP leading the 1970s Steelers dynasty.' },
      { id: 'rwoodson', name: 'Rod Woodson', num: 26, pos: 'DEF', team: 'PIT / BAL', era: 'LEGEND', ovr: 94, rarity: 'legend', c1: '#101820', c2: '#FFB612', stats: [['SPD',95],['PWR',83],['IQ',96],['CLU',95]], bio: 'Hall of Fame cornerback and safety with 71 career interceptions and 12 pick-sixes.' },
      { id: 'goff', name: 'Jared Goff', num: 16, pos: 'QB', team: 'DET', era: '2026', ovr: 86, rarity: 'rare', c1: '#0076B6', c2: '#B0B7BC', stats: [['SPD',72],['PWR',84],['IQ',90],['CLU',87]], bio: 'Accurate pocket passer guiding Detroit\'s high-powered offense.' },
      { id: 'kupp', name: 'Cooper Kupp', num: 10, pos: 'WR', team: 'LAR', era: '2026', ovr: 85, rarity: 'rare', c1: '#003594', c2: '#FFA300', stats: [['SPD',83],['PWR',78],['IQ',93],['CLU',90]], bio: 'Triple Crown winner and Super Bowl LVI MVP known for elite route precision.' },
      { id: 'btj', name: 'Brian Thomas Jr.', num: 7, pos: 'WR', team: 'JAX', era: '2026', ovr: 79, rarity: 'common', c1: '#006778', c2: '#D7A22A', stats: [['SPD',95],['PWR',80],['IQ',76],['CLU',78]], bio: 'Tall, blazing vertical threat taking the top off NFL defenses.' },
      { id: 'pollard', name: 'Tony Pollard', num: 20, pos: 'RB', team: 'TEN', era: '2026', ovr: 78, rarity: 'common', c1: '#0C2340', c2: '#4B92DB', stats: [['SPD',88],['PWR',76],['IQ',78],['CLU',77]], bio: 'Shifty, versatile back who creates big plays in open space.' },
      { id: 'ferguson', name: 'Jake Ferguson', num: 87, pos: 'TE', team: 'DAL', era: '2026', ovr: 77, rarity: 'common', c1: '#041E42', c2: '#869397', stats: [['SPD',78],['PWR',80],['IQ',79],['CLU',78]], bio: 'Tough-nosed tight end who hurdles defenders and secures key first downs.' },
      { id: 'wagner', name: 'Bobby Wagner', num: 54, pos: 'DEF', team: 'WAS', era: '2026', ovr: 79, rarity: 'common', c1: '#5A1414', c2: '#FFB612', stats: [['SPD',76],['PWR',84],['IQ',92],['CLU',82]], bio: 'Future Hall of Fame tackler and defensive captain.' },
      { id: 'kirk', name: 'Kirk Cousins', num: 18, pos: 'QB', team: 'ATL', era: '2026', ovr: 77, rarity: 'common', c1: '#A71930', c2: '#000000', stats: [['SPD',68],['PWR',80],['IQ',85],['CLU',76]], bio: 'Experienced veteran passer known for accurate play-action strikes.' },
      { id: 'aikman', name: 'Troy Aikman', num: 8, pos: 'QB', team: 'DAL', era: 'LEGEND', ovr: 93, rarity: 'legend', c1: '#041E42', c2: '#869397', stats: [['SPD',74],['PWR',88],['IQ',95],['CLU',97]], bio: '3-time Super Bowl champion quarterback who anchored the 1990s Cowboys dynasty.' },
      { id: 'irvin', name: 'Michael Irvin', num: 88, pos: 'WR', team: 'DAL', era: 'LEGEND', ovr: 93, rarity: 'legend', c1: '#041E42', c2: '#869397', stats: [['SPD',89],['PWR',91],['IQ',93],['CLU',95]], bio: 'The Playmaker dominated slant routes and big moments on three title teams.' },
      { id: 'singletary', name: 'Mike Singletary', num: 50, pos: 'DEF', team: 'CHI', era: 'LEGEND', ovr: 93, rarity: 'legend', c1: '#0B162A', c2: '#C83803', stats: [['SPD',84],['PWR',96],['IQ',96],['CLU',94]], bio: 'Heart and soul of the iconic 1985 Chicago Bears defense.' },
      { id: 'nabers', name: 'Malik Nabers', num: 1, pos: 'WR', team: 'NYG', era: '2026', ovr: 86, rarity: 'rare', c1: '#0B2265', c2: '#A71930', stats: [['SPD',94],['PWR',80],['IQ',84],['CLU',86]], bio: 'Electric young playmaker who breaks tackles in open space.' },
      { id: 'hutchinson', name: 'Aidan Hutchinson', num: 97, pos: 'DEF', team: 'DET', era: '2026', ovr: 88, rarity: 'epic', c1: '#0076B6', c2: '#B0B7BC', stats: [['SPD',86],['PWR',91],['IQ',89],['CLU',89]], bio: 'Relentless edge rusher powering Detroit\'s pass rush.' },
      { id: 'waddle', name: 'Jaylen Waddle', num: 17, pos: 'WR', team: 'MIA', era: '2026', ovr: 86, rarity: 'rare', c1: '#008E97', c2: '#FC4C02', stats: [['SPD',96],['PWR',74],['IQ',84],['CLU',85]], bio: 'Blazing slot weapon who turns short throws into track meets.' },
      { id: 'tua', name: 'Tua Tagovailoa', num: 1, pos: 'QB', team: 'MIA', era: '2026', ovr: 84, rarity: 'rare', c1: '#008E97', c2: '#FC4C02', stats: [['SPD',74],['PWR',79],['IQ',89],['CLU',83]], bio: 'Left-handed anticipation passer directing Miami\'s quick-strike offense.' },
      { id: 'mixon', name: 'Joe Mixon', num: 28, pos: 'RB', team: 'HOU', era: '2026', ovr: 79, rarity: 'common', c1: '#03202F', c2: '#A71930', stats: [['SPD',84],['PWR',82],['IQ',80],['CLU',79]], bio: 'Balanced veteran runner who finds tough yards between the tackles.' },
      { id: 'higgins', name: 'Tee Higgins', num: 5, pos: 'WR', team: 'CIN', era: '2026', ovr: 85, rarity: 'rare', c1: '#FB4F14', c2: '#000000', stats: [['SPD',86],['PWR',86],['IQ',85],['CLU',86]], bio: 'Big-framed receiver who specializes in contested catches.' },
      { id: 'roquan', name: 'Roquan Smith', num: 0, pos: 'DEF', team: 'BAL', era: '2026', ovr: 88, rarity: 'epic', c1: '#241773', c2: '#9E7C0C', stats: [['SPD',88],['PWR',88],['IQ',93],['CLU',89]], bio: 'Sideline-to-sideline tackling machine anchoring Baltimore\'s defense.' },
      { id: 'revis', name: 'Darrelle Revis', num: 24, pos: 'DEF', team: 'NYJ', era: 'LEGEND', ovr: 95, rarity: 'legend', c1: '#125740', c2: '#FFFFFF', stats: [['SPD',94],['PWR',80],['IQ',97],['CLU',95]], bio: 'Revis Island locked down the best wide receivers in football every Sunday.' },
      { id: 'seau', name: 'Junior Seau', num: 55, pos: 'DEF', team: 'SD', era: 'LEGEND', ovr: 94, rarity: 'legend', c1: '#0080C6', c2: '#FFC20E', stats: [['SPD',90],['PWR',93],['IQ',95],['CLU',94]], bio: '12-time Pro Bowler whose boundless energy defined the Chargers defense.' },
      { id: 'joegreene', name: 'Joe Greene', num: 75, pos: 'DEF', team: 'PIT', era: 'LEGEND', ovr: 96, rarity: 'legend', c1: '#101820', c2: '#FFB612', stats: [['SPD',86],['PWR',99],['IQ',95],['CLU',96]], bio: 'Mean Joe Greene anchored the legendary Steel Curtain and won 4 Super Bowls.' },
      { id: 'earl', name: 'Earl Campbell', num: 34, pos: 'RB', team: 'HOU', era: 'LEGEND', ovr: 94, rarity: 'legend', c1: '#4B92DB', c2: '#C8102E', stats: [['SPD',89],['PWR',99],['IQ',90],['CLU',93]], bio: 'The Tyler Rose ran straight through tacklers with Hall of Fame power.' },
      { id: 'mallen', name: 'Marcus Allen', num: 32, pos: 'RB', team: 'OAK', era: 'LEGEND', ovr: 93, rarity: 'legend', c1: '#000000', c2: '#A5ACAF', stats: [['SPD',91],['PWR',88],['IQ',95],['CLU',96]], bio: 'Super Bowl XVIII MVP famous for his reverse-field touchdown run.' },
      { id: 'kwarner', name: 'Kurt Warner', num: 13, pos: 'QB', team: 'STL', era: 'LEGEND', ovr: 93, rarity: 'legend', c1: '#003594', c2: '#FFA300', stats: [['SPD',71],['PWR',90],['IQ',97],['CLU',96]], bio: 'Two-time MVP who powered The Greatest Show on Turf to a Super Bowl title.' },
      { id: 'unitas', name: 'Johnny Unitas', num: 19, pos: 'QB', team: 'IND', era: 'G.O.A.T.', ovr: 97, rarity: 'goat', c1: '#002C5F', c2: '#FFFFFF', stats: [['SPD',72],['PWR',92],['IQ',99],['CLU',98]], bio: 'Pioneer of the modern passing game and two-minute drill legend.' },
      { id: 'butkus', name: 'Dick Butkus', num: 51, pos: 'DEF', team: 'CHI', era: 'G.O.A.T.', ovr: 97, rarity: 'goat', c1: '#0B162A', c2: '#C83803', stats: [['SPD',87],['PWR',99],['IQ',95],['CLU',96]], bio: 'The most feared middle linebacker of his era and Bears icon.' },
      { id: 'julio', name: 'Julio Jones', num: 11, pos: 'WR', team: 'ATL', era: 'LEGEND', ovr: 93, rarity: 'legend', c1: '#A71930', c2: '#000000', stats: [['SPD',95],['PWR',94],['IQ',92],['CLU',93]], bio: 'Freakish blend of size and speed who dominated NFL secondaries.' },
      { id: 'marshawn', name: 'Marshawn Lynch', num: 24, pos: 'RB', team: 'SEA', era: 'LEGEND', ovr: 92, rarity: 'epic', c1: '#002244', c2: '#69BE28', stats: [['SPD',88],['PWR',98],['IQ',88],['CLU',94]], bio: 'Beast Mode delivered the iconic Beast Quake playoff run in Seattle.' },
      { id: 'sherman', name: 'Richard Sherman', num: 25, pos: 'DEF', team: 'SEA', era: 'LEGEND', ovr: 92, rarity: 'epic', c1: '#002244', c2: '#69BE28', stats: [['SPD',88],['PWR',84],['IQ',96],['CLU',94]], bio: 'Leader of the Legion of Boom with elite ball skills and length.' },
      { id: 'mclaurin', name: 'Terry McLaurin', num: 17, pos: 'WR', team: 'WAS', era: '2026', ovr: 89, rarity: 'epic', c1: '#5A1414', c2: '#FFB612', stats: [['SPD',92],['PWR',81],['IQ',90],['CLU',91]], bio: 'Scary Terry delivers consistent 1,000-yard seasons with crisp route running.' },
      { id: 'dkmetcalf', name: 'DK Metcalf', num: 14, pos: 'WR', team: 'SEA', era: '2026', ovr: 88, rarity: 'epic', c1: '#002244', c2: '#69BE28', stats: [['SPD',95],['PWR',96],['IQ',84],['CLU',87]], bio: 'Towering, chiseled vertical threat with blazing straight-line speed.' },
      { id: 'derwin', name: 'Derwin James', num: 3, pos: 'DEF', team: 'LAC', era: '2026', ovr: 88, rarity: 'epic', c1: '#0080C6', c2: '#FFC20E', stats: [['SPD',90],['PWR',91],['IQ',91],['CLU',89]], bio: 'Physical do-it-all safety who hits like a linebacker and covers the slot.' },
      { id: 'chrisjones', name: 'Chris Jones', num: 95, pos: 'DEF', team: 'KC', era: '2026', ovr: 92, rarity: 'epic', c1: '#E31837', c2: '#FFB81C', stats: [['SPD',84],['PWR',97],['IQ',93],['CLU',95]], bio: 'Super Bowl hero who wrecks interior pockets on fourth down.' },
      { id: 'jonathant', name: 'Jonathan Taylor', num: 28, pos: 'RB', team: 'IND', era: '2026', ovr: 86, rarity: 'rare', c1: '#002C5F', c2: '#A2AAAD', stats: [['SPD',93],['PWR',88],['IQ',85],['CLU',84]], bio: 'Former NFL rushing champ with breakaway home-run speed.' },
      { id: 'djmoore', name: 'DJ Moore', num: 2, pos: 'WR', team: 'CHI', era: '2026', ovr: 85, rarity: 'rare', c1: '#0B162A', c2: '#C83803', stats: [['SPD',90],['PWR',82],['IQ',86],['CLU',85]], bio: 'Smooth run-after-catch weapon leading Chicago\'s passing attack.' },
      { id: 'hockenson', name: 'T.J. Hockenson', num: 87, pos: 'TE', team: 'MIN', era: '2026', ovr: 85, rarity: 'rare', c1: '#4F2683', c2: '#FFC62F', stats: [['SPD',82],['PWR',86],['IQ',87],['CLU',86]], bio: 'Reliable chain-moving tight end over the middle in Minnesota.' },
      { id: 'kyler', name: 'Kyler Murray', num: 1, pos: 'QB', team: 'ARI', era: '2026', ovr: 84, rarity: 'rare', c1: '#97233F', c2: '#000000', stats: [['SPD',94],['PWR',76],['IQ',85],['CLU',84]], bio: 'Elusive dual-threat passer with quick-release deep ball accuracy.' },
      { id: 'chuba', name: 'Chuba Hubbard', num: 30, pos: 'RB', team: 'CAR', era: '2026', ovr: 79, rarity: 'common', c1: '#0085CA', c2: '#101820', stats: [['SPD',88],['PWR',79],['IQ',78],['CLU',78]], bio: 'Hard-running downhill back with strong burst through the hole.' },
      { id: 'cwoodson_d', name: 'Joe Thomas', num: 73, pos: 'DEF', team: 'CLE', era: 'LEGEND', ovr: 93, rarity: 'legend', c1: '#311D00', c2: '#FF3C00', stats: [['SPD',74],['PWR',98],['IQ',96],['CLU',95]], bio: 'Hall of Fame ironman who never missed a snap for 10,363 straight plays.' },
      { id: 'dware', name: 'DeMarcus Ware', num: 94, pos: 'DEF', team: 'DAL / DEN', era: 'LEGEND', ovr: 94, rarity: 'legend', c1: '#041E42', c2: '#869397', stats: [['SPD',89],['PWR',94],['IQ',93],['CLU',94]], bio: 'Super Bowl 50 champion with 138.5 career sacks off the edge.' },
      { id: 'jjwatt', name: 'J.J. Watt', num: 99, pos: 'DEF', team: 'HOU', era: 'LEGEND', ovr: 95, rarity: 'legend', c1: '#03202F', c2: '#A71930', stats: [['SPD',86],['PWR',97],['IQ',95],['CLU',96]], bio: 'Three-time Defensive Player of the Year who batted down passes at will.' },
      { id: 'strhan', name: 'Michael Strahan', num: 92, pos: 'DEF', team: 'NYG', era: 'LEGEND', ovr: 94, rarity: 'legend', c1: '#0B2265', c2: '#A71930', stats: [['SPD',84],['PWR',95],['IQ',94],['CLU',95]], bio: 'Super Bowl XLII champion and former single-season sack record holder.' },
      { id: 'harrison', name: 'Marvin Harrison', num: 88, pos: 'WR', team: 'IND', era: 'LEGEND', ovr: 94, rarity: 'legend', c1: '#002C5F', c2: '#A2AAAD', stats: [['SPD',93],['PWR',80],['IQ',96],['CLU',95]], bio: 'Hall of Fame route master with 1,102 career receptions.' },
      { id: 'faulk', name: 'Marshall Faulk', num: 28, pos: 'RB', team: 'STL', era: 'LEGEND', ovr: 95, rarity: 'legend', c1: '#003594', c2: '#FFA300', stats: [['SPD',93],['PWR',86],['IQ',97],['CLU',96]], bio: 'MVP dual-threat legend who rushed and caught for 1,000+ yards in 1999.' },
      { id: 'sanders_d', name: 'Deion Branch', num: 83, pos: 'WR', team: 'NE', era: 'LEGEND', ovr: 87, rarity: 'epic', c1: '#002244', c2: '#C60C30', stats: [['SPD',89],['PWR',79],['IQ',88],['CLU',92]], bio: 'Super Bowl XXXIX MVP who thrived on clutch third-down catches.' },
      { id: 'vick', name: 'Michael Vick', num: 7, pos: 'QB', team: 'ATL', era: 'LEGEND', ovr: 92, rarity: 'epic', c1: '#A71930', c2: '#000000', stats: [['SPD',99],['PWR',93],['IQ',86],['CLU',90]], bio: 'Revolutionary left-handed dual-threat QB with electrifying speed.' },
      { id: 'cam', name: 'Cam Newton', num: 1, pos: 'QB', team: 'CAR', era: 'LEGEND', ovr: 91, rarity: 'epic', c1: '#0085CA', c2: '#101820', stats: [['SPD',91],['PWR',96],['IQ',87],['CLU',90]], bio: '2015 NFL MVP who dominated through the air and on the goal line.' },
      { id: 'alvin', name: 'Alvin Kamara', num: 41, pos: 'RB', team: 'NO', era: '2026', ovr: 86, rarity: 'rare', c1: '#D3BC8D', c2: '#101820', stats: [['SPD',89],['PWR',82],['IQ',88],['CLU',87]], bio: 'Elusive balance-back famous for catching passes out of the backfield.' },
      { id: 'olave', name: 'Chris Olave', num: 12, pos: 'WR', team: 'NO', era: '2026', ovr: 85, rarity: 'rare', c1: '#D3BC8D', c2: '#101820', stats: [['SPD',92],['PWR',76],['IQ',86],['CLU',84]], bio: 'Smooth deep threat who tracks the football effortlessly downfield.' },
      { id: 'pitts', name: 'Kyle Pitts', num: 8, pos: 'TE', team: 'ATL', era: '2026', ovr: 84, rarity: 'rare', c1: '#A71930', c2: '#000000', stats: [['SPD',89],['PWR',86],['IQ',81],['CLU',82]], bio: 'Freakish wingspan tight end who creates mismatches down the seam.' },
      { id: 'trevor', name: 'Trevor Lawrence', num: 16, pos: 'QB', team: 'JAX', era: '2026', ovr: 84, rarity: 'rare', c1: '#006778', c2: '#D7A22A', stats: [['SPD',82],['PWR',86],['IQ',85],['CLU',83]], bio: 'Tall franchise passer with arm strength to hit every window.' },
      { id: 'rashee', name: 'Rashee Rice', num: 4, pos: 'WR', team: 'KC', era: '2026', ovr: 79, rarity: 'common', c1: '#E31837', c2: '#FFB81C', stats: [['SPD',87],['PWR',82],['IQ',79],['CLU',80]], bio: 'Physical young playmaker who thrives after the catch in KC.' },
      { id: 'rhamondre', name: 'Rhamondre Stevenson', num: 38, pos: 'RB', team: 'NE', era: '2026', ovr: 78, rarity: 'common', c1: '#002244', c2: '#C60C30', stats: [['SPD',82],['PWR',86],['IQ',79],['CLU',78]], bio: 'Tough downhill runner who breaks tackles in tight spaces.' }
    ];

const PACKS = [
      { id: 'starter', name: 'Starter Pack', price: 250, cards: 5, gradient: 'linear-gradient(155deg, #451a03 0%, #92400e 48%, #1c1917 100%)', border: '#cd7f32', accent: '#fde68a', desc: '5 Cards • Mostly Common & Rare', guaranteedMin: null, odds: { common: 0.72, rare: 0.22, epic: 0.05, legend: 0.009, goat: 0.001 }, variantOdds: { normal: 0.93, holo: 0.05, jersey: 0.018, auto: 0.002 } },
      { id: 'pro', name: 'Pro Pack', price: 600, cards: 5, gradient: 'linear-gradient(155deg, #1e293b 0%, #475569 48%, #0f172a 100%)', border: '#cbd5e1', accent: '#f1f5f9', desc: '5 Cards • 1 Guaranteed Rare+', guaranteedMin: 'rare', odds: { common: 0.56, rare: 0.32, epic: 0.095, legend: 0.022, goat: 0.003 }, variantOdds: { normal: 0.89, holo: 0.075, jersey: 0.028, auto: 0.007 } },
      { id: 'allpro', name: 'All-Pro Pack', price: 1250, cards: 5, gradient: 'linear-gradient(155deg, #422006 0%, #ca8a04 50%, #1c1917 100%)', border: '#fde047', accent: '#fef9c3', desc: '5 Cards • 1 Guaranteed Epic+', guaranteedMin: 'epic', odds: { common: 0.24, rare: 0.38, epic: 0.29, legend: 0.075, goat: 0.015 }, variantOdds: { normal: 0.80, holo: 0.13, jersey: 0.05, auto: 0.02 } },
      { id: 'vault', name: 'Legend Vault', price: 2500, cards: 5, gradient: 'linear-gradient(145deg, #09090b 0%, #7f1d1d 48%, #1e1b4b 100%)', border: '#ef4444', accent: '#fde047', desc: '5 Cards • 1 Guaranteed Legend+', guaranteedMin: 'legend', odds: { common: 0.0, rare: 0.26, epic: 0.46, legend: 0.23, goat: 0.05 }, variantOdds: { normal: 0.68, holo: 0.19, jersey: 0.09, auto: 0.04 } }
    ];

const VARIANTS = {
      normal: { label: 'Normal', mult: 1.0, ovrBonus: 0 },
      holo:   { label: 'Holo Foil', mult: 1.6, ovrBonus: 0 },
      jersey: { label: 'Jersey Patch', mult: 2.3, ovrBonus: 0 },
      auto:   { label: 'Gold Auto', mult: 3.5, ovrBonus: 1 },
      galaxy: { label: 'Galaxy', mult: 2.8, ovrBonus: 1, eventOnly: true },
      flames: { label: 'Flames', mult: 2.8, ovrBonus: 1, eventOnly: true },
      iron:   { label: 'Iron', mult: 2.8, ovrBonus: 1, eventOnly: true },
      neon:   { label: 'Neon', mult: 2.8, ovrBonus: 1, eventOnly: true },
      ice:    { label: 'Ice', mult: 2.8, ovrBonus: 1, eventOnly: true },
      toxic:  { label: 'Toxic', mult: 2.8, ovrBonus: 1, eventOnly: true },
      pixel:      { label: 'Pixel', mult: 2.8, ovrBonus: 1, eventOnly: true },
      rainbow:    { label: 'Rainbow', mult: 3.0, ovrBonus: 1, eventOnly: true },
      forest:     { label: 'Forest', mult: 2.8, ovrBonus: 1, eventOnly: true },
      music:      { label: 'Music', mult: 2.8, ovrBonus: 1, eventOnly: true },
      underwater: { label: 'Underwater', mult: 2.9, ovrBonus: 1, eventOnly: true },
      rainforest: { label: 'Rainforest', mult: 2.9, ovrBonus: 1, eventOnly: true },
      desert:     { label: 'Desert', mult: 2.8, ovrBonus: 1, eventOnly: true },
      dark:       { label: 'Dark', mult: 3.0, ovrBonus: 1, eventOnly: true },
      pink:       { label: 'Pink', mult: 2.8, ovrBonus: 1, eventOnly: true },
      candy:      { label: 'Candy', mult: 2.9, ovrBonus: 1, eventOnly: true },
      blackgreen: { label: 'Venom', mult: 3.0, ovrBonus: 1, eventOnly: true },
      bluegold:   { label: 'Blue & Gold', mult: 3.0, ovrBonus: 1, eventOnly: true },
      custom:     { label: 'CUSTOM', mult: 4.0, ovrBonus: 2 }
    };

const EVENT_ONLY_VARIANTS = new Set(['galaxy', 'flames', 'iron', 'neon', 'ice', 'toxic', 'pixel', 'rainbow', 'forest', 'music', 'underwater', 'rainforest', 'desert', 'dark', 'pink', 'candy', 'blackgreen', 'bluegold']);

const SPECIAL_EVENTS = [
      { id: 'galaxy', variant: 'galaxy', icon: '🌌', name: 'GALAXY STORM', desc: 'Event-only! Pull exclusive <strong class="text-purple-300">Galaxy</strong> cards!', gradient: 'linear-gradient(145deg, #1e1b4b 0%, #581c87 50%, #09090b 100%)', border: '#c084fc', accent: '#e9d5ff' },
      { id: 'flames', variant: 'flames', icon: '🔥', name: 'INFERNO FLAMES', desc: 'Event-only! Pull exclusive <strong class="text-orange-300">Flames</strong> cards!', gradient: 'linear-gradient(145deg, #450a0a 0%, #c2410c 50%, #1c1917 100%)', border: '#fb923c', accent: '#fef08a' },
      { id: 'iron', variant: 'iron', icon: '🛡️', name: 'IRON CURTAIN', desc: 'Event-only! Pull exclusive <strong class="text-slate-200">Iron</strong> cards!', gradient: 'linear-gradient(145deg, #0f172a 0%, #475569 50%, #020617 100%)', border: '#cbd5e1', accent: '#f1f5f9' },
      { id: 'neon', variant: 'neon', icon: '⚡', name: 'NEON SURGE', desc: 'Event-only! Pull exclusive <strong class="text-cyan-300">Neon</strong> cards!', gradient: 'linear-gradient(145deg, #083344 0%, #be185d 55%, #09090b 100%)', border: '#22d3ee', accent: '#cffafe' },
      { id: 'ice', variant: 'ice', icon: '❄️', name: 'FROSTBITE ICE', desc: 'Event-only! Pull exclusive <strong class="text-sky-200">Ice</strong> cards!', gradient: 'linear-gradient(145deg, #0c4a6e 0%, #0284c7 50%, #082f49 100%)', border: '#bae6fd', accent: '#e0f2fe' },
      { id: 'toxic', variant: 'toxic', icon: '☢️', name: 'TOXIC HAZARD', desc: 'Event-only! Pull exclusive <strong class="text-lime-300">Toxic</strong> cards!', gradient: 'linear-gradient(145deg, #1a2e05 0%, #4d7c0f 52%, #052e16 100%)', border: '#a3e635', accent: '#ecfccb' },
      { id: 'pixel', variant: 'pixel', icon: '👾', name: '8-BIT ARCADE', desc: 'Event-only! Pull exclusive retro <strong class="text-emerald-300">Pixel</strong> cards!', gradient: 'linear-gradient(145deg, #052e16 0%, #701a75 50%, #451a03 100%)', border: '#22c55e', accent: '#fef08a' },
      { id: 'rainbow', variant: 'rainbow', icon: '🌈', name: 'PRISM RAINBOW', desc: 'Event-only! Pull dazzling <strong class="text-pink-300">Rainbow</strong> cards!', gradient: 'linear-gradient(135deg, #ef4444 0%, #f59e0b 25%, #22c55e 50%, #38bdf8 75%, #a855f7 100%)', border: '#fef08a', accent: '#ffffff' },
      { id: 'forest', variant: 'forest', icon: '🌲', name: 'DEEP FOREST', desc: 'Event-only! Pull rugged <strong class="text-emerald-300">Forest</strong> cards!', gradient: 'linear-gradient(145deg, #052e16 0%, #14532d 50%, #1c1917 100%)', border: '#34d399', accent: '#a7f3d0' },
      { id: 'music', variant: 'music', icon: '🎵', name: 'STADIUM BEATS', desc: 'Event-only! Pull electric <strong class="text-violet-300">Music</strong> cards!', gradient: 'linear-gradient(145deg, #1e1b4b 0%, #4c1d95 50%, #0f172a 100%)', border: '#a78bfa', accent: '#fde047' },
      { id: 'underwater', variant: 'underwater', icon: '🌊', name: 'ABYSSAL TIDE', desc: 'Event-only! Pull sleek <strong class="text-cyan-300">Underwater</strong> cards!', gradient: 'linear-gradient(145deg, #082f49 0%, #0369a1 50%, #042f2e 100%)', border: '#38bdf8', accent: '#bae6fd' },
      { id: 'rainforest', variant: 'rainforest', icon: '🌿', name: 'TROPICAL RAINFOREST', desc: 'Event-only! Pull vivid <strong class="text-lime-300">Rainforest</strong> cards!', gradient: 'linear-gradient(145deg, #064e3b 0%, #15803d 48%, #022c22 100%)', border: '#4ade80', accent: '#bef264' },
      { id: 'desert', variant: 'desert', icon: '🏜️', name: 'GOLDEN DESERT', desc: 'Event-only! Pull scorching <strong class="text-amber-300">Desert</strong> cards!', gradient: 'linear-gradient(145deg, #451a03 0%, #b45309 50%, #78350f 100%)', border: '#fbbf24', accent: '#fef3c7' },
      { id: 'dark', variant: 'dark', icon: '🌑', name: 'SHADOW ECLIPSE', desc: 'Event-only! Pull stealth <strong class="text-slate-300">Dark</strong> cards!', gradient: 'linear-gradient(145deg, #020617 0%, #18181b 52%, #000000 100%)', border: '#64748b', accent: '#e2e8f0' },
      { id: 'pink', variant: 'pink', icon: '🌸', name: 'SAKURA PINK', desc: 'Event-only! Pull vibrant <strong class="text-pink-300">Pink</strong> cards!', gradient: 'linear-gradient(145deg, #500724 0%, #db2777 50%, #831843 100%)', border: '#f472b6', accent: '#fce7f3' },
      { id: 'candy', variant: 'candy', icon: '🍬', name: 'SUGAR RUSH', desc: 'Event-only! Pull sweet <strong class="text-rose-300">Candy</strong> cards!', gradient: 'linear-gradient(135deg, #ec4899 0%, #a855f7 48%, #22d3ee 100%)', border: '#f9a8d4', accent: '#fef08a' },
      { id: 'blackgreen', variant: 'blackgreen', icon: '🐍', name: 'VENOM STRIKE', desc: 'Event-only! Pull fierce <strong class="text-emerald-400">Black &amp; Green</strong> cards!', gradient: 'linear-gradient(145deg, #000000 0%, #052e16 55%, #16a34a 100%)', border: '#22c55e', accent: '#86efac' },
      { id: 'bluegold', variant: 'bluegold', icon: '👑', name: 'BLUE & GOLD ROYAL', desc: 'Event-only! Pull elite <strong class="text-amber-300">Blue &amp; Gold</strong> cards!', gradient: 'linear-gradient(145deg, #0c1f4a 0%, #1d4ed8 52%, #78350f 100%)', border: '#fbbf24', accent: '#fde047' }
    ];

const RARITY_ORDER = { common: 1, rare: 2, epic: 3, legend: 4, goat: 5 };

const SHOWDOWN_COST = 100;

const DUPE_SELL_VALUE = 10;

const SLOTS = ['QB', 'RB', 'WR', 'TE', 'DEF'];

const PLAYOFF_ROUNDS = ['Wild Card', 'Divisional', 'Conference Title', 'SUPER BOWL'];

const DEFENSIVE_LOOKS = [
      { id: 'prevent', label: 'Prevent Shell', strongAgainst: 'pass', weakAgainst: 'run', desc: 'Deep safeties back (stops Deep Bomb, open to Power Run)' },
      { id: 'heavybox', label: 'Heavy Box', strongAgainst: 'run', weakAgainst: 'pass', desc: '8 men in the box (stuffs Power Run, vulnerable to Deep Bomb)' },
      { id: 'maxprotect', label: 'Max Protect', strongAgainst: 'blitz', weakAgainst: 'run', desc: 'Extra blockers (picks up Blitz, weaker edge containment)' }
    ];

const RECIPES = [
      { from: 'normal', to: 'holo', cost: 5, label: '5 Normal dupes → 1 Holo Foil' },
      { from: 'holo', to: 'jersey', cost: 3, label: '3 Holo dupes → 1 Jersey Patch' },
      { from: 'jersey', to: 'auto', cost: 3, label: '3 Jersey dupes → 1 Gold Auto' }
    ];

const TROPHIES = [
      { id: 'first_goat', icon: '🐐', name: 'G.O.A.T. Hunter', desc: 'Pull your first G.O.A.T. card', rewardCoins: 500, check: () => PLAYERS.some(p => p.rarity === 'goat' && getPlayerTotalOwned(p.id) > 0) },
      { id: 'ten_holo', icon: '✨', name: 'Shiny Collector', desc: 'Own 10+ Holo Foil cards', rewardCoins: 400, check: () => Object.entries(state.collection).filter(([k, c]) => c > 0 && parseCardKey(k).variant === 'holo').length >= 10 },
      { id: 'first_auto', icon: '✍️', name: 'Autograph Hound', desc: 'Own your first Gold Auto card', rewardCoins: 600, check: () => Object.entries(state.collection).some(([k, c]) => c > 0 && parseCardKey(k).variant === 'auto') },
      { id: 'collector_25', icon: '📚', name: 'Binder Builder', desc: 'Collect 25 unique cards', rewardCoins: 350, check: () => getUniqueOwnedCount() >= 25 },
      { id: 'collector_100', icon: '🏅', name: 'Century Club', desc: 'Collect 100 unique cards', rewardCoins: 1000, rewardPacks: 1, check: () => getUniqueOwnedCount() >= 100 },
      { id: 'win_streak_3', icon: '🔥', name: 'On Fire!', desc: 'Win 3 Showdowns in a row', rewardCoins: 500, check: () => (state.bestStreak || 0) >= 3 },
      { id: 'all_qbs', icon: '🎯', name: 'QB Guru', desc: 'Own 10 different Quarterbacks', rewardCoins: 450, check: () => PLAYERS.filter(p => p.pos === 'QB' && getPlayerTotalOwned(p.id) > 0).length >= 10 },
      { id: 'sb_ring', icon: '💍', name: 'Super Bowl Champ', desc: 'Win a 4-game Playoff Bracket', rewardCoins: 800, rewardPacks: 1, check: () => (state.rings || 0) >= 1 }
    ];

const TRIVIA_BANK = [
      { q: 'Who has won the most Super Bowl rings as a player?', opts: ['Joe Montana', 'Tom Brady', 'Jerry Rice', 'Peyton Manning'], a: 1 },
      { q: 'Which wide receiver holds the NFL record for career receiving yards?', opts: ['Randy Moss', 'Terrell Owens', 'Jerry Rice', 'Larry Fitzgerald'], a: 2 },
      { q: 'Which team is led by Patrick Mahomes?', opts: ['Kansas City Chiefs', 'Buffalo Bills', 'Baltimore Ravens', 'Cincinnati Bengals'], a: 0 },
      { q: 'Who holds the NFL record for most career rushing yards?', opts: ['Barry Sanders', 'Walter Payton', 'Emmitt Smith', 'Jim Brown'], a: 2 },
      { q: 'How many points is a touchdown worth before the extra point?', opts: ['3', '6', '7', '2'], a: 1 },
      { q: 'Which defensive legend finished with 200 career sacks?', opts: ['Reggie White', 'Lawrence Taylor', 'Bruce Smith', 'Aaron Donald'], a: 2 },
      { q: 'Which QB is known as "Joe Cool" and went 4-0 in Super Bowls?', opts: ['Joe Montana', 'Dan Marino', 'John Elway', 'Brett Favre'], a: 0 },
      { q: 'How many yards long is a standard NFL playing field (goal line to goal line)?', opts: ['80 yards', '100 yards', '110 yards', '120 yards'], a: 1 },
      { q: 'Which team plays its home games at Lambeau Field?', opts: ['Chicago Bears', 'Green Bay Packers', 'Minnesota Vikings', 'Detroit Lions'], a: 1 },
      { q: 'Who is known as "Megatron"?', opts: ['Julio Jones', 'Randy Moss', 'Calvin Johnson', 'DeAndre Hopkins'], a: 2 },
      { q: 'How many points is a safety worth?', opts: ['1', '2', '3', '4'], a: 1 },
      { q: 'Which QB threw 50 TDs in his first full season starting (2018)?', opts: ['Josh Allen', 'Patrick Mahomes', 'Lamar Jackson', 'Joe Burrow'], a: 1 },
      { q: 'What is the maximum number of downs an offense gets to gain 10 yards?', opts: ['3', '4', '5', '6'], a: 1 },
      { q: 'Which NFL team is famously known as "America\'s Team"?', opts: ['New York Giants', 'Dallas Cowboys', 'Pittsburgh Steelers', 'San Francisco 49ers'], a: 1 },
      { q: 'Who holds the NFL single-season rushing record (2,105 yards)?', opts: ['Adrian Peterson', 'Barry Sanders', 'Eric Dickerson', 'Derrick Henry'], a: 2 },
      { q: 'Which legendary linebacker was nicknamed "LT"?', opts: ['Ray Lewis', 'Lawrence Taylor', 'Luke Kuechly', 'Mike Singletary'], a: 1 },
      { q: 'How many points is a field goal worth?', opts: ['1', '2', '3', '6'], a: 2 },
      { q: 'Which receiver is known as "The Cheetah" for his blazing speed?', opts: ['Tyreek Hill', 'Justin Jefferson', 'CeeDee Lamb', 'Stefon Diggs'], a: 0 },
      { q: 'Which quarterback won 5 NFL MVP awards?', opts: ['Aaron Rodgers', 'Tom Brady', 'Peyton Manning', 'Drew Brees'], a: 2 },
      { q: 'Which team has a lightning bolt on its helmet?', opts: ['Denver Broncos', 'Los Angeles Chargers', 'Tampa Bay Buccaneers', 'Seattle Seahawks'], a: 1 },
      { q: 'What is the trophy awarded to the Super Bowl champion?', opts: ['Heisman Trophy', 'Vince Lombardi Trophy', 'Stanley Cup', 'Larry O\'Brien Trophy'], a: 1 },
      { q: 'Who was the 2006 NFL MVP who scored 31 touchdowns in one season?', opts: ['LaDainian Tomlinson', 'Walter Payton', 'Jim Brown', 'Christian McCaffrey'], a: 0 },
      { q: 'Which position snaps the ball to the quarterback?', opts: ['Guard', 'Tackle', 'Center', 'Tight End'], a: 2 },
      { q: 'Which QB won Super Bowl XLIV MVP with the New Orleans Saints?', opts: ['Drew Brees', 'Brett Favre', 'Kurt Warner', 'Dan Marino'], a: 0 },
      { q: 'Which NFL team\'s fans wave the "Terrible Towel"?', opts: ['Baltimore Ravens', 'Pittsburgh Steelers', 'Cleveland Browns', 'Buffalo Bills'], a: 1 },
      { q: 'Which team achieved the only undefeated season including the Super Bowl (1972)?', opts: ['1972 Miami Dolphins', '1985 Chicago Bears', '2007 Patriots', '1991 Redskins'], a: 0 },
      { q: 'Who is known as "Prime Time"?', opts: ['Darrelle Revis', 'Deion Sanders', 'Charles Woodson', 'Rod Woodson'], a: 1 },
      { q: 'Which WR set the single-season TD catch record (23) in 2007?', opts: ['Jerry Rice', 'Randy Moss', 'Calvin Johnson', 'Davante Adams'], a: 1 },
      { q: 'Which team plays in Arrowhead Stadium?', opts: ['Kansas City Chiefs', 'Las Vegas Raiders', 'Denver Broncos', 'Atlanta Falcons'], a: 0 },
      { q: 'What is a two-point conversion worth?', opts: ['1', '2', '3', '6'], a: 1 },
      { q: 'Who was known as "Sweetness"?', opts: ['Barry Sanders', 'Walter Payton', 'Emmitt Smith', 'Jim Brown'], a: 1 },
      { q: 'Which tight end is famous for the "Gronk Spike"?', opts: ['Travis Kelce', 'George Kittle', 'Rob Gronkowski', 'Tony Gonzalez'], a: 2 },
      { q: 'How many players are on the field for one team during a play?', opts: ['9', '10', '11', '12'], a: 2 },
      { q: 'Which QB is known as "The Gunslinger" for Green Bay?', opts: ['Aaron Rodgers', 'Brett Favre', 'Bart Starr', 'Jordan Love'], a: 1 },
      { q: 'Which city do the Seahawks call home?', opts: ['Portland', 'Seattle', 'Denver', 'Vancouver'], a: 1 },
      { q: 'Who threw 6 touchdowns in Super Bowl XXIX?', opts: ['Joe Montana', 'Steve Young', 'Jerry Rice', 'Troy Aikman'], a: 1 },
      { q: 'Which defensive player won 3 DPOY awards with the Rams?', opts: ['J.J. Watt', 'Aaron Donald', 'T.J. Watt', 'Myles Garrett'], a: 1 },
      { q: 'What is the "Minneapolis Miracle" famous for?', opts: ['A walk-off TD catch', 'A blocked punt', 'A 99-yard run', 'A pick-six'], a: 0 },
      { q: 'Which RB earned the nickname "King Henry"?', opts: ['Derrick Henry', 'Saquon Barkley', 'Josh Jacobs', 'Nick Chubb'], a: 0 },
      { q: 'How long is one quarter in an NFL game?', opts: ['10 minutes', '12 minutes', '15 minutes', '20 minutes'], a: 2 },
      { q: 'Which legendary coach won 6 Super Bowls with the Patriots?', opts: ['Bill Walsh', 'Bill Belichick', 'Vince Lombardi', 'Don Shula'], a: 1 },
      { q: 'Who was the final pick ("Mr. Irrelevant") of the 2022 NFL Draft?', opts: ['Brock Purdy', 'Caleb Williams', 'Jordan Love', 'Bo Nix'], a: 0 },
      { q: 'Which team has a star logo on its helmet?', opts: ['New England Patriots', 'Dallas Cowboys', 'Tennessee Titans', 'Houston Texans'], a: 1 },
      { q: 'Who was the unanimous NFL MVP in 1986 as a linebacker?', opts: ['Ray Lewis', 'Lawrence Taylor', 'Mike Singletary', 'Luke Kuechly'], a: 1 },
      { q: 'Which wide receiver won Super Bowl LVI MVP with the Los Angeles Rams?', opts: ['Cooper Kupp', 'Ja\'Marr Chase', 'Tyreek Hill', 'Justin Jefferson'], a: 0 },
      { q: 'What color are the penalty flags thrown by NFL referees?', opts: ['Red', 'Yellow', 'Blue', 'Orange'], a: 1 },
      { q: 'Which team is known as "The Monsters of the Midway"?', opts: ['Detroit Lions', 'Chicago Bears', 'Minnesota Vikings', 'Buffalo Bills'], a: 1 },
      { q: 'Who is the NFL\'s all-time leader in career sacks (official)?', opts: ['Reggie White', 'Bruce Smith', 'Kevin Greene', 'Julius Peppers'], a: 1 },
      { q: 'Which team won the first ever Super Bowl?', opts: ['Green Bay Packers', 'Kansas City Chiefs', 'New York Jets', 'Dallas Cowboys'], a: 0 },
      { q: 'What is the area at each end of the football field called?', opts: ['Red zone', 'End zone', 'Sideline', 'Goal post'], a: 1 }
    ];

const TEAM_LOGOS = [
  '🏈','⚡','🔥','🦅','🦁','🐻','🐺','🐯','🐆','🦈',
  '🐉','👑','🛡️','⚔️','🏆','⭐','💎','☄️','🌪️','🌊',
  '❄️','☢️','👾','🤖','🚀','🎯','💪','🦾','🧠','💥',
  '🔱','🏛️','🗽','🌵','🌋','🏔️','🌙','☀️','🦅','🦇',
  '🦖','🦂','🐍','🦏','🦍','🐎','🐂','🦌','🐏','⚓'
];
const SQUAD_COLORS = ['#f5b942','#38bdf8','#ef4444','#10b981','#a855f7','#fb923c','#ec4899','#22d3ee','#e2e8f0','#84cc16'];

// =========================================================================
// v2.5.0 EXPANSION: 1,000 ADDITIONAL COLLECTIBLE PLAYERS (TOTAL 1,145+)
// =========================================================================
(function addThousandPlayers() {
  const FIRSTS = [
    'Jalen','Marcus','Devon','Trevon','Caleb','Malik','Darius','Tanner','Kyler','Bryce',
    'Devin','Brandon','Austin','Jordan','Christian','Tyreek','Stefon','Amon','Zay','Drake',
    'Garrett','Jaylen','Chase','Bijan','Breece','Kyren','Isiah','Kenneth','Derrick','Josh',
    'Lamar','Dak','Kirk','Tua','Brock','Justin','Trevor','Jared','Geno','Baker',
    'Micah','Nick','Myles','Trey','Maxx','Fred','Roquan','Sauce','Pat','Tariq',
    'George','Sam','Mark','Evan','Cole','Dalton','Trey','Jake','Logan','Hunter',
    'Andre','Antonio','Calvin','Chad','Chris','Corey','Curtis','Damon','Dante','Darrell',
    'Demarcus','Deshaun','Dominic','Donald','Dustin','Eddie','Eli','Eric','Frank','Gabe',
    'Grant','Greg','Isaiah','Ivan','Jamar','Jamal','James','Jason','Javier','Jeff',
    'Jerome','Jesse','Joey','John','Jonathan','Julian','Kareem','Keith','Kelvin','Kendall'
  ];
  const LASTS = [
    'Carter','Brooks','Hayes','Mitchell','Foster','Sanders','Bennett','Griffin','Coleman','Price',
    'Washington','Jefferson','Robinson','Williams','Jackson','Thompson','Davis','Anderson','Taylor','Moore',
    'Martin','Lee','Perez','White','Harris','Sanchez','Clark','Ramirez','Lewis','Walker',
    'Hall','Allen','Young','Hernandez','King','Wright','Lopez','Hill','Scott','Green',
    'Adams','Baker','Gonzalez','Nelson','Rivera','Campbell','Roberts','Phillips','Evans','Turner',
    'Diaz','Parker','Cruz','Edwards','Collins','Reyes','Stewart','Morris','Morales','Murphy',
    'Cook','Rogers','Gutierrez','Ortiz','Morgan','Cooper','Peterson','Bailey','Reed','Kelly',
    'Howard','Ramos','Kim','Cox','Ward','Richardson','Watson','Chavez','Wood','James',
    'Gray','Mendoza','Ruiz','Hughes','Alvarez','Castillo','Patel','Myers','Long','Ross',
    'Foster','Jimenez','Powell','Jenkins','Perry','Russell','Sullivan','Bell','Butler','Barnes'
  ];
  const TEAMS = [
    ['KC','#e31837','#ffb81c'],['SF','#aa0000','#b3995d'],['BUF','#00338d','#c60c30'],['BAL','#241773','#9e7c0c'],
    ['PHI','#004c54','#a5acaf'],['DAL','#003594','#869397'],['DET','#0076b6','#b0b7bc'],['CIN','#fb4f14','#000000'],
    ['MIA','#008e97','#fc4c02'],['MIN','#4f2683','#ffc62f'],['GB','#203731','#ffb612'],['HOU','#03202f','#a71930'],
    ['NYJ','#125740','#ffffff'],['NYG','#0b2265','#a71930'],['CHI','#0b162a','#c83803'],['LAR','#003594','#ffa300'],
    ['SEA','#002244','#69be28'],['TB','#d50a0a','#34302b'],['ATL','#a71930','#000000'],['NO','#d3bc8d','#101820'],
    ['CAR','#0085ca','#101820'],['DEN','#fb4f14','#002244'],['LAC','#0080c6','#ffc20e'],['LV','#000000','#a5acaf'],
    ['PIT','#ffb612','#101820'],['CLE','#311d00','#ff3c00'],['IND','#002c5f','#a2aaad'],['TEN','#0c2340','#4b92db'],
    ['JAX','#006778','#d7a22a'],['NE','#002244','#c60c30'],['ARI','#97233f','#000000'],['WAS','#5a1414','#ffb612']
  ];
  const POS_LIST = ['QB','RB','WR','TE','DEF'];
  const ERAS = ['2020s','2010s','2000s','90s','RISING STAR','ALL-PRO','CLASSIC','PRO BOWL'];
  const STAT_KEYS = {
    QB: ['ARM','IQ','SPD','CLU'],
    RB: ['SPD','PWR','AGI','CAT'],
    WR: ['SPD','RTE','CAT','CLU'],
    TE: ['CAT','PWR','RTE','BLK'],
    DEF:['TAK','SPD','IQ','PWR']
  };
  const BIOS = [
    'Dynamic playmaker known for big moments under bright stadium lights.',
    'Consistent franchise cornerstone who raises the level of the entire roster.',
    'Explosive athlete with rare burst and game-breaking upside.',
    'Veteran technician celebrated for film study and clutch execution.',
    'High-motor standout who thrives in fourth-quarter pressure drives.',
    'Physical force on the gridiron with unmatched toughness every snap.'
  ];

  // Deterministic pseudo-random so every player gets the exact same 1,000 IDs
  let seed = 20261227;
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  for (let i = 1; i <= 1000; i++) {
    const fn = FIRSTS[Math.floor(rand() * FIRSTS.length)];
    const ln = LASTS[Math.floor(rand() * LASTS.length)];
    const teamObj = TEAMS[i % TEAMS.length];
    const pos = POS_LIST[i % POS_LIST.length];
    const rRoll = rand();
    let rarity = 'common', ovr = 72 + Math.floor(rand() * 8);
    if (rRoll > 0.985) { rarity = 'goat'; ovr = 97 + Math.floor(rand() * 3); }
    else if (rRoll > 0.93) { rarity = 'legend'; ovr = 92 + Math.floor(rand() * 5); }
    else if (rRoll > 0.78) { rarity = 'epic'; ovr = 86 + Math.floor(rand() * 6); }
    else if (rRoll > 0.45) { rarity = 'rare'; ovr = 80 + Math.floor(rand() * 6); }

    const keys = STAT_KEYS[pos];
    const stats = keys.map(k => [k, Math.min(99, Math.max(60, ovr + Math.floor(rand() * 9) - 4))]);
    const num = Math.floor(rand() * 99);
    const era = rarity === 'goat' ? 'G.O.A.T.' : rarity === 'legend' ? 'LEGEND' : ERAS[Math.floor(rand() * ERAS.length)];
    PLAYERS.push({
      id: `exp_${i}`,
      name: `${fn} ${ln}`,
      pos,
      num,
      team: teamObj[0],
      c1: teamObj[1],
      c2: teamObj[2],
      ovr,
      rarity,
      era,
      stats,
      bio: BIOS[i % BIOS.length]
    });
  }
})();
