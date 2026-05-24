require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(__dirname));

// Home
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// LIVE MATCHES
app.get("/matches", (req, res) => {
  res.json({
    live: [
      { homeTeam: "Kaizer Chiefs", awayTeam: "Orlando Pirates", homeScore: 1, awayScore: 1, status: "LIVE", minute: 67 },
      { homeTeam: "Mamelodi Sundowns", awayTeam: "Stellenbosch FC", homeScore: 2, awayScore: 0, status: "HT", minute: 45 },
      { homeTeam: "Cape Town City", awayTeam: "SuperSport United", homeScore: 0, awayScore: 3, status: "FT", minute: 90 }
    ]
  });
});

// 🏆 REAL TABLE (auto calculated)
app.get("/table", (req, res) => {

  const matches = [
    { home: "Kaizer Chiefs", away: "Orlando Pirates", hg: 1, ag: 1 },
    { home: "Mamelodi Sundowns", away: "Stellenbosch FC", hg: 2, ag: 0 },
    { home: "Cape Town City", away: "SuperSport United", hg: 0, ag: 3 }
  ];

  const teams = {};

  function add(team) {
    if (!teams[team]) {
      teams[team] = {
        team,
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        points: 0
      };
    }
  }

  matches.forEach(m => {
    add(m.home);
    add(m.away);

    const h = teams[m.home];
    const a = teams[m.away];

    h.played++; a.played++;
    h.goalsFor += m.hg;
    h.goalsAgainst += m.ag;
    a.goalsFor += m.ag;
    a.goalsAgainst += m.hg;

    if (m.hg > m.ag) {
      h.wins++; h.points += 3;
      a.losses++;
    } else if (m.hg < m.ag) {
      a.wins++; a.points += 3;
      h.losses++;
    } else {
      h.draws++; a.draws++;
      h.points++; a.points++;
    }
  });

  const table = Object.values(teams)
    .sort((a, b) => b.points - a.points);

  table.forEach((t, i) => t.position = i + 1);

  res.json({ table });
});

app.listen(PORT, () => {
  console.log(`DISKI-LIVE running on http://localhost:${PORT}`);
});