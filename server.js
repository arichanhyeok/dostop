const express = require('express');
const http = require('http');
const path = require('path');
const os = require('os');
const { WebSocketServer } = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;
const POINT_VALUE = 1000;
const rooms = new Map();

function createFullDeck() {
  return [
    { id: '1a', month: 1, type: 'gwang', name: '1월 광 (송학)' },
    { id: '1b', month: 1, type: 'ddi', ribbon: 'hong', name: '1월 홍단' },
    { id: '1c', month: 1, type: 'pi', piVal: 1, variant: 1, name: '1월 피' },
    { id: '1d', month: 1, type: 'pi', piVal: 1, variant: 2, name: '1월 피' },

    { id: '2a', month: 2, type: 'yeol', godori: true, name: '2월 열끗 (고도리)' },
    { id: '2b', month: 2, type: 'ddi', ribbon: 'hong', name: '2월 홍단' },
    { id: '2c', month: 2, type: 'pi', piVal: 1, variant: 1, name: '2월 피' },
    { id: '2d', month: 2, type: 'pi', piVal: 1, variant: 2, name: '2월 피' },

    { id: '3a', month: 3, type: 'gwang', name: '3월 광 (벚꽃)' },
    { id: '3b', month: 3, type: 'ddi', ribbon: 'hong', name: '3월 홍단' },
    { id: '3c', month: 3, type: 'pi', piVal: 1, variant: 1, name: '3월 피' },
    { id: '3d', month: 3, type: 'pi', piVal: 1, variant: 2, name: '3월 피' },

    { id: '4a', month: 4, type: 'yeol', godori: true, name: '4월 열끗 (고도리)' },
    { id: '4b', month: 4, type: 'ddi', ribbon: 'cho', name: '4월 초단' },
    { id: '4c', month: 4, type: 'pi', piVal: 1, variant: 1, name: '4월 피' },
    { id: '4d', month: 4, type: 'pi', piVal: 1, variant: 2, name: '4월 피' },

    { id: '5a', month: 5, type: 'yeol', name: '5월 열끗 (난초)' },
    { id: '5b', month: 5, type: 'ddi', ribbon: 'cho', name: '5월 초단' },
    { id: '5c', month: 5, type: 'pi', piVal: 1, variant: 1, name: '5월 피' },
    { id: '5d', month: 5, type: 'pi', piVal: 1, variant: 2, name: '5월 피' },

    { id: '6a', month: 6, type: 'yeol', name: '6월 열끗 (나비)' },
    { id: '6b', month: 6, type: 'ddi', ribbon: 'cheong', name: '6월 청단' },
    { id: '6c', month: 6, type: 'pi', piVal: 1, variant: 1, name: '6월 피' },
    { id: '6d', month: 6, type: 'pi', piVal: 1, variant: 2, name: '6월 피' },

    { id: '7a', month: 7, type: 'yeol', name: '7월 열끗 (멧돼지)' },
    { id: '7b', month: 7, type: 'ddi', ribbon: 'cho', name: '7월 초단' },
    { id: '7c', month: 7, type: 'pi', piVal: 1, variant: 1, name: '7월 피' },
    { id: '7d', month: 7, type: 'pi', piVal: 1, variant: 2, name: '7월 피' },

    { id: '8a', month: 8, type: 'gwang', name: '8월 광 (보름달)' },
    { id: '8b', month: 8, type: 'yeol', godori: true, name: '8월 열끗 (고도리)' },
    { id: '8c', month: 8, type: 'pi', piVal: 1, variant: 1, name: '8월 피' },
    { id: '8d', month: 8, type: 'pi', piVal: 1, variant: 2, name: '8월 피' },

    { id: '9a', month: 9, type: 'yeol', gukjin: true, name: '9월 국진 (열/쌍피)' },
    { id: '9b', month: 9, type: 'ddi', ribbon: 'cheong', name: '9월 청단' },
    { id: '9c', month: 9, type: 'pi', piVal: 1, variant: 1, name: '9월 피' },
    { id: '9d', month: 9, type: 'pi', piVal: 1, variant: 2, name: '9월 피' },

    { id: '10a', month: 10, type: 'yeol', name: '10월 열끗 (사슴)' },
    { id: '10b', month: 10, type: 'ddi', ribbon: 'cheong', name: '10월 청단' },
    { id: '10c', month: 10, type: 'pi', piVal: 1, variant: 1, name: '10월 피' },
    { id: '10d', month: 10, type: 'pi', piVal: 1, variant: 2, name: '10월 피' },

    { id: '11a', month: 11, type: 'gwang', name: '11월 광 (봉황)' },
    { id: '11b', month: 11, type: 'pi', piVal: 2, doublePi: true, name: '11월 쌍피' },
    { id: '11c', month: 11, type: 'pi', piVal: 1, variant: 1, name: '11월 피' },
    { id: '11d', month: 11, type: 'pi', piVal: 1, variant: 2, name: '11월 피' },

    { id: '12a', month: 12, type: 'gwang', rainGwang: true, name: '12월 비광' },
    { id: '12b', month: 12, type: 'yeol', name: '12월 열끗 (제비)' },
    { id: '12c', month: 12, type: 'ddi', ribbon: 'rain', name: '12월 비단' },
    { id: '12d', month: 12, type: 'pi', piVal: 2, doublePi: true, name: '12월 쌍피' },
  ];
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function generateRoomCode() {
  let code;
  do {
    code = String(Math.floor(1000 + Math.random() * 9000));
  } while (rooms.has(code));
  return code;
}

function makePlayer(id, name, isAI = false, ws = null) {
  return {
    id,
    name,
    isAI,
    ws,
    money: 100000,
    hand: [],
    captured: [],
    goCount: 0,
    lastGoScore: 0,
    shakeCount: 0,
    gukjinAsPi: true,
  };
}

function calculateScore(player, overrideGukjin = null) {
  const cards = player.captured;
  const useGukjinAsPi = overrideGukjin !== null ? overrideGukjin : player.gukjinAsPi;

  const gwangs = cards.filter(c => c.type === 'gwang');
  const yeols = cards.filter(c => c.type === 'yeol' && !(c.gukjin && useGukjinAsPi));
  const ddis = cards.filter(c => c.type === 'ddi');
  const pis = cards.filter(c => c.type === 'pi' || (c.gukjin && useGukjinAsPi));

  let gwangScore = 0;
  const hasRainGwang = gwangs.some(c => c.rainGwang);
  if (gwangs.length === 5) gwangScore = 15;
  else if (gwangs.length === 4) gwangScore = 4;
  else if (gwangs.length === 3) gwangScore = hasRainGwang ? 2 : 3;

  let yeolScore = yeols.length >= 5 ? yeols.length - 4 : 0;
  const hasGodori = yeols.filter(c => c.godori).length === 3;
  if (hasGodori) yeolScore += 5;

  let ddiScore = ddis.length >= 5 ? ddis.length - 4 : 0;
  const hasHong = ddis.filter(c => c.ribbon === 'hong').length === 3;
  const hasCheong = ddis.filter(c => c.ribbon === 'cheong').length === 3;
  const hasCho = ddis.filter(c => c.ribbon === 'cho').length === 3;
  if (hasHong) ddiScore += 3;
  if (hasCheong) ddiScore += 3;
  if (hasCho) ddiScore += 3;

  let piCount = 0;
  pis.forEach(c => {
    if (c.gukjin && useGukjinAsPi) piCount += 2;
    else piCount += (c.piVal || 1);
  });
  const piScore = piCount >= 10 ? piCount - 9 : 0;

  const total = gwangScore + yeolScore + ddiScore + piScore;
  const combos = [];
  if (gwangs.length === 5) combos.push('오광');
  else if (gwangs.length === 4) combos.push('사광');
  else if (gwangs.length === 3) combos.push(hasRainGwang ? '비삼광' : '삼광');
  if (hasGodori) combos.push('고도리');
  if (hasHong) combos.push('홍단');
  if (hasCheong) combos.push('청단');
  if (hasCho) combos.push('초단');

  return {
    total, gwangScore, yeolScore, ddiScore, piScore,
    gwangCount: gwangs.length, yeolCount: yeols.length, ddiCount: ddis.length, piCount,
    gwangs, yeols, ddis, pis, combos,
    hasGukjin: cards.some(c => c.gukjin)
  };
}

function optimizeGukjin(player) {
  if (!player.captured.some(c => c.gukjin)) return;
  if (player.isAI) {
    const asPi = calculateScore(player, true).total;
    const asYeol = calculateScore(player, false).total;
    player.gukjinAsPi = asPi >= asYeol;
  }
}

function calculateFinalPayout(room, winnerIdx) {
  const winner = room.activePlayers[winnerIdx];
  optimizeGukjin(winner);
  const wScore = calculateScore(winner);
  const goes = winner.goCount;
  const baseWithGo = wScore.total + goes;

  let winnerMult = 1;
  const winnerMultReasons = [];
  if (goes >= 3) {
    const goMult = Math.pow(2, goes - 2);
    winnerMult *= goMult;
    winnerMultReasons.push(`${goes}고 (x${goMult})`);
  }
  if (wScore.yeolCount >= 7) {
    winnerMult *= 2;
    winnerMultReasons.push('멍따 (x2)');
  }
  if (winner.shakeCount > 0) {
    const sm = Math.pow(2, winner.shakeCount);
    winnerMult *= sm;
    winnerMultReasons.push(`흔들기/폭탄 (x${sm})`);
  }
  if (room.nagariMult > 1) {
    winnerMult *= room.nagariMult;
    winnerMultReasons.push(`나가리 (x${room.nagariMult})`);
  }

  const pibakMax = room.activePlayers.length === 2 ? 7 : 5;
  const loserBreakdowns = [];
  let totalMoneyWon = 0;

  room.activePlayers.forEach((p, idx) => {
    if (idx === winnerIdx) return;
    const lScore = calculateScore(p);
    let mult = winnerMult;
    const reasons = [...winnerMultReasons];

    if (wScore.piScore > 0 && lScore.piCount >= 1 && lScore.piCount <= pibakMax) {
      mult *= 2;
      reasons.push('피박 (x2)');
    }
    if (wScore.gwangScore > 0 && lScore.gwangCount === 0) {
      mult *= 2;
      reasons.push('광박 (x2)');
    }
    if (p.goCount > 0) {
      mult *= 2;
      reasons.push('고박 (x2)');
    }

    const finalPts = baseWithGo * mult;
    const owed = finalPts * POINT_VALUE;
    const actual = Math.min(owed, p.money);
    totalMoneyWon += actual;
    loserBreakdowns.push({ id: p.id, name: p.name, mult, reasons, finalPts, owed, actual });
  });

  return { wScore, baseWithGo, goes, loserBreakdowns, totalMoneyWon };
}

function sendTo(ws, payload) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastRoom(room, extra = {}) {
  room.roster.forEach(viewer => {
    if (!viewer.ws || viewer.isAI) return;
    const statePayload = {
      type: 'room_state',
      roomCode: room.code,
      phase: room.phase, // 'lobby' | 'playing' | 'round_over'
      hostId: room.hostId,
      myId: viewer.id,
      round: room.round,
      nagariMult: room.nagariMult,
      turnIdx: room.turnIdx,
      busy: room.busy,
      statusText: room.statusText,
      deckCount: room.deck.length,
      floor: room.floor,
      flipCard: room.flipCard,
      lastGwangPalgiInfo: room.lastGwangPalgiInfo,
      roundResult: room.roundResult,
      roster: room.roster.map(p => ({
        id: p.id, name: p.name, isAI: p.isAI, money: p.money
      })),
      restingPlayers: room.restingPlayers.map(p => ({
        id: p.id, name: p.name, money: p.money
      })),
      activePlayers: room.activePlayers.map(p => ({
        id: p.id,
        name: p.name,
        isAI: p.isAI,
        money: p.money,
        handCount: p.hand.length,
        hand: p.id === viewer.id ? p.hand : undefined,
        goCount: p.goCount,
        shakeCount: p.shakeCount,
        gukjinAsPi: p.gukjinAsPi,
        score: calculateScore(p),
      })),
      pendingPrompt: room.pendingPrompt && room.pendingPrompt.playerId === viewer.id
        ? room.pendingPrompt
        : null,
      ...extra
    };
    sendTo(viewer.ws, statePayload);
  });
}

function broadcastEvent(room, eventName, data = {}) {
  room.roster.forEach(p => {
    if (p.ws && !p.isAI) sendTo(p.ws, { type: eventName, ...data });
  });
}

function cardValueForAI(c) {
  if (c.type === 'gwang') return 50;
  if (c.gukjin) return 35;
  if (c.godori) return 30;
  if (c.doublePi) return 26;
  if (c.type === 'yeol') return 18;
  if (c.type === 'ddi') return 16;
  return 8;
}

function removeCardFromFloor(room, card) {
  const idx = room.floor.findIndex(c => c.id === card.id);
  if (idx !== -1) room.floor.splice(idx, 1);
}

function stealPiFromAllOthers(room, winnerIdx, countPerOpp) {
  const winner = room.activePlayers[winnerIdx];
  let stolen = 0;
  room.activePlayers.forEach((other, idx) => {
    if (idx === winnerIdx) return;
    for (let i = 0; i < countPerOpp; i++) {
      let pIdx = other.captured.findIndex(c => c.type === 'pi' && !c.doublePi);
      if (pIdx === -1) pIdx = other.captured.findIndex(c => c.type === 'pi' && c.doublePi);
      if (pIdx !== -1) {
        const [card] = other.captured.splice(pIdx, 1);
        winner.captured.push(card);
        stolen++;
      }
    }
  });
  if (stolen > 0) {
    broadcastEvent(room, 'toast', { text: `${winner.name}님이 피 ${stolen}장을 가져왔습니다!` });
  }
}

function askPlayerPrompt(room, playerId, promptData) {
  return new Promise(resolve => {
    room.pendingPrompt = { playerId, ...promptData };
    room._promptResolve = resolve;
    broadcastRoom(room);
  });
}

function startRound(room, starterRosterIdx = 0) {
  room.phase = 'playing';
  room.roundResult = null;
  room.lastGwangPalgiInfo = '';
  room.flipCard = null;
  room.ppeokMonths = {};
  room.busy = false;
  room.pendingPrompt = null;

  if (room.roster.length >= 4) {
    const n = room.roster.length;
    const restCount = n - 3;
    const restIndices = new Set();
    for (let k = 0; k < restCount; k++) {
      restIndices.add((room.round - 1 + k) % n);
    }
    room.restingPlayers = room.roster.filter((_, i) => restIndices.has(i));
    room.activePlayers = room.roster.filter((_, i) => !restIndices.has(i));
  } else {
    room.restingPlayers = [];
    room.activePlayers = room.roster.slice();
  }

  const numActive = room.activePlayers.length;
  const handCount = numActive === 2 ? 10 : 7;
  const floorCount = numActive === 2 ? 8 : 6;

  let deck, hands, floor;
  for (let tries = 0; tries < 10; tries++) {
    deck = shuffle(createFullDeck());
    hands = room.activePlayers.map(() => deck.splice(0, handCount));
    floor = deck.splice(0, floorCount);
    const fc = {};
    floor.forEach(c => fc[c.month] = (fc[c.month] || 0) + 1);
    if (!Object.values(fc).some(v => v >= 4)) break;
  }

  room.deck = deck;
  room.floor = floor;
  room.activePlayers.forEach((p, idx) => {
    p.hand = hands[idx];
    p.captured = [];
    p.goCount = 0;
    p.lastGoScore = 0;
    p.shakeCount = 0;
    p.gukjinAsPi = true;
  });

  if (room.restingPlayers.length > 0 && room.deck.length >= 18) {
    const restMain = room.restingPlayers[0];
    const palgiCards = room.deck.splice(0, 3);
    const hits = palgiCards.filter(c => c.type === 'gwang' || c.doublePi);
    if (hits.length > 0) {
      const perActive = hits.length * 1000;
      let totalGain = 0;
      room.activePlayers.forEach(ap => {
        const pay = Math.min(perActive, ap.money);
        ap.money -= pay;
        totalGain += pay;
      });
      restMain.money += totalGain;
      const names = hits.map(c => c.type === 'gwang' ? `${c.month}월광` : `${c.month}월쌍피`).join(', ');
      room.lastGwangPalgiInfo = `광팔기! ${restMain.name} (${names}) +₩${totalGain.toLocaleString()}`;
      broadcastEvent(room, 'callout', {
        text: '광팔기!',
        subtext: `${restMain.name}님 ${names} → +₩${totalGain.toLocaleString()}`,
        color: '#ffd54f'
      });
    } else {
      room.lastGwangPalgiInfo = `${restMain.name} 광팔기 패 없음`;
    }
  }

  room.turnIdx = starterRosterIdx % room.activePlayers.length;
  const starter = room.activePlayers[room.turnIdx];
  room.statusText = `${starter.name}님 차례입니다`;
  broadcastRoom(room);

  if (starter.isAI) {
    setTimeout(() => runAITurn(room, room.turnIdx), 700);
  }
}

async function executeTurn(room, playerIdx, cardId) {
  const player = room.activePlayers[playerIdx];
  const selectedCard = player.hand.find(c => c.id === cardId);
  if (!selectedCard) return;

  room.busy = true;
  let piStealCount = 0;
  const isHuman = !player.isAI;

  if (selectedCard.dummy) {
    player.hand = player.hand.filter(c => c.id !== selectedCard.id);
    broadcastEvent(room, 'sfx', { kind: 'slap' });
    broadcastRoom(room);
    await sleep(300);
    await resolveDeckFlipOnly(room, playerIdx, 0);
    await postTurnCheck(room, playerIdx);
    return;
  }

  const sameInHand = player.hand.filter(c => !c.dummy && c.month === selectedCard.month);
  const sameOnFloorBefore = room.floor.filter(c => c.month === selectedCard.month);

  if (sameInHand.length === 3 && sameOnFloorBefore.length === 1) {
    player.shakeCount++;
    broadcastEvent(room, 'sfx', { kind: 'special' });
    broadcastEvent(room, 'callout', {
      text: '폭탄!',
      subtext: `${player.name}: ${selectedCard.month}월 3장 동시 투하! (x2)`,
      color: '#ff5252'
    });
    const bombIds = new Set(sameInHand.map(c => c.id));
    player.hand = player.hand.filter(c => !bombIds.has(c.id));
    player.hand.push(
      { id: `dummy_${Date.now()}_1`, dummy: true, month: 99, name: '폭탄 패스권' },
      { id: `dummy_${Date.now()}_2`, dummy: true, month: 99, name: '폭탄 패스권' }
    );
    const floorMatch = sameOnFloorBefore[0];
    removeCardFromFloor(room, floorMatch);
    player.captured.push(...sameInHand, floorMatch);
    piStealCount += 1;
    broadcastRoom(room);
    await sleep(650);
    await resolveDeckFlipOnly(room, playerIdx, piStealCount);
    await postTurnCheck(room, playerIdx);
    return;
  }

  if (sameInHand.length === 3 && sameOnFloorBefore.length === 0) {
    let doShake = true;
    if (isHuman) {
      doShake = await askPlayerPrompt(room, player.id, {
        kind: 'shake',
        month: selectedCard.month
      });
    }
    if (doShake) {
      player.shakeCount++;
      broadcastEvent(room, 'sfx', { kind: 'special' });
      broadcastEvent(room, 'callout', {
        text: '흔들기!',
        subtext: `${player.name}: ${selectedCard.month}월 공개! (x2)`,
        color: '#ce93d8'
      });
      await sleep(600);
    }
  }

  player.hand = player.hand.filter(c => c.id !== selectedCard.id);
  broadcastEvent(room, 'sfx', { kind: 'slap' });

  const floorMatchesHand = room.floor.filter(c => c.month === selectedCard.month);
  let handMatchType = 'none';
  let handPickedFloorCard = null;

  if (floorMatchesHand.length === 0) {
    handMatchType = 'none';
    room.floor.push(selectedCard);
  } else if (floorMatchesHand.length === 1) {
    handMatchType = 'one';
    handPickedFloorCard = floorMatchesHand[0];
    room.floor.push(selectedCard);
  } else if (floorMatchesHand.length === 2) {
    handMatchType = 'two';
    room.floor.push(selectedCard);
    if (isHuman) {
      const pickedId = await askPlayerPrompt(room, player.id, {
        kind: 'pick_floor',
        month: selectedCard.month,
        options: floorMatchesHand
      });
      handPickedFloorCard = floorMatchesHand.find(c => c.id === pickedId) || floorMatchesHand[0];
    } else {
      handPickedFloorCard = floorMatchesHand.slice().sort((a, b) => cardValueForAI(b) - cardValueForAI(a))[0];
    }
  } else if (floorMatchesHand.length >= 3) {
    handMatchType = 'three';
    const isSelfPpeok = room.ppeokMonths[selectedCard.month] === playerIdx;
    floorMatchesHand.forEach(c => removeCardFromFloor(room, c));
    player.captured.push(selectedCard, ...floorMatchesHand);
    delete room.ppeokMonths[selectedCard.month];
    piStealCount += isSelfPpeok ? 2 : 1;
    broadcastEvent(room, 'sfx', { kind: 'special' });
    broadcastEvent(room, 'callout', {
      text: isSelfPpeok ? '자뻑 먹기!' : '뻑 먹기!',
      subtext: `피 ${isSelfPpeok ? 2 : 1}장씩 획득!`,
      color: '#ffd54f'
    });
  }

  broadcastRoom(room);
  await sleep(380);

  if (room.deck.length > 0) {
    const flipped = room.deck.pop();
    room.flipCard = flipped;
    broadcastEvent(room, 'sfx', { kind: 'slap' });
    broadcastRoom(room);
    await sleep(520);

    if (flipped.month === selectedCard.month && handMatchType !== 'three') {
      if (handMatchType === 'none') {
        removeCardFromFloor(room, selectedCard);
        player.captured.push(selectedCard, flipped);
        piStealCount += 1;
        broadcastEvent(room, 'sfx', { kind: 'special' });
        broadcastEvent(room, 'callout', { text: '쪽!', subtext: '피 1장씩 획득!', color: '#4fc3f7' });
      } else if (handMatchType === 'one') {
        room.floor.push(flipped);
        room.ppeokMonths[selectedCard.month] = playerIdx;
        broadcastEvent(room, 'callout', { text: '뻑!', subtext: '바닥에 3장이 쌓였습니다', color: '#ff8a65' });
      } else if (handMatchType === 'two') {
        const allFour = room.floor.filter(c => c.month === selectedCard.month);
        allFour.forEach(c => removeCardFromFloor(room, c));
        player.captured.push(...allFour, flipped);
        piStealCount += 1;
        broadcastEvent(room, 'sfx', { kind: 'special' });
        broadcastEvent(room, 'callout', { text: '따닥!', subtext: '4장 모두 획득 + 피 1장씩!', color: '#ffd54f' });
      }
    } else {
      if (handMatchType === 'one' || handMatchType === 'two') {
        removeCardFromFloor(room, selectedCard);
        removeCardFromFloor(room, handPickedFloorCard);
        player.captured.push(selectedCard, handPickedFloorCard);
        broadcastEvent(room, 'sfx', { kind: 'capture' });
      }

      const flipMatches = room.floor.filter(c => c.month === flipped.month);
      if (flipMatches.length === 0) {
        room.floor.push(flipped);
      } else if (flipMatches.length === 1) {
        removeCardFromFloor(room, flipMatches[0]);
        player.captured.push(flipped, flipMatches[0]);
        broadcastEvent(room, 'sfx', { kind: 'capture' });
      } else if (flipMatches.length === 2) {
        let chosen;
        if (isHuman) {
          const pickedId = await askPlayerPrompt(room, player.id, {
            kind: 'pick_floor',
            month: flipped.month,
            options: flipMatches
          });
          chosen = flipMatches.find(c => c.id === pickedId) || flipMatches[0];
        } else {
          chosen = flipMatches.slice().sort((a, b) => cardValueForAI(b) - cardValueForAI(a))[0];
        }
        removeCardFromFloor(room, chosen);
        player.captured.push(flipped, chosen);
        broadcastEvent(room, 'sfx', { kind: 'capture' });
      } else if (flipMatches.length >= 3) {
        const isSelfPpeok = room.ppeokMonths[flipped.month] === playerIdx;
        flipMatches.forEach(c => removeCardFromFloor(room, c));
        player.captured.push(flipped, ...flipMatches);
        delete room.ppeokMonths[flipped.month];
        piStealCount += isSelfPpeok ? 2 : 1;
        broadcastEvent(room, 'sfx', { kind: 'special' });
        broadcastEvent(room, 'callout', {
          text: '뻑 먹기!',
          subtext: `피 ${isSelfPpeok ? 2 : 1}장씩 획득!`,
          color: '#ffd54f'
        });
      }
    }

    await sleep(320);
    room.flipCard = null;
  } else {
    if (handMatchType === 'one' || handMatchType === 'two') {
      removeCardFromFloor(room, selectedCard);
      removeCardFromFloor(room, handPickedFloorCard);
      player.captured.push(selectedCard, handPickedFloorCard);
      broadcastEvent(room, 'sfx', { kind: 'capture' });
    }
  }

  if (room.floor.length === 0 && room.deck.length > 0) {
    piStealCount += 1;
    broadcastEvent(room, 'sfx', { kind: 'special' });
    broadcastEvent(room, 'callout', { text: '싹쓸이!', subtext: '바닥을 쓸었습니다!', color: '#81c784' });
    await sleep(450);
  }

  if (piStealCount > 0) {
    stealPiFromAllOthers(room, playerIdx, piStealCount);
  }

  optimizeGukjin(player);
  broadcastRoom(room);
  await postTurnCheck(room, playerIdx);
}

async function resolveDeckFlipOnly(room, playerIdx, initialSteal = 0) {
  let piStealCount = initialSteal;
  const player = room.activePlayers[playerIdx];
  const isHuman = !player.isAI;

  if (room.deck.length > 0) {
    const flipped = room.deck.pop();
    room.flipCard = flipped;
    broadcastEvent(room, 'sfx', { kind: 'slap' });
    broadcastRoom(room);
    await sleep(500);

    const flipMatches = room.floor.filter(c => c.month === flipped.month);
    if (flipMatches.length === 0) {
      room.floor.push(flipped);
    } else if (flipMatches.length === 1) {
      removeCardFromFloor(room, flipMatches[0]);
      player.captured.push(flipped, flipMatches[0]);
      broadcastEvent(room, 'sfx', { kind: 'capture' });
    } else if (flipMatches.length === 2) {
      let chosen;
      if (isHuman) {
        const pickedId = await askPlayerPrompt(room, player.id, {
          kind: 'pick_floor',
          month: flipped.month,
          options: flipMatches
        });
        chosen = flipMatches.find(c => c.id === pickedId) || flipMatches[0];
      } else {
        chosen = flipMatches.slice().sort((a, b) => cardValueForAI(b) - cardValueForAI(a))[0];
      }
      removeCardFromFloor(room, chosen);
      player.captured.push(flipped, chosen);
      broadcastEvent(room, 'sfx', { kind: 'capture' });
    } else if (flipMatches.length >= 3) {
      flipMatches.forEach(c => removeCardFromFloor(room, c));
      player.captured.push(flipped, ...flipMatches);
      delete room.ppeokMonths[flipped.month];
      piStealCount += 1;
      broadcastEvent(room, 'sfx', { kind: 'special' });
      broadcastEvent(room, 'callout', { text: '뻑 먹기!', subtext: '피 1장씩 획득!', color: '#ffd54f' });
    }

    await sleep(300);
    room.flipCard = null;
  }

  if (room.floor.length === 0 && room.deck.length > 0) {
    piStealCount += 1;
    broadcastEvent(room, 'sfx', { kind: 'special' });
    broadcastEvent(room, 'callout', { text: '싹쓸이!', subtext: '바닥을 쓸었습니다!', color: '#81c784' });
    await sleep(400);
  }

  if (piStealCount > 0) stealPiFromAllOthers(room, playerIdx, piStealCount);
  optimizeGukjin(player);
  broadcastRoom(room);
}

async function postTurnCheck(room, playerIdx) {
  const player = room.activePlayers[playerIdx];
  const score = calculateScore(player);
  const targetScore = room.activePlayers.length === 2 ? 7 : 3;
  const hasCardsLeft = player.hand.length > 0;

  if (score.total >= targetScore && score.total > player.lastGoScore) {
    if (!hasCardsLeft) {
      finishRound(room, playerIdx);
      return;
    }

    if (!player.isAI) {
      const payout = calculateFinalPayout(room, playerIdx);
      const decision = await askPlayerPrompt(room, player.id, {
        kind: 'go_stop',
        targetScore,
        baseScore: score.total,
        goes: player.goCount,
        totalMoneyWon: payout.totalMoneyWon
      });
      if (decision === 'stop') {
        finishRound(room, playerIdx);
        return;
      } else {
        player.goCount++;
        player.lastGoScore = score.total;
        broadcastEvent(room, 'sfx', { kind: 'go' });
        broadcastEvent(room, 'callout', {
          text: `${player.name} ${player.goCount}고!`,
          subtext: '승부를 계속합니다!',
          color: '#ff5252'
        });
        broadcastRoom(room);
        await sleep(700);
      }
    } else {
      const maxOther = Math.max(
        ...room.activePlayers.filter((_, i) => i !== playerIdx).map(p => calculateScore(p).total)
      );
      const aiShouldGo = player.hand.length >= 3 && maxOther < targetScore - 2 && player.goCount < 2;
      if (aiShouldGo) {
        player.goCount++;
        player.lastGoScore = score.total;
        broadcastEvent(room, 'sfx', { kind: 'go' });
        broadcastEvent(room, 'callout', {
          text: `${player.name} ${player.goCount}고!`,
          subtext: '승부를 계속합니다!',
          color: '#ff8a65'
        });
        broadcastRoom(room);
        await sleep(800);
      } else {
        finishRound(room, playerIdx);
        return;
      }
    }
  }

  if (room.activePlayers.every(p => p.hand.length === 0)) {
    finishNagari(room);
    return;
  }

  const nextIdx = (playerIdx + 1) % room.activePlayers.length;
  room.turnIdx = nextIdx;
  const nextPlayer = room.activePlayers[nextIdx];
  room.busy = false;
  room.statusText = nextPlayer.isAI ? `${nextPlayer.name}가 패를 고르는 중...` : `${nextPlayer.name}님 차례입니다`;
  broadcastRoom(room);

  if (nextPlayer.isAI) {
    await sleep(650);
    runAITurn(room, nextIdx);
  }
}

function runAITurn(room, playerIdx) {
  const player = room.activePlayers[playerIdx];
  if (room.phase !== 'playing' || player.hand.length === 0) return;

  const floorMonths = new Set(room.floor.map(c => c.month));
  const counts = {};
  player.hand.forEach(c => { if (!c.dummy) counts[c.month] = (counts[c.month] || 0) + 1; });
  const bombCard = player.hand.find(c => !c.dummy && counts[c.month] === 3 && floorMonths.has(c.month));
  if (bombCard) {
    executeTurn(room, playerIdx, bombCard.id);
    return;
  }

  let bestCard = null;
  let bestScore = -999;
  player.hand.forEach(c => {
    if (c.dummy) {
      if (-5 > bestScore) { bestScore = -5; bestCard = c; }
      return;
    }
    const matches = room.floor.filter(f => f.month === c.month);
    let s = 0;
    if (matches.length === 3) s = 200;
    else if (matches.length > 0) s = 60 + cardValueForAI(c) + Math.max(...matches.map(cardValueForAI));
    else s = -cardValueForAI(c);
    if (s > bestScore) { bestScore = s; bestCard = c; }
  });

  executeTurn(room, playerIdx, (bestCard || player.hand[0]).id);
}

function finishRound(room, winnerIdx) {
  room.phase = 'round_over';
  room.busy = false;
  const winner = room.activePlayers[winnerIdx];
  const res = calculateFinalPayout(room, winnerIdx);

  res.loserBreakdowns.forEach(lb => {
    const p = room.activePlayers.find(ap => ap.id === lb.id);
    if (p) p.money -= lb.actual;
  });
  winner.money += res.totalMoneyWon;

  const anyBankrupt = room.roster.some(p => p.money <= 0);
  room.roundResult = {
    type: 'win',
    winnerId: winner.id,
    winnerName: winner.name,
    wScore: res.wScore,
    baseWithGo: res.baseWithGo,
    goes: res.goes,
    loserBreakdowns: res.loserBreakdowns,
    totalMoneyWon: res.totalMoneyWon,
    anyBankrupt
  };

  broadcastEvent(room, 'sfx', { kind: 'win' });
  broadcastEvent(room, 'callout', {
    text: `${winner.name} 스톱!`,
    subtext: `+₩${res.totalMoneyWon.toLocaleString()} 획득!`,
    color: '#ffd54f'
  });
  broadcastRoom(room);
}

function finishNagari(room) {
  room.phase = 'round_over';
  room.busy = false;
  room.nagariMult = Math.min(room.nagariMult * 2, 8);
  room.roundResult = {
    type: 'nagari',
    nagariMult: room.nagariMult
  };
  broadcastEvent(room, 'callout', {
    text: '나가리!',
    subtext: `무승부! 다음 판 점수 x${room.nagariMult}`,
    color: '#90caf9'
  });
  broadcastRoom(room);
}

/* =========================================================
   WEBSOCKET CONNECTION HANDLERS
   ========================================================= */
wss.on('connection', (ws) => {
  ws._roomCode = null;
  ws._playerId = null;

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }

    if (msg.type === 'create_room') {
      const code = generateRoomCode();
      const playerId = `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const name = (msg.name || '').trim() || '방장';
      const host = makePlayer(playerId, name, false, ws);
      const room = {
        code,
        hostId: playerId,
        phase: 'lobby',
        round: 1,
        nagariMult: 1,
        roster: [host],
        activePlayers: [],
        restingPlayers: [],
        deck: [],
        floor: [],
        flipCard: null,
        turnIdx: 0,
        busy: false,
        statusText: '',
        lastGwangPalgiInfo: '',
        ppeokMonths: {},
        pendingPrompt: null,
        roundResult: null,
      };
      rooms.set(code, room);
      ws._roomCode = code;
      ws._playerId = playerId;
      broadcastRoom(room);
      return;
    }

    if (msg.type === 'join_room') {
      const code = String(msg.roomCode || '').trim();
      const room = rooms.get(code);
      if (!room) {
        sendTo(ws, { type: 'error_msg', text: '존재하지 않는 방 코드입니다.' });
        return;
      }
      if (room.phase !== 'lobby') {
        sendTo(ws, { type: 'error_msg', text: '이미 게임이 진행 중인 방입니다.' });
        return;
      }
      if (room.roster.length >= 5) {
        sendTo(ws, { type: 'error_msg', text: '방 인원이 가득 찼습니다 (최대 5명).' });
        return;
      }
      const playerId = `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const name = (msg.name || '').trim() || `친구 ${room.roster.length + 1}`;
      room.roster.push(makePlayer(playerId, name, false, ws));
      ws._roomCode = code;
      ws._playerId = playerId;
      broadcastRoom(room);
      return;
    }

    const room = rooms.get(ws._roomCode);
    if (!room) return;

    if (msg.type === 'add_ai' && ws._playerId === room.hostId && room.phase === 'lobby') {
      if (room.roster.length >= 5) return;
      const aiId = `ai_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
      const aiNum = room.roster.filter(p => p.isAI).length + 1;
      room.roster.push(makePlayer(aiId, `컴퓨터 ${aiNum}`, true, null));
      broadcastRoom(room);
      return;
    }

    if (msg.type === 'remove_player' && ws._playerId === room.hostId && room.phase === 'lobby') {
      if (msg.targetId === room.hostId) return;
      const target = room.roster.find(p => p.id === msg.targetId);
      if (target && target.ws) {
        sendTo(target.ws, { type: 'kicked' });
        target.ws._roomCode = null;
      }
      room.roster = room.roster.filter(p => p.id !== msg.targetId);
      broadcastRoom(room);
      return;
    }

    if (msg.type === 'start_match' && ws._playerId === room.hostId && room.phase === 'lobby') {
      if (room.roster.length < 2) {
        sendTo(ws, { type: 'error_msg', text: '최소 2명 이상이어야 시작할 수 있습니다.' });
        return;
      }
      room.round = 1;
      room.nagariMult = 1;
      startRound(room, 0);
      return;
    }

    if (msg.type === 'play_card' && room.phase === 'playing' && !room.busy) {
      const cur = room.activePlayers[room.turnIdx];
      if (!cur || cur.id !== ws._playerId) return;
      executeTurn(room, room.turnIdx, msg.cardId);
      return;
    }

    if (msg.type === 'prompt_response' && room.pendingPrompt && room.pendingPrompt.playerId === ws._playerId) {
      const resolve = room._promptResolve;
      room.pendingPrompt = null;
      room._promptResolve = null;
      if (resolve) resolve(msg.value);
      return;
    }

    if (msg.type === 'toggle_gukjin' && room.phase === 'playing') {
      const p = room.activePlayers.find(ap => ap.id === ws._playerId);
      if (p && !p.isAI) {
        p.gukjinAsPi = !p.gukjinAsPi;
        broadcastRoom(room);
      }
      return;
    }

    if (msg.type === 'next_round' && ws._playerId === room.hostId && room.phase === 'round_over') {
      if (room.roundResult && room.roundResult.anyBankrupt) {
        room.roster.forEach(p => { p.money = 100000; });
      }
      if (room.roundResult && room.roundResult.type === 'win') {
        room.nagariMult = 1;
      }
      room.round++;
      startRound(room, 0);
      return;
    }
  });

  ws.on('close', () => {
    const room = rooms.get(ws._roomCode);
    if (!room) return;
    if (room.phase === 'lobby') {
      room.roster = room.roster.filter(p => p.id !== ws._playerId);
      if (room.roster.length === 0 || room.roster.every(p => p.isAI)) {
        rooms.delete(room.code);
        return;
      }
      if (room.hostId === ws._playerId) {
        const nextHuman = room.roster.find(p => !p.isAI);
        if (nextHuman) room.hostId = nextHuman.id;
      }
      broadcastRoom(room);
    } else {
      // Mid-game disconnect: convert disconnected player to AI so game doesn't freeze
      const p = room.roster.find(r => r.id === ws._playerId);
      if (p) {
        p.isAI = true;
        p.ws = null;
        p.name = `${p.name} (자동)`;
        if (room.hostId === ws._playerId) {
          const nextHuman = room.roster.find(r => !r.isAI);
          if (nextHuman) room.hostId = nextHuman.id;
        }
        broadcastEvent(room, 'toast', { text: `${p.name} 연결이 끊어져 AI로 전환되었습니다.` });
        if (room.pendingPrompt && room.pendingPrompt.playerId === ws._playerId && room._promptResolve) {
          const resolve = room._promptResolve;
          const kind = room.pendingPrompt.kind;
          const opts = room.pendingPrompt.options;
          room.pendingPrompt = null;
          room._promptResolve = null;
          if (kind === 'pick_floor' && opts) resolve(opts[0].id);
          else if (kind === 'shake') resolve(true);
          else if (kind === 'go_stop') resolve('stop');
        }
        broadcastRoom(room);
        const cur = room.activePlayers[room.turnIdx];
        if (room.phase === 'playing' && !room.busy && cur && cur.id === p.id) {
          setTimeout(() => runAITurn(room, room.turnIdx), 600);
        }
      }
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('\n==================================================');
  console.log('🎴 맞고·고스톱 멀티플레이 중계 서버가 실행되었습니다!');
  console.log('==================================================');
  console.log(`▶ 내 PC 접속: http://localhost:${PORT}`);
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`▶ 같은 와이파이 친구 접속: http://${net.address}:${PORT}`);
      }
    }
  }
  console.log('==================================================\n');
});
