// ===========================
// DONNÉES
// ===========================
const POSITIONS = [
  'Gardien',      // 0
  'Défenseur G',  // 1
  'Défenseur C',  // 2
  'Défenseur D',  // 3
  'Milieu G',     // 4
  'Milieu D',     // 5
  'Attaquant',    // 6
];

const TEAMS = [
  { id: 1, name: 'Les Rookies FC' },
  { id: 2, name: 'Amateurs United' },
  { id: 3, name: 'Semi-Pro XI' },
  { id: 4, name: 'Elite Club' },
  { id: 5, name: 'Champions League FC' },
];

// Position sur le terrain : [left%, top%] — gardien en bas, attaquant en haut
const PITCH_COORDS = [
  [50, 88],  // 0  Gardien
  [18, 68],  // 1  Défenseur G
  [50, 68],  // 2  Défenseur C
  [82, 68],  // 3  Défenseur D
  [25, 42],  // 4  Milieu G
  [75, 42],  // 5  Milieu D
  [50, 15],  // 6  Attaquant
];

// ===========================
// UTILITAIRES
// ===========================
function rnd(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generatePlayerName() {
  const first = ['Adam','Karim','Mehdi','Youssef','Bilal','Anas','Ilyes','Sofiane','Reda','Omar','Hamza','Tariq','Samir','Nabil','Farid'];
  const last  = ['Benzara','Hamdani','Zidani','Ouali','Cherif','Boukhari','Mansouri','Tahir','Lahmar','Bachir','Rezgui','Lamari','Haddad','Abbasi','Khelif'];
  return `${first[rnd(0, first.length - 1)]} ${last[rnd(0, last.length - 1)]}`;
}

function createPlayer(id, posIndex, isTitulaire) {
  return {
    id,
    name: generatePlayerName(),
    posIndex,
    titulaire: isTitulaire,
    vitesse:   rnd(40, 75),
    endurance: rnd(40, 75),
    force:     rnd(40, 75),
    technique: rnd(40, 75),
    injured: false,
    injuryTimer: 0,
  };
}

function generateAdversaryAvg(level) {
  const base = 45 + (level - 1) * 8;
  return rnd(base - 3, base + 3);
}

// ===========================
// STATE
// ===========================
let state = {
  teamName: '',
  level: 1,
  players: [],
  matchHistory: [],
  wins: 0,
};

let selectedPlayer = null;

function initPlayers() {
  state.players = [];
  for (let i = 0; i < 7; i++) {
    state.players.push(createPlayer(i, i, true));        // 7 titulaires
  }
  for (let i = 7; i < 14; i++) {
    state.players.push(createPlayer(i, i % 7, false));   // 7 remplaçants
  }
}

// ===========================
// DÉMARRAGE
// ===========================
function startGame() {
  const input = document.getElementById('team-name-input').value.trim();
  if (!input) { notify('Entrez le nom de votre équipe !'); return; }
  state.teamName = input;
  initPlayers();
  document.getElementById('team-name-display').textContent = input;
  showScreen('main-menu');
  updateMainStats();
}

function updateMainStats() {
  document.getElementById('display-level').textContent   = state.level;
  document.getElementById('display-wins').textContent    = state.wins;
  document.getElementById('display-matches').textContent = state.matchHistory.length;
  const nextTeam = TEAMS[Math.min(state.level - 1, TEAMS.length - 1)];
  document.getElementById('display-next').textContent    = nextTeam ? nextTeam.name : 'Champion !';
}

// ===========================
// NAVIGATION
// ===========================
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) el.classList.add('active');

  if (id === 'players-screen') renderPlayers();
  if (id === 'equipe-screen')  renderPitch();
  if (id === 'history-screen') renderHistory();
  if (id === 'match-screen')   prepareMatchScreen();
  if (id === 'main-menu')      updateMainStats();
}

