// ============================================
// KEROVI - Game Engine
// ============================================

const GameState = {
  // Game phases
  LOBBY: 'lobby',
  ROLE_REVEAL: 'role-reveal',
  NIGHT_PASS: 'night-pass',
  NIGHT_ACTION: 'night-action',
  MORNING: 'morning',
  DISCUSSION: 'discussion',
  VOTING_PASS: 'voting-pass',
  VOTING: 'voting',
  TRIAL: 'trial',
  TRIAL_PASS: 'trial-pass',
  TRIAL_JUDGMENT: 'trial-judgment',
  EXECUTION: 'execution',
  GAME_OVER: 'game-over'
};

let game = {
  phase: GameState.LOBBY,
  dayNumber: 0,
  players: [],           // { name, roleId, alive, roleBlocked, healed, doused, hexed, poisoned, infected, jailed, blackmailed, vestUses, alertUses, bulletUses, selfHealUsed }
  selectedRoles: [],     // role IDs selected in lobby
  nightActions: [],      // { playerIndex, action, targets }
  nightResults: [],      // results to show each player in morning
  deaths: [],            // deaths this night
  graveyard: [],         // { playerIndex, roleId, dayDied, cleaned }
  votes: {},             // playerIndex -> targetIndex (for day voting)
  judgmentVotes: {},     // playerIndex -> 'guilty'|'innocent'|'abstain'
  accusedIndex: null,
  currentPlayerIndex: 0, // whose turn it is for pass-around
  nightActionQueue: [],  // players who need to act this night
  nightQueueIndex: 0,
  discussionTimer: null,
  discussionSeconds: 180,
  revealedMayor: null,
  executionerTarget: null,
  guardianAngelTarget: null
};

// ==================== SCREEN MANAGEMENT ====================

function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const screen = document.getElementById(screenId);
  if (screen) screen.classList.add('active');
}

// ==================== LOBBY ====================

function initLobby() {
  renderRoleSelection();
  updatePlayerList();
  updateStartButton();
}

function addPlayer() {
  const input = document.getElementById('player-name-input');
  const name = input.value.trim();
  if (!name) return;
  if (game.players.length >= 20) {
    alert('Maksimalno 20 igrača!');
    return;
  }
  if (game.players.some(p => p.name.toLowerCase() === name.toLowerCase())) {
    alert('Igrač s tim imenom već postoji!');
    return;
  }
  game.players.push(createPlayer(name));
  input.value = '';
  input.focus();
  updatePlayerList();
  updateStartButton();
}

function removePlayer(index) {
  game.players.splice(index, 1);
  updatePlayerList();
  updateStartButton();
}

function createPlayer(name) {
  return {
    name,
    roleId: null,
    alive: true,
    roleBlocked: false,
    healed: false,
    doused: false,
    hexed: false,
    poisoned: false,
    infected: false,
    jailed: false,
    blackmailed: false,
    vestUses: 0,
    alertUses: 0,
    bulletUses: 0,
    selfHealUsed: false,
    forgeUses: 0,
    cleanUses: 0
  };
}

function updatePlayerList() {
  const container = document.getElementById('player-list');
  const countEl = document.getElementById('player-count');

  container.innerHTML = game.players.map((p, i) =>
    `<div class="player-tag">
      <span>${p.name}</span>
      <button class="remove-player" onclick="removePlayer(${i})">&times;</button>
    </div>`
  ).join('');

  countEl.textContent = `${game.players.length} igrač(a)`;
}