// ===========================
// JOUEURS
// ===========================
function renderPlayers() {
  const tbody = document.getElementById('players-tbody');
  tbody.innerHTML = '';

  state.players.forEach(p => {
    const posName = POSITIONS[p.posIndex] || '—';
    const statBar = (v) =>
      `<div class="stat-bar">
        <span class="stat-val">${v}</span>
        <div class="bar"><div class="bar-fill" style="width:${v}%"></div></div>
      </div>`;
    const statut = p.injured
      ? '<span style="color:#e74c3c;font-size:.8rem;">🤕 Blessé</span>'
      : p.titulaire
        ? '<span style="color:#4cd987;font-size:.8rem;">✅ Titulaire</span>'
        : '<span style="color:var(--text-dim);font-size:.8rem;">🔄 Remplaçant</span>';

    tbody.innerHTML += `<tr>
      <td style="font-weight:600">${p.name}</td>
      <td style="font-size:.8rem;color:var(--text-dim)">${posName}</td>
      <td>${statBar(p.vitesse)}</td>
      <td>${statBar(p.endurance)}</td>
      <td>${statBar(p.force)}</td>
      <td>${statBar(p.technique)}</td>
      <td>${statut}</td>
    </tr>`;
  });
}

// ===========================
// TERRAIN / ÉQUIPE
// ===========================
function renderPitch() {
  const pitch = document.getElementById('pitch');
  const bench = document.getElementById('bench');

  pitch.querySelectorAll('.pitch-player').forEach(el => el.remove());
  bench.innerHTML = '';

  const titulaires  = state.players.filter(p =>  p.titulaire).sort((a, b) => a.posIndex - b.posIndex);
  const remplacants = state.players.filter(p => !p.titulaire);

  titulaires.forEach((p, idx) => {
    const coords = PITCH_COORDS[idx] || PITCH_COORDS[PITCH_COORDS.length - 1];
    const el = document.createElement('div');
    el.className = 'pitch-player';
    el.style.left = coords[0] + '%';
    el.style.top  = coords[1] + '%';
    el.innerHTML = `
      <div class="avatar" style="${p.injured ? 'background:#e74c3c;' : ''}">
        ${p.name.split(' ').map(x => x[0]).join('')}
      </div>
      <div class="pname">${p.name.split(' ')[0]}</div>
    `;
    el.onclick = () => openSwapModal(p);
    pitch.appendChild(el);
  });

  remplacants.forEach((p, i) => {
    const el = document.createElement('div');
    el.className = 'bench-player';
    el.innerHTML = `
      <span class="num">${i + 1}</span>
      <div>
        <div class="bname">${p.name}</div>
        <div class="bpos">${POSITIONS[p.posIndex]}</div>
      </div>
      ${p.injured ? '<span class="injured-badge">🤕 BLESSÉ</span>' : ''}
    `;
    el.onclick = () => openSwapModal(p);
    bench.appendChild(el);
  });
}

function openSwapModal(player) {
  selectedPlayer = player;
  const list = document.getElementById('swap-list');
  list.innerHTML = '';

  state.players
    .filter(p => p.id !== player.id)
    .forEach(p => {
      const el = document.createElement('div');
      el.className = 'swap-item';
      el.innerHTML = `
        <div class="sname">${p.name} ${p.injured ? '🤕' : ''}</div>
        <div class="sinfo">${POSITIONS[p.posIndex]} · ${p.titulaire ? 'Titulaire' : 'Remplaçant'}</div>
      `;
      el.onclick = () => swapPlayers(player.id, p.id);
      list.appendChild(el);
    });

  document.getElementById('swap-modal').classList.add('open');
}

function closeSwapModal() {
  document.getElementById('swap-modal').classList.remove('open');
  selectedPlayer = null;
}

function swapPlayers(id1, id2) {
  const p1 = state.players.find(p => p.id === id1);
  const p2 = state.players.find(p => p.id === id2);
  if (!p1 || !p2) return;

  const tmpPos = p1.posIndex;
  const tmpTit = p1.titulaire;
  p1.posIndex  = p2.posIndex;
  p1.titulaire = p2.titulaire;
  p2.posIndex  = tmpPos;
  p2.titulaire = tmpTit;

  closeSwapModal();
  renderPitch();
  notify(`✅ ${p1.name} ↔ ${p2.name}`);
}

// ===========================
// HISTORIQUE
// ===========================
function renderHistory() {
  const list = document.getElementById('history-list');
  if (state.matchHistory.length === 0) {
    list.innerHTML = '<p style="color:var(--text-dim);text-align:center;padding:30px;">Aucun match joué pour l\'instant.</p>';
    return;
  }
  list.innerHTML = '';
  [...state.matchHistory].reverse().forEach(m => {
    const label = m.result === 'win' ? 'VICTOIRE' : m.result === 'draw' ? 'NUL' : 'DÉFAITE';
    list.innerHTML += `
      <div class="history-item ${m.result}">
        <div class="h-score">${m.scoreJ} - ${m.scoreAdv}</div>
        <div>
          <div style="font-weight:600">${m.teamName}</div>
          <div style="font-size:.75rem;color:var(--text-dim)">Niveau ${m.level}</div>
        </div>
        <span class="h-tag">${label}</span>
      </div>`;
  });
}

// ===========================
// MATCH
// ===========================
function getInjuredTitulaires() {
  return state.players.filter(p => p.titulaire && p.injured);
}

function getTeamAvg() {
  const tits = state.players.filter(p => p.titulaire);
  if (!tits.length) return 0;
  const sum = tits.reduce((a, p) => a + (p.vitesse + p.endurance + p.force + p.technique) / 4, 0);
  return Math.round(sum / tits.length);
}

function prepareMatchScreen() {
  const injured  = getInjuredTitulaires();
  const warning  = document.getElementById('injured-warning');
  warning.style.display = injured.length ? 'block' : 'none';

  const adversary = TEAMS[Math.min(state.level - 1, TEAMS.length - 1)];
  document.getElementById('match-level-badge').textContent = `NIVEAU ${state.level}`;
  document.getElementById('pre-your-team').textContent     = state.teamName;
  document.getElementById('pre-adv-team').textContent      = adversary ? adversary.name : '???';
  document.getElementById('pre-avg-you').textContent       = getTeamAvg();
  document.getElementById('pre-avg-adv').textContent       = generateAdversaryAvg(state.level);

  document.getElementById('match-pre').style.display    = 'block';
  document.getElementById('match-result').style.display = 'none';
}

function launchMatch() {
  if (getInjuredTitulaires().length) { notify('⚠️ Des joueurs blessés sont titulaires !'); return; }

  const adversary    = TEAMS[Math.min(state.level - 1, TEAMS.length - 1)];
  const avgJ         = getTeamAvg();
  const avgAdv       = generateAdversaryAvg(state.level);
  const diff         = avgJ - avgAdv;
  const rand         = rnd(1, 100);
  const winThreshold = 50 + 2 * diff;

  let scoreJ, scoreAdv, result;

  if (rand < 50 - 2 * diff) {
    // Défaite
    scoreAdv = rnd(1, 6);
    scoreJ   = rnd(0, scoreAdv - 1);
    result   = 'loss';
  } else if (Math.abs(rand - (50 - 2 * diff)) < 1 || rand === Math.floor(winThreshold)) {
    // Nul
    scoreJ   = rnd(0, 4);
    scoreAdv = scoreJ;
    result   = 'draw';
  } else {
    // Victoire
    scoreJ   = rnd(1, 6);
    scoreAdv = rnd(0, scoreJ - 1);
    result   = 'win';
  }

  if (scoreJ   < 0) scoreJ   = 0;
  if (scoreAdv < 0) scoreAdv = 0;

  state.matchHistory.push({ scoreJ, scoreAdv, result, level: state.level, teamName: adversary ? adversary.name : '???' });

  if (result === 'win') {
    state.wins++;
    if (state.level < 5) state.level++;
  }

  applyInjuries();

  const banner = document.getElementById('result-banner');
  banner.className   = 'match-result-banner ' + (result === 'win' ? 'result-win' : result === 'draw' ? 'result-draw' : 'result-loss');
  banner.textContent = result === 'win' ? '⚡ VICTOIRE !' : result === 'draw' ? '🤝 MATCH NUL' : '💔 DÉFAITE';

  document.getElementById('res-your-team').textContent = state.teamName;
  document.getElementById('res-adv-team').textContent  = adversary ? adversary.name : '???';
  document.getElementById('res-score').textContent     = `${scoreJ} — ${scoreAdv}`;

  const injReport  = document.getElementById('injury-report');
  const newInjured = state.players.filter(p => p.injured && p.injuryTimer === 4);
  if (newInjured.length) {
    injReport.style.display = 'block';
    injReport.innerHTML = `⚠️ <strong>Blessure(s) :</strong> ${newInjured.map(p => p.name).join(', ')} sera(ont) absent(s) ${newInjured[0].injuryTimer} matchs.`;
  } else {
    injReport.style.display = 'none';
  }

  document.getElementById('match-pre').style.display    = 'none';
  document.getElementById('match-result').style.display = 'block';
  updateMainStats();
}