function renderRoleSelection() {
  const container = document.getElementById('role-selection');
  const factions = [
    { key: 'town', data: FACTIONS.TOWN },
    { key: 'mafia', data: FACTIONS.MAFIA },
    { key: 'neutral', data: FACTIONS.NEUTRAL },
    { key: 'coven', data: FACTIONS.COVEN }
  ];

  let html = '';
  for (const faction of factions) {
    const roles = getRolesByFaction(faction.key);
    html += `
      <div class="faction-group faction-${faction.key}">
        <div class="faction-header" onclick="toggleFaction('${faction.key}')">
          <h3>${faction.data.icon} ${faction.data.name}</h3>
          <span class="count">${roles.length} uloga</span>
        </div>
        <div class="role-grid" id="faction-${faction.key}">
          ${roles.map(role => `
            <div class="role-toggle faction-${faction.key} ${game.selectedRoles.includes(role.id) ? 'selected' : ''}"
                 onclick="toggleRole('${role.id}')"
                 title="${role.ability}">
              <span class="checkbox">${game.selectedRoles.includes(role.id) ? '✓' : ''}</span>
              <span>${role.name}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  container.innerHTML = html;
}

function toggleFaction(factionKey) {
  const grid = document.getElementById(`faction-${factionKey}`);
  grid.style.display = grid.style.display === 'none' ? 'grid' : 'none';
}

function toggleRole(roleId) {
  const idx = game.selectedRoles.indexOf(roleId);
  if (idx >= 0) {
    game.selectedRoles.splice(idx, 1);
  } else {
    game.selectedRoles.push(roleId);
  }
  renderRoleSelection();
  updateStartButton();
}

function applyPreset(presetKey) {
  const preset = ROLE_PRESETS[presetKey];
  if (!preset) return;
  game.selectedRoles = [...preset.roles];
  renderRoleSelection();
  updateStartButton();
}

function clearRoles() {
  game.selectedRoles = [];
  renderRoleSelection();
  updateStartButton();
}

function updateStartButton() {
  const btn = document.getElementById('start-game-btn');
  const countDisplay = document.getElementById('role-count-display');
  const playerCount = game.players.length;
  const roleCount = game.selectedRoles.length;
  const canStart = playerCount >= 5 && playerCount === roleCount;

  btn.disabled = !canStart;

  if (playerCount === 0) {
    countDisplay.innerHTML = `Dodaj igrače i odaberi uloge`;
  } else if (roleCount !== playerCount) {
    countDisplay.innerHTML = `<span class="count-mismatch">${roleCount} uloga odabrano / ${playerCount} igrač(a) - mora biti jednako!</span>`;
  } else {
    countDisplay.innerHTML = `<span class="count-match">${roleCount} uloga za ${playerCount} igrač(a) ✓</span>`;
  }
}

// ==================== GAME START ====================

function startGame() {
  if (game.players.length < 5 || game.players.length !== game.selectedRoles.length) return;

  // Shuffle and assign roles
  const shuffledRoles = shuffleArray([...game.selectedRoles]);
  for (let i = 0; i < game.players.length; i++) {
    game.players[i].roleId = shuffledRoles[i];
    const role = getRoleById(shuffledRoles[i]);
    // Set up role-specific state
    if (role.charges !== undefined) {
      if (role.id === 'veteran') game.players[i].alertUses = role.charges;
      else if (role.id === 'vigilante') game.players[i].bulletUses = role.charges;
      else if (role.id === 'survivor') game.players[i].vestUses = role.charges;
      else if (role.id === 'forger') game.players[i].forgeUses = role.charges;
      else if (role.id === 'janitor') game.players[i].cleanUses = role.charges;
    }
  }

  // Set up Executioner target (random town member)
  const execPlayer = game.players.find(p => p.roleId === 'executioner');
  if (execPlayer) {
    const townPlayers = game.players.filter(p => p.roleId !== 'executioner' && getRoleById(p.roleId).faction === 'town');
    if (townPlayers.length > 0) {
      game.executionerTarget = game.players.indexOf(townPlayers[Math.floor(Math.random() * townPlayers.length)]);
    }
  }

  // Set up Guardian Angel target
  const gaPlayer = game.players.find(p => p.roleId === 'guardian_angel');
  if (gaPlayer) {
    const otherPlayers = game.players.filter(p => p !== gaPlayer);
    if (otherPlayers.length > 0) {
      game.guardianAngelTarget = game.players.indexOf(otherPlayers[Math.floor(Math.random() * otherPlayers.length)]);
    }
  }

  // Start role reveal phase
  game.currentPlayerIndex = 0;
  game.phase = GameState.ROLE_REVEAL;
  showPassDeviceScreen();
}

// ==================== ROLE REVEAL ====================

function showPassDeviceScreen() {
  const player = game.players[game.currentPlayerIndex];
  showScreen('pass-device');

  document.getElementById('pass-player-name').textContent = player.name;
  document.getElementById('reveal-btn').onclick = revealRole;
  document.getElementById('role-card-container').style.display = 'none';
  document.getElementById('pass-prompt').style.display = 'flex';
}

function revealRole() {
  const player = game.players[game.currentPlayerIndex];
  const role = getRoleById(player.roleId);
  const factionData = FACTIONS[role.faction.toUpperCase()];

  document.getElementById('pass-prompt').style.display = 'none';
  const container = document.getElementById('role-card-container');
  container.style.display = 'flex';

  let extraInfo = '';
  if (player.roleId === 'executioner' && game.executionerTarget !== null) {
    extraInfo = `<div class="role-win">Meta: ${game.players[game.executionerTarget].name}</div>`;
  }
  if (player.roleId === 'guardian_angel' && game.guardianAngelTarget !== null) {
    extraInfo = `<div class="role-win">Štitenik: ${game.players[game.guardianAngelTarget].name}</div>`;
  }
  if (role.winCondition) {
    extraInfo += `<div class="role-win">${role.winCondition}</div>`;
  }

  // Show mafia team to mafia members
  if (role.faction === 'mafia') {
    const mafiaTeam = game.players
      .filter(p => getRoleById(p.roleId).faction === 'mafia' && p !== player)
      .map(p => p.name);
    if (mafiaTeam.length > 0) {
      extraInfo += `<div class="role-win mt-1">Mafija tim: ${mafiaTeam.join(', ')}</div>`;
    }
  }

  // Show coven team to coven members
  if (role.faction === 'coven') {
    const covenTeam = game.players
      .filter(p => getRoleById(p.roleId).faction === 'coven' && p !== player)
      .map(p => p.name);
    if (covenTeam.length > 0) {
      extraInfo += `<div class="role-win mt-1">Koven tim: ${covenTeam.join(', ')}</div>`;
    }
  }

  container.innerHTML = `
    <div class="role-card faction-${role.faction}">
      <div class="role-faction">${factionData.icon} ${factionData.name}</div>
      <div class="role-name">${role.name}</div>
      <div class="role-category">${role.category}</div>
      <div class="role-ability">${role.ability}</div>
      ${extraInfo}
    </div>
    <button class="btn btn-primary btn-lg mt-2" onclick="nextRoleReveal()">Razumijem</button>
  `;
}

function nextRoleReveal() {
  game.currentPlayerIndex++;
  if (game.currentPlayerIndex >= game.players.length) {
    // All players have seen their roles, start first night
    startNight();
  } else {
    showPassDeviceScreen();
  }
}

// ==================== NIGHT PHASE ====================

function startNight() {
  game.dayNumber++;
  game.nightActions = [];
  game.deaths = [];
  game.nightResults = [];

  // Reset nightly statuses
  game.players.forEach(p => {
    p.roleBlocked = false;
    p.healed = false;
    p.jailed = false;
    p.blackmailed = false;
  });

  // Build queue of players who have night actions
  game.nightActionQueue = [];
  const alivePlayers = game.players
    .map((p, i) => ({ ...p, index: i }))
    .filter(p => p.alive);

  // Sort by priority
  alivePlayers.sort((a, b) => {
    const roleA = getRoleById(a.roleId);
    const roleB = getRoleById(b.roleId);
    return (roleA.priority || 0) - (roleB.priority || 0);
  });

  for (const p of alivePlayers) {
    const role = getRoleById(p.roleId);
    if (role.nightAction) {
      // Check limited-use abilities
      if (role.id === 'veteran' && game.players[p.index].alertUses <= 0) continue;
      if (role.id === 'vigilante' && game.players[p.index].bulletUses <= 0) continue;
      if (role.id === 'forger' && game.players[p.index].forgeUses <= 0) continue;
      if (role.id === 'janitor' && game.players[p.index].cleanUses <= 0) continue;
      if (role.id === 'survivor' && game.players[p.index].vestUses <= 0) continue;

      // Werewolf only acts on odd nights (full moon)
      if (role.id === 'werewolf' && game.dayNumber % 2 === 0) continue;
      // Juggernaut acts on odd nights
      if (role.id === 'juggernaut' && game.dayNumber % 2 === 0) continue;

      game.nightActionQueue.push(p.index);
    }
  }

  // Mafia: if Godfather and Mafioso both alive, only Godfather picks target
  const godfatherIdx = game.nightActionQueue.find(i => game.players[i].roleId === 'godfather');
  const mafiosoIdx = game.nightActionQueue.find(i => game.players[i].roleId === 'mafioso');
  if (godfatherIdx !== undefined && mafiosoIdx !== undefined) {
    game.nightActionQueue = game.nightActionQueue.filter(i => i !== mafiosoIdx);
  }

  game.nightQueueIndex = 0;

  if (game.nightActionQueue.length === 0) {
    resolveNight();
    return;
  }

  game.phase = GameState.NIGHT_PASS;
  showNightPassDevice();
}

function showNightPassDevice() {
  if (game.nightQueueIndex >= game.nightActionQueue.length) {
    resolveNight();
    return;
  }

  const playerIndex = game.nightActionQueue[game.nightQueueIndex];
  const player = game.players[playerIndex];

  showScreen('night-phase');
  document.getElementById('night-day-number').textContent = `Noć ${game.dayNumber}`;

  const passPrompt = document.getElementById('night-pass-prompt');
  const actionArea = document.getElementById('night-action-area');

  passPrompt.style.display = 'flex';
  actionArea.style.display = 'none';

  document.getElementById('night-player-name').textContent = player.name;
}

function revealNightAction() {
  const playerIndex = game.nightActionQueue[game.nightQueueIndex];
  const player = game.players[playerIndex];
  const role = getRoleById(player.roleId);

  document.getElementById('night-pass-prompt').style.display = 'none';
  const actionArea = document.getElementById('night-action-area');
  actionArea.style.display = 'flex';

  let html = `<div class="your-role">${role.name} - ${role.ability}</div>`;

  // Show previous night results for this player
  const playerResults = game.nightResults.filter(r => r.playerIndex === playerIndex);
  if (playerResults.length > 0) {
    html += playerResults.map(r =>
      `<div class="night-result ${r.type}">${r.message}</div>`
    ).join('');
  }

  // Build target list based on role
  if (role.nightAction === 'self') {
    // Self-targeted abilities (Veteran alert, Survivor vest, Medusa gaze)
    if (role.id === 'veteran') {
      html += `<p class="mt-2">Preostalo opreznosti: ${player.alertUses}</p>`;
      html += `
        <button class="btn btn-primary btn-full mt-1" onclick="submitNightAction(${playerIndex}, [${playerIndex}])">
          Budi na oprezu
        </button>
        <button class="skip-action" onclick="submitNightAction(${playerIndex}, [])">Preskoči noćnu akciju</button>
      `;
    } else if (role.id === 'survivor') {
      html += `<p class="mt-2">Preostalo prsluka: ${player.vestUses}</p>`;
      html += `
        <button class="btn btn-primary btn-full mt-1" onclick="submitNightAction(${playerIndex}, [${playerIndex}])">
          Stavi neprobojni prsluk
        </button>
        <button class="skip-action" onclick="submitNightAction(${playerIndex}, [])">Preskoči noćnu akciju</button>
      `;
    } else if (role.id === 'medusa') {
      html += `
        <button class="btn btn-primary btn-full mt-1" onclick="submitNightAction(${playerIndex}, [${playerIndex}])">
          Aktiviraj kameni pogled
        </button>
        <button class="skip-action" onclick="submitNightAction(${playerIndex}, [])">Preskoči noćnu akciju</button>
      `;
    } else if (role.id === 'amnesiac') {
      // Amnesiac chooses from graveyard
      if (game.graveyard.length > 0) {
        html += `<h3 class="mt-2 mb-1">Izaberi ulogu s groblja:</h3>`;
        html += `<div class="target-list">`;
        for (const dead of game.graveyard) {
          if (!dead.cleaned) {
            const deadRole = getRoleById(dead.roleId);
            html += `<button class="target-btn" onclick="submitAmnesiacChoice(${playerIndex}, '${dead.roleId}')">${deadRole.name} (${game.players[dead.playerIndex].name})</button>`;
          }
        }
        html += `</div>`;
      }
      html += `<button class="skip-action" onclick="submitNightAction(${playerIndex}, [])">Preskoči</button>`;
    }
  } else if (role.targetCount === 2) {
    // Two-target abilities (Transporter, Witch, Coven Leader)
    html += `<h3 class="mt-2 mb-1">Izaberi ${role.id === 'transporter' ? 'dvije osobe za zamjenu' : 'metu i cilj'}:</h3>`;
    html += `<div id="multi-target-selection">`;
    html += `<p id="multi-target-status" class="mb-1" style="color: var(--text-muted);">Izaberi prvu metu:</p>`;
    html += `<div class="target-list" id="target-list-multi">`;
    game.players.forEach((p, i) => {
      if (p.alive && (role.canTargetSelf || i !== playerIndex)) {
        html += `<button class="target-btn" data-index="${i}" onclick="selectMultiTarget(${playerIndex}, ${i})">${p.name}</button>`;
      }
    });
    html += `</div></div>`;
    html += `<button class="skip-action" onclick="submitNightAction(${playerIndex}, [])">Preskoči</button>`;
  } else if (role.targetCount === 1) {
    // Single target
    html += `<h3 class="mt-2 mb-1">Izaberi metu:</h3>`;
    html += `<div class="target-list">`;

    // Arsonist special: can douse or ignite
    if (role.id === 'arsonist') {
      html += `<button class="target-btn" style="border-color: var(--warning); color: var(--warning);" onclick="submitNightAction(${playerIndex}, [-1])">🔥 Zapali sve polivene!</button>`;
    }

    game.players.forEach((p, i) => {
      if (p.alive && (role.canTargetSelf || i !== playerIndex)) {
        const extra = (role.id === 'arsonist' && p.doused) ? ' 💧' : '';
        html += `<button class="target-btn" data-index="${i}" onclick="submitNightAction(${playerIndex}, [${i}])">${p.name}${extra}</button>`;
      }
    });
    html += `</div>`;
    html += `<button class="skip-action" onclick="submitNightAction(${playerIndex}, [])">Preskoči noćnu akciju</button>`;
  } else if (role.nightAction === 'passive') {
    // Psychic - auto-generated vision
    html += `<div class="night-result info">${generatePsychicVision(playerIndex)}</div>`;
    html += `<button class="btn btn-primary btn-full mt-2" onclick="submitNightAction(${playerIndex}, [])">Razumijem</button>`;
  }

  actionArea.innerHTML = html;
}

// Multi-target selection state
let multiTargets = [];

function selectMultiTarget(playerIndex, targetIndex) {
  multiTargets.push(targetIndex);

  if (multiTargets.length === 1) {
    document.getElementById('multi-target-status').textContent = `Prva meta: ${game.players[targetIndex].name}. Izaberi drugu metu:`;
    // Highlight selected
    document.querySelectorAll('#target-list-multi .target-btn').forEach(btn => {
      if (parseInt(btn.dataset.index) === targetIndex) {
        btn.classList.add('selected');
      }
    });
  } else if (multiTargets.length >= 2) {
    submitNightAction(playerIndex, [...multiTargets]);
    multiTargets = [];
  }
}

function submitAmnesiacChoice(playerIndex, roleId) {
  game.players[playerIndex].roleId = roleId;
  const role = getRoleById(roleId);
  // Set up charges if applicable
  if (role.charges) {
    if (role.id === 'veteran') game.players[playerIndex].alertUses = role.charges;
    else if (role.id === 'vigilante') game.players[playerIndex].bulletUses = role.charges;
    else if (role.id === 'survivor') game.players[playerIndex].vestUses = role.charges;
  }
  submitNightAction(playerIndex, []);
}

function submitNightAction(playerIndex, targets) {
  const player = game.players[playerIndex];
  const role = getRoleById(player.roleId);

  game.nightActions.push({
    playerIndex,
    roleId: player.roleId,
    action: role.nightAction,
    targets,
    priority: role.priority || 0
  });

  // Decrement charges
  if (targets.length > 0) {
    if (role.id === 'veteran') player.alertUses--;
    if (role.id === 'vigilante') player.bulletUses--;
    if (role.id === 'survivor') player.vestUses--;
    if (role.id === 'forger') player.forgeUses--;
    if (role.id === 'janitor') player.cleanUses--;
  }

  game.nightQueueIndex++;
  multiTargets = [];
  showNightPassDevice();
}

// ==================== NIGHT RESOLUTION ====================

function resolveNight() {
  // Sort actions by priority
  const actions = [...game.nightActions].sort((a, b) => a.priority - b.priority);

  const killed = new Set();
  const healed = new Set();
  const roleBlocked = new Set();
  const attacked = new Set();
  let transportSwaps = [];
  const cleaned = new Set();

  // Pass 1: Role blocks (Escort, Consort)
  for (const action of actions) {
    if (action.action === 'roleblock' && action.targets.length > 0) {
      roleBlocked.add(action.targets[0]);
      game.players[action.targets[0]].roleBlocked = true;

      // Serial Killer kills role blockers
      if (game.players[action.targets[0]].roleId === 'serial_killer') {
        killed.add(action.playerIndex);
      }
    }
  }

  // Pass 2: Transporter swaps
  for (const action of actions) {
    if (action.action === 'transport' && action.targets.length === 2 && !roleBlocked.has(action.playerIndex)) {
      transportSwaps.push(action.targets);
    }
  }

  // Apply transport swaps to all subsequent actions
  function applyTransport(targetIndex) {
    for (const [a, b] of transportSwaps) {
      if (targetIndex === a) return b;
      if (targetIndex === b) return a;
    }
    return targetIndex;
  }

  // Pass 3: Protections (Doctor, Bodyguard, Crusader, Trapper, Survivor, Guardian Angel)
  for (const action of actions) {
    if (roleBlocked.has(action.playerIndex)) continue;
    if (action.action === 'heal' && action.targets.length > 0) {
      let target = action.targets[0];
      if (action.roleId !== 'guardian_angel') {
        target = applyTransport(target);
      }
      healed.add(target);
      game.players[target].healed = true;
    }
    if (action.action === 'self' && action.roleId === 'survivor' && action.targets.length > 0) {
      healed.add(action.playerIndex);
      game.players[action.playerIndex].healed = true;
    }
  }

  // Pass 4: Investigations
  for (const action of actions) {
    if (roleBlocked.has(action.playerIndex)) continue;
    if (action.action === 'investigate' && action.targets.length > 0) {
      let target = applyTransport(action.targets[0]);
      const targetPlayer = game.players[target];
      const targetRole = getRoleById(targetPlayer.roleId);

      let resultMsg = '';
      switch (action.roleId) {
        case 'sheriff':
          const isSuspicious = targetRole.faction === 'mafia' ||
            (targetRole.faction === 'neutral' && ['serial_killer', 'werewolf'].includes(targetPlayer.roleId));
          // Godfather appears innocent
          if (targetPlayer.roleId === 'godfather') {
            resultMsg = `${targetPlayer.name} nije sumnjiv.`;
          } else if (isSuspicious) {
            resultMsg = `${targetPlayer.name} je sumnjiv!`;
          } else {
            resultMsg = `${targetPlayer.name} nije sumnjiv.`;
          }
          break;

        case 'investigator':
          resultMsg = getInvestigationResult(targetPlayer.roleId);
          break;

        case 'lookout':
          // Find who visited this target
          const visitors = actions
            .filter(a => a.targets.includes(target) && a.playerIndex !== action.playerIndex)
            .map(a => game.players[a.playerIndex].name);
          resultMsg = visitors.length > 0
            ? `${targetPlayer.name} su posjetili: ${visitors.join(', ')}`
            : `Niko nije posjetio ${targetPlayer.name}.`;
          break;

        case 'tracker':
          const trackedAction = actions.find(a => a.playerIndex === target && a.targets.length > 0);
          if (trackedAction && trackedAction.targets[0] >= 0) {
            resultMsg = `${targetPlayer.name} je posjetio/la ${game.players[trackedAction.targets[0]].name}.`;
          } else {
            resultMsg = `${targetPlayer.name} nikoga nije posjetio/la.`;
          }
          break;

        case 'spy':
          const visitsToTarget = actions
            .filter(a => a.targets.includes(target))
            .map(a => {
              const r = getRoleById(a.roleId);
              return r.faction === 'mafia' ? 'Mafija' : 'Neko';
            });
          resultMsg = visitsToTarget.length > 0
            ? `${targetPlayer.name} je posjećen od: ${visitsToTarget.join(', ')}`
            : `${targetPlayer.name} nije posjećen.`;
          break;

        case 'consigliere':
          resultMsg = `${targetPlayer.name} je ${targetRole.name}!`;
          break;

        case 'vampire_hunter':
          if (targetPlayer.roleId === 'vampire') {
            resultMsg = `${targetPlayer.name} je Vampir!`;
          } else {
            resultMsg = `${targetPlayer.name} nije Vampir.`;
          }
          break;
      }

      if (resultMsg) {
        game.nightResults.push({
          playerIndex: action.playerIndex,
          message: resultMsg,
          type: 'info'
        });
      }
    }
  }

  // Psychic passive vision (already shown during night)

  // Pass 5: Kills
  for (const action of actions) {
    if (roleBlocked.has(action.playerIndex)) continue;

    if (action.action === 'kill' && action.targets.length > 0) {
      let target = applyTransport(action.targets[0]);

      // Veteran alert - kills visitors instead
      if (action.roleId === 'veteran' && action.targets.includes(action.playerIndex)) {
        // Veteran is on alert - will be handled below
        game.players[action.playerIndex].onAlert = true;
        continue;
      }

      attacked.add(target);

      if (!healed.has(target)) {
        killed.add(target);
      } else {
        game.nightResults.push({
          playerIndex: target,
          message: 'Neko te je pokušao ubiti, ali si bio/la zaštićen/a!',
          type: 'success'
        });
      }
    }

    // Arsonist ignite
    if (action.action === 'douse' && action.targets.length > 0) {
      if (action.targets[0] === -1) {
        // Ignite all doused
        game.players.forEach((p, i) => {
          if (p.doused && p.alive) {
            if (!healed.has(i)) {
              killed.add(i);
            }
          }
        });
      } else {
        let target = applyTransport(action.targets[0]);
        game.players[target].doused = true;
      }
    }

    // Hex
    if (action.action === 'hex' && action.targets.length > 0) {
      let target = applyTransport(action.targets[0]);
      game.players[target].hexed = true;
      // Check if all alive non-coven are hexed
      const allHexed = game.players.every(p =>
        !p.alive || getRoleById(p.roleId).faction === 'coven' || p.hexed
      );
      if (allHexed) {
        game.players.forEach((p, i) => {
          if (p.alive && p.hexed && getRoleById(p.roleId).faction !== 'coven') {
            killed.add(i);
          }
        });
      }
    }

    // Poison
    if (action.action === 'poison' && action.targets.length > 0) {
      let target = applyTransport(action.targets[0]);
      game.players[target].poisoned = true;
    }

    // Infect (Plaguebearer)
    if (action.action === 'infect' && action.targets.length > 0) {
      let target = applyTransport(action.targets[0]);
      game.players[target].infected = true;
    }

    // Convert (Vampire)
    if (action.action === 'convert' && action.targets.length > 0) {
      let target = applyTransport(action.targets[0]);
      const targetRole = getRoleById(game.players[target].roleId);
      if (targetRole.faction === 'town') {
        game.players[target].roleId = 'vampire';
        game.nightResults.push({
          playerIndex: target,
          message: 'Pretvoren si u Vampira!',
          type: 'danger'
        });
      }
    }

    // Witch/Coven Leader control
    if (action.action === 'control' && action.targets.length >= 2) {
      // Redirect target[0]'s action to target[1]
      const controlledAction = game.nightActions.find(a => a.playerIndex === action.targets[0]);
      if (controlledAction) {
        controlledAction.targets = [action.targets[1]];
      }
    }

    // Blackmailer
    if (action.roleId === 'blackmailer' && action.targets.length > 0) {
      let target = applyTransport(action.targets[0]);
      game.players[target].blackmailed = true;
    }

    // Janitor clean
    if (action.roleId === 'janitor' && action.targets.length > 0) {
      cleaned.add(applyTransport(action.targets[0]));
    }
  }

  // Veteran on alert kills visitors
  game.players.forEach((p, vetIdx) => {
    if (p.onAlert) {
      const visitors = actions.filter(a =>
        a.targets.includes(vetIdx) && a.playerIndex !== vetIdx
      );
      visitors.forEach(v => {
        killed.add(v.playerIndex);
      });
      p.onAlert = false;
    }
  });

  // Apply poison from previous night
  game.players.forEach((p, i) => {
    if (p.poisoned && p.alive && !healed.has(i)) {
      // Poison kills after one night
      killed.add(i);
      p.poisoned = false;
    } else if (p.poisoned && healed.has(i)) {
      p.poisoned = false;
      game.nightResults.push({
        playerIndex: i,
        message: 'Bio/la si otrovan/a, ali si izliječen/a!',
        type: 'success'
      });
    }
  });

  // Process deaths
  game.deaths = [];
  killed.forEach(idx => {
    if (game.players[idx].alive) {
      game.players[idx].alive = false;
      const isClean = cleaned.has(idx);
      game.deaths.push({
        playerIndex: idx,
        cleaned: isClean
      });
      game.graveyard.push({
        playerIndex: idx,
        roleId: game.players[idx].roleId,
        dayDied: game.dayNumber,
        cleaned: isClean
      });
    }
  });

  showMorningReport();
}

function generatePsychicVision(playerIndex) {
  const alivePlayers = game.players
    .map((p, i) => ({ ...p, index: i }))
    .filter(p => p.alive && p.index !== playerIndex);

  if (game.dayNumber % 2 === 1) {
    // Odd night: 3 names, at least 1 evil
    const evilPlayers = alivePlayers.filter(p => {
      const r = getRoleById(p.roleId);
      return r.faction !== 'town';
    });
    const goodPlayers = alivePlayers.filter(p => {
      const r = getRoleById(p.roleId);
      return r.faction === 'town';
    });

    const result = [];
    if (evilPlayers.length > 0) result.push(evilPlayers[Math.floor(Math.random() * evilPlayers.length)]);
    while (result.length < 3 && goodPlayers.length > 0) {
      const pick = goodPlayers.splice(Math.floor(Math.random() * goodPlayers.length), 1)[0];
      if (pick && !result.includes(pick)) result.push(pick);
    }
    while (result.length < 3 && alivePlayers.length > result.length) {
      const pick = alivePlayers[Math.floor(Math.random() * alivePlayers.length)];
      if (!result.includes(pick)) result.push(pick);
    }

    const names = shuffleArray(result).map(p => p.name).join(', ');
    return `Vizija: Jedan od ovih igrača je zao: ${names}`;
  } else {
    // Even night: 2 names, at least 1 good
    const goodPlayers = alivePlayers.filter(p => getRoleById(p.roleId).faction === 'town');
    const evilPlayers = alivePlayers.filter(p => getRoleById(p.roleId).faction !== 'town');

    const result = [];
    if (goodPlayers.length > 0) result.push(goodPlayers[Math.floor(Math.random() * goodPlayers.length)]);
    if (evilPlayers.length > 0) result.push(evilPlayers[Math.floor(Math.random() * evilPlayers.length)]);
    else if (goodPlayers.length > 1) {
      const pick = goodPlayers.filter(p => !result.includes(p));
      if (pick.length > 0) result.push(pick[Math.floor(Math.random() * pick.length)]);
    }

    const names = shuffleArray(result).map(p => p.name).join(', ');
    return `Vizija: Jedan od ovih igrača je dobar: ${names}`;
  }
}

// ==================== MORNING REPORT ====================

function showMorningReport() {
  game.phase = GameState.MORNING;
  showScreen('morning-report');

  document.getElementById('morning-day-number').textContent = `Dan ${game.dayNumber}`;

  const container = document.getElementById('death-list');

  if (game.deaths.length === 0) {
    container.innerHTML = `<div class="no-deaths">Mirna noć - niko nije umro!</div>`;
  } else {
    container.innerHTML = game.deaths.map(d => {
      const player = game.players[d.playerIndex];
      const role = getRoleById(player.roleId);
      const roleName = d.cleaned ? '(Uloga očišćena)' : role.name;
      return `
        <div class="death-announcement">
          <div class="victim-name">${player.name}</div>
          <div class="death-cause">Pronađen/a mrtav/a</div>
          <div class="victim-role">${roleName}</div>
        </div>
      `;
    }).join('');
  }

  // Check win condition
  const winner = checkWinCondition();
  if (winner) {
    setTimeout(() => showGameOver(winner), 2000);
    return;
  }
}

function goToDiscussion() {
  startDiscussion();
}

// ==================== DISCUSSION PHASE ====================

function startDiscussion() {
  game.phase = GameState.DISCUSSION;
  showScreen('discussion');

  document.getElementById('discussion-day-number').textContent = `Dan ${game.dayNumber} - Diskusija`;

  // Show alive players
  const container = document.getElementById('alive-players-discussion');
  container.innerHTML = game.players.map((p, i) => {
    let cls = 'alive-player';
    if (!p.alive) cls += ' dead';
    if (p.blackmailed && p.alive) cls += ' blackmailed';
    return `<span class="${cls}">${p.name}${!p.alive ? ' ✝' : ''}</span>`;
  }).join('');

  // Timer
  let seconds = game.discussionSeconds;
  updateTimerDisplay(seconds);

  if (game.discussionTimer) clearInterval(game.discussionTimer);

  game.discussionTimer = setInterval(() => {
    seconds--;
    updateTimerDisplay(seconds);
    if (seconds <= 0) {
      clearInterval(game.discussionTimer);
      game.discussionTimer = null;
    }
  }, 1000);
}

function updateTimerDisplay(seconds) {
  const display = document.getElementById('timer-display');
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  display.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;

  display.className = 'timer-display';
  if (seconds <= 15) display.classList.add('danger');
  else if (seconds <= 30) display.classList.add('warning');
}

function skipToVoting() {
  if (game.discussionTimer) {
    clearInterval(game.discussionTimer);
    game.discussionTimer = null;
  }
  startVoting();
}

// ==================== VOTING PHASE ====================

function startVoting() {
  game.phase = GameState.VOTING_PASS;
  game.votes = {};
  game.currentPlayerIndex = 0;

  // Find first alive player
  while (game.currentPlayerIndex < game.players.length && !game.players[game.currentPlayerIndex].alive) {
    game.currentPlayerIndex++;
  }

  showVotingPassDevice();
}

function showVotingPassDevice() {
  // Skip dead players
  while (game.currentPlayerIndex < game.players.length && !game.players[game.currentPlayerIndex].alive) {
    game.currentPlayerIndex++;
  }

  if (game.currentPlayerIndex >= game.players.length) {
    tallyVotes();
    return;
  }

  showScreen('voting');
  document.getElementById('voting-day-number').textContent = `Dan ${game.dayNumber} - Glasanje`;

  const player = game.players[game.currentPlayerIndex];

  const passPrompt = document.getElementById('voting-pass-prompt');
  const voteArea = document.getElementById('vote-area');

  passPrompt.style.display = 'flex';
  voteArea.style.display = 'none';

  document.getElementById('voting-player-name').textContent = player.name;
}

function revealVoting() {
  document.getElementById('voting-pass-prompt').style.display = 'none';
  const voteArea = document.getElementById('vote-area');
  voteArea.style.display = 'block';

  const player = game.players[game.currentPlayerIndex];

  // Mayor's vote counts 3x
  const isMayor = player.roleId === 'mayor' && game.revealedMayor === game.currentPlayerIndex;

  let html = `<h3 class="mb-1">Glasaj za osobu koju želiš optužiti:</h3>`;
  if (isMayor) html += `<p style="color: var(--gold);">Tvoj glas vrijedi 3x (Gradonačelnik)</p>`;
  html += `<div class="vote-target-list">`;

  game.players.forEach((p, i) => {
    if (p.alive && i !== game.currentPlayerIndex) {
      html += `<button class="vote-btn" onclick="submitVote(${i})">${p.name}</button>`;
    }
  });

  html += `</div>`;
  html += `<button class="btn btn-ghost btn-full mt-2" onclick="submitVote(-1)">Preskoči glasanje</button>`;

  voteArea.innerHTML = html;
}

function submitVote(targetIndex) {
  const voteWeight = (game.players[game.currentPlayerIndex].roleId === 'mayor' &&
    game.revealedMayor === game.currentPlayerIndex) ? 3 : 1;

  if (targetIndex >= 0) {
    game.votes[game.currentPlayerIndex] = { target: targetIndex, weight: voteWeight };
  }

  game.currentPlayerIndex++;
  showVotingPassDevice();
}

function tallyVotes() {
  // Count votes
  const voteCounts = {};
  for (const [voterIdx, vote] of Object.entries(game.votes)) {
    const target = vote.target;
    voteCounts[target] = (voteCounts[target] || 0) + vote.weight;
  }

  // Find max votes
  let maxVotes = 0;
  let maxTarget = -1;
  for (const [target, count] of Object.entries(voteCounts)) {
    if (count > maxVotes) {
      maxVotes = count;
      maxTarget = parseInt(target);
    }
  }

  const aliveCount = game.players.filter(p => p.alive).length;
  const majority = Math.floor(aliveCount / 2) + 1;

  if (maxVotes >= majority && maxTarget >= 0) {
    // Someone is put on trial
    game.accusedIndex = maxTarget;
    startTrial();
  } else {
    // No majority - go to night
    showScreen('voting-result');
    document.getElementById('voting-result-text').textContent = 'Nema dovoljno glasova za optužbu. Grad ide na spavanje.';
    setTimeout(() => startNight(), 2500);
  }
}

// ==================== TRIAL PHASE ====================

function startTrial() {
  game.phase = GameState.TRIAL;
  showScreen('trial');

  const accused = game.players[game.accusedIndex];
  document.getElementById('trial-day-number').textContent = `Dan ${game.dayNumber} - Suđenje`;
  document.getElementById('accused-name').textContent = accused.name;

  game.judgmentVotes = {};
}

function startJudgment() {
  game.phase = GameState.TRIAL_PASS;
  game.currentPlayerIndex = 0;

  // Find first alive non-accused player
  while (game.currentPlayerIndex < game.players.length &&
    (!game.players[game.currentPlayerIndex].alive || game.currentPlayerIndex === game.accusedIndex)) {
    game.currentPlayerIndex++;
  }

  showJudgmentPassDevice();
}

function showJudgmentPassDevice() {
  // Skip dead and accused players
  while (game.currentPlayerIndex < game.players.length &&
    (!game.players[game.currentPlayerIndex].alive || game.currentPlayerIndex === game.accusedIndex)) {
    game.currentPlayerIndex++;
  }

  if (game.currentPlayerIndex >= game.players.length) {
    resolveJudgment();
    return;
  }

  showScreen('judgment');
  const player = game.players[game.currentPlayerIndex];
  const accused = game.players[game.accusedIndex];

  document.getElementById('judgment-accused-name').textContent = accused.name;
  document.getElementById('judgment-pass-prompt').style.display = 'flex';
  document.getElementById('judgment-vote-area').style.display = 'none';
  document.getElementById('judgment-player-name').textContent = player.name;
}

function revealJudgment() {
  document.getElementById('judgment-pass-prompt').style.display = 'none';
  document.getElementById('judgment-vote-area').style.display = 'flex';
}

function submitJudgment(vote) {
  const voteWeight = (game.players[game.currentPlayerIndex].roleId === 'mayor' &&
    game.revealedMayor === game.currentPlayerIndex) ? 3 : 1;

  game.judgmentVotes[game.currentPlayerIndex] = { vote, weight: voteWeight };
  game.currentPlayerIndex++;
  showJudgmentPassDevice();
}

function resolveJudgment() {
  let guiltyCount = 0;
  let innocentCount = 0;
  let abstainCount = 0;

  for (const [idx, data] of Object.entries(game.judgmentVotes)) {
    if (data.vote === 'guilty') guiltyCount += data.weight;
    else if (data.vote === 'innocent') innocentCount += data.weight;
    else abstainCount += data.weight;
  }

  showScreen('verdict');
  document.getElementById('verdict-accused-name').textContent = game.players[game.accusedIndex].name;
  document.getElementById('verdict-guilty').textContent = guiltyCount;
  document.getElementById('verdict-innocent').textContent = innocentCount;
  document.getElementById('verdict-abstain').textContent = abstainCount;

  if (guiltyCount > innocentCount) {
    // Guilty - execute
    const accused = game.players[game.accusedIndex];
    const role = getRoleById(accused.roleId);
    accused.alive = false;
    game.graveyard.push({
      playerIndex: game.accusedIndex,
      roleId: accused.roleId,
      dayDied: game.dayNumber,
      cleaned: false
    });

    document.getElementById('verdict-result').innerHTML = `
      <div class="execution-display">
        <h2>Osuđen/a na smrt!</h2>
        <p class="executed-role mt-1">${accused.name} je bio/la <strong>${role.name}</strong> (${FACTIONS[role.faction.toUpperCase()].name})</p>
      </div>
    `;

    // Jester win check
    if (accused.roleId === 'jester') {
      document.getElementById('verdict-result').innerHTML += `
        <div class="night-result danger mt-1">Jester je pobijedio! Linčovali ste Jestera!</div>
      `;
    }

    document.getElementById('verdict-continue-btn').onclick = () => {
      const winner = checkWinCondition();
      if (winner) {
        showGameOver(winner);
      } else {
        startNight();
      }
    };
  } else {
    // Not guilty
    document.getElementById('verdict-result').innerHTML = `
      <div style="text-align: center;">
        <h2 style="color: var(--success);">Oslobođen/a!</h2>
        <p class="mt-1" style="color: var(--text-secondary);">${game.players[game.accusedIndex].name} je oslobođen/a optužbi.</p>
      </div>
    `;

    document.getElementById('verdict-continue-btn').onclick = () => {
      startNight();
    };
  }
}

// ==================== WIN CONDITIONS ====================

function checkWinCondition() {
  const alive = game.players.filter(p => p.alive);
  const aliveTown = alive.filter(p => getRoleById(p.roleId).faction === 'town');
  const aliveMafia = alive.filter(p => getRoleById(p.roleId).faction === 'mafia');
  const aliveCoven = alive.filter(p => getRoleById(p.roleId).faction === 'coven');
  const aliveNeutralKillers = alive.filter(p => {
    const r = getRoleById(p.roleId);
    return r.faction === 'neutral' && r.category === CATEGORIES.KILLING;
  });

  // Town wins: all evil dead
  if (aliveMafia.length === 0 && aliveCoven.length === 0 && aliveNeutralKillers.length === 0) {
    return { faction: 'town', name: 'Grad je pobijedio!' };
  }

  // Mafia wins: mafia >= remaining non-mafia
  if (aliveMafia.length > 0 && aliveMafia.length >= alive.length - aliveMafia.length) {
    return { faction: 'mafia', name: 'Mafija je pobijedila!' };
  }

  // Coven wins: coven >= remaining non-coven
  if (aliveCoven.length > 0 && aliveCoven.length >= alive.length - aliveCoven.length) {
    return { faction: 'coven', name: 'Koven je pobijedio!' };
  }

  // Neutral killer wins: only they remain (or them + non-threats)
  if (aliveNeutralKillers.length > 0 && aliveTown.length === 0 && aliveMafia.length === 0 && aliveCoven.length === 0) {
    const killerRole = getRoleById(aliveNeutralKillers[0].roleId);
    return { faction: 'neutral', name: `${killerRole.name} je pobijedio/la!` };
  }

  // All dead?
  if (alive.length === 0) {
    return { faction: 'neutral', name: 'Svi su mrtvi! Niko nije pobijedio.' };
  }

  return null;
}

// ==================== GAME OVER ====================

function showGameOver(winner) {
  game.phase = GameState.GAME_OVER;
  showScreen('game-over');

  document.getElementById('winner-text').textContent = winner.name;
  document.getElementById('winner-banner').className = `winner-banner ${winner.faction}`;

  const container = document.getElementById('all-roles-reveal');
  container.innerHTML = game.players.map((p, i) => {
    const role = getRoleById(p.roleId);
    const faction = FACTIONS[role.faction.toUpperCase()];
    return `
      <div class="reveal-card faction-${role.faction} ${!p.alive ? 'dead' : ''}">
        <div class="reveal-player">${p.name} ${!p.alive ? '✝' : '✓'}</div>
        <div class="reveal-role" style="color: ${faction.color}">${role.name} (${faction.name})</div>
      </div>
    `;
  }).join('');
}

function newGame() {
  // Reset game state but keep players
  const playerNames = game.players.map(p => p.name);
  game = {
    phase: GameState.LOBBY,
    dayNumber: 0,
    players: playerNames.map(n => createPlayer(n)),
    selectedRoles: [...game.selectedRoles],
    nightActions: [],
    nightResults: [],
    deaths: [],
    graveyard: [],
    votes: {},
    judgmentVotes: {},
    accusedIndex: null,
    currentPlayerIndex: 0,
    nightActionQueue: [],
    nightQueueIndex: 0,
    discussionTimer: null,
    discussionSeconds: 180,
    revealedMayor: null,
    executionerTarget: null,
    guardianAngelTarget: null
  };

  showScreen('lobby');
  updatePlayerList();
  renderRoleSelection();
  updateStartButton();
}

// ==================== MAYOR REVEAL ====================

function revealMayor() {
  const mayorIndex = game.players.findIndex(p => p.roleId === 'mayor' && p.alive);
  if (mayorIndex >= 0 && game.revealedMayor === null) {
    game.revealedMayor = mayorIndex;
    alert(`${game.players[mayorIndex].name} se otkrio kao Gradonačelnik! Njihov glas sada vrijedi 3x.`);
  }
}

// ==================== UTILITIES ====================

function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Handle Enter key in player name input
document.addEventListener('DOMContentLoaded', () => {
  initLobby();

  const input = document.getElementById('player-name-input');
  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        addPlayer();
      }
    });
  }
});