function resetMatchScreen() {
  document.getElementById('match-pre').style.display    = 'block';
  document.getElementById('match-result').style.display = 'none';
  prepareMatchScreen();
}

// ===========================
// BLESSURES
// ===========================
function applyInjuries() {
  state.players.forEach(p => {
    if (p.injured) {
      p.injuryTimer--;
      if (p.injuryTimer <= 0) { p.injured = false; p.injuryTimer = 0; }
    }
  });
  let newCount = 0;
  for (const p of state.players) {
    if (!p.injured && newCount < 2 && rnd(1, 100) <= 5) {
      p.injured     = true;
      p.injuryTimer = 4;
      newCount++;
    }
  }
}

// ===========================
// ENTRAÎNEMENT
// ===========================
function launchTraining() {
  if (getInjuredTitulaires().length) {
    notify('⚠️ Des joueurs blessés sont titulaires !');
    return;
  }
  showScreen('training-screen');

  const content = document.getElementById('training-content');
  content.innerHTML = `
    <div class="training-anim">
      <span class="ball">⚽</span>
      <p style="margin-top:16px;color:var(--text-dim);letter-spacing:2px">ENTRAINEMENT EN COURS...</p>
    </div>`;

  setTimeout(() => {
    const stats     = ['vitesse', 'endurance', 'force', 'technique'];
    const statNames = { vitesse: 'Vitesse', endurance: 'Endurance', force: 'Force', technique: 'Technique' };

    let r1 = rnd(0, 3), r2;
    do { r2 = rnd(0, 3); } while (r2 === r1);

    state.players.forEach(p => {
      p[stats[r1]] = Math.min(99, p[stats[r1]] + 3);
      p[stats[r2]] = Math.min(99, p[stats[r2]] + 2);
    });

    applyInjuries();
    const newInjured = state.players.filter(p => p.injured && p.injuryTimer === 4);

    content.innerHTML = `
      <div class="training-result">
        <p style="color:var(--text-dim);font-size:.8rem;letter-spacing:2px;margin-bottom:16px">RÉSULTATS DE L'ENTRAINEMENT</p>
        <div>
          <div class="stat-boost">
            <div class="boost-name">${statNames[stats[r1]]}</div>
            <div class="boost-val">+3</div>
          </div>
          <div class="stat-boost">
            <div class="boost-name">${statNames[stats[r2]]}</div>
            <div class="boost-val">+2</div>
          </div>
        </div>
        <p style="margin-top:16px;color:var(--text-dim);font-size:.9rem">Tous vos joueurs ont progressé !</p>
        ${newInjured.length ? `<div class="injury-notice" style="margin-top:16px">⚠️ <strong>Blessé(s) :</strong> ${newInjured.map(p => p.name).join(', ')}</div>` : ''}
        <div class="mt-16">
          <button class="btn btn-primary" onclick="showScreen('main-menu')">Menu principal</button>
        </div>
      </div>`;
    notify('Entrainement terminé !');
  }, 2500);
}

// ===========================
// QUITTER
// ===========================
function confirmQuit() {
  if (confirm('Êtes-vous sûr de vouloir quitter AFIF Manager ?')) {
    document.body.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;height:100vh;
                  font-family:'Bebas Neue',cursive;font-size:2rem;color:#888;letter-spacing:4px;">
        À bientôt !
      </div>`;
  }
}

// ===========================
// NOTIFICATION
// ===========================
function notify(msg) {
  const n = document.getElementById('notif');
  n.textContent = msg;
  n.classList.add('show');
  clearTimeout(n._t);
  n._t = setTimeout(() => n.classList.remove('show'), 3000);
}

// ===========================
// ÉVÉNEMENTS
// ===========================
document.getElementById('team-name-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') startGame();
});