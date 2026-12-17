const mainMenu = document.getElementById("main-menu");
const auctionScreen = document.getElementById("auction-screen");
const posOrder = ["Вратарь", "Защитник", "Полузащитник", "Вингер", "Нападающий"];
let lots = [], lotIdx = 0, uMoney = 100, bMoney = 100;
let uMain = [], uBench = [], bMain = [], bBench = [];
let bid = 4, leader = "none", botMax = 0, thinking = false, userStartsFirst = true;

const $ = id => document.getElementById(id);

$("btn-start-auction").onclick = () => { document.body.classList.add("auction-bg"); mainMenu.classList.add("hidden"); auctionScreen.classList.remove("hidden"); initAuction(); };
$("btn-back-menu").onclick = () => { document.body.classList.remove("auction-bg"); auctionScreen.classList.add("hidden"); mainMenu.classList.remove("hidden"); };
$("btn-restart-auction").onclick = initAuction;

function initAuction() {
    uMoney = 100; bMoney = 100; uMain = []; uBench = []; bMain = []; bBench = []; lotIdx = 0;
    userStartsFirst = Math.random() < 0.5;
    let pool = [];
    posOrder.forEach(pos => {
        const c = rplPlayers.filter(p => p.pos === pos).sort(() => 0.5 - Math.random());
        pool.push(c[0], c[1], c[2]);
    });
    lots = pool.sort(() => 0.5 - Math.random()).slice(0, 14);
    $("auction-arena").classList.remove("hidden");
    $("auction-result").classList.add("hidden");
    updateUI(); startLot();
}

const uCount = () => uMain.length + uBench.length;
const bCount = () => bMain.length + bBench.length;
const uCanTake = pos => !uMain.some(p => p.pos === pos) || uBench.length < 2;
const bCanTake = pos => !bMain.some(p => p.pos === pos) || (pos !== "Вратарь" && bBench.length < 2 && bMain.length >= 3);

function getPositionPenalty(nativePos, targetPos) {
    if (nativePos === targetPos) return 0;
    if (nativePos === "Вратарь" || targetPos === "Вратарь") return 30;
    const closePairs = [["Вингер", "Нападающий"], ["Вингер", "Полузащитник"], ["Полузащитник", "Защитник"]];
    return closePairs.some(pair => pair.includes(nativePos) && pair.includes(targetPos)) ? 3 : 10;
}

function startLot() {
    if (lotIdx >= lots.length || (uCount() === 7 && bCount() === 7) || (uMoney < 2 && bMoney < 2)) return finishAuction();
    const p = lots[lotIdx], uCan = uCanTake(p.pos), bCan = bCanTake(p.pos);
    if (!uCan && !bCan) { lotIdx++; return startLot(); }

    const startP = Math.max(6, Math.round(p.startPrice * 0.75));
    bid = startP; leader = "none"; thinking = false;
    const needPosInMain = !bMain.some(x => x.pos === p.pos);
    const botMainLeft = Math.max(0, 5 - bMain.length - (needPosInMain ? 1 : 0));
    const maxBot = bMoney - botMainLeft * 2;
    const hasCloseSub = bBench.some(sub => getPositionPenalty(sub.pos, p.pos) <= 3);

    let aggr = p.startPrice + Math.floor(Math.random() * 7) + 3;
    if (needPosInMain && !hasCloseSub) {
        if (p.pos === "Вратарь" && (lotIdx >= 6 || uMain.some(x => x.pos === "Вратарь"))) aggr = Math.max(aggr, 30);
        else if (lotIdx >= 7) aggr += 8;
    }
    botMax = (!bCan || maxBot < startP) ? 0 : Math.min(maxBot, aggr);

    $("lot-counter").textContent = `Лот ${lotIdx + 1} из ${lots.length}`;
    $("player-pos").textContent = p.pos; $("player-name").textContent = p.name; $("player-club").textContent = p.club;
    [1, 2, 3, 4].forEach(i => { $(`label-stat-${i}`).textContent = p.labels[i - 1]; $(`val-stat-${i}`).textContent = p.stats[`s${i}`]; });

    const isUserTurnFirst = (lotIdx % 2 === 0) ? userStartsFirst : !userStartsFirst;
    if (!isUserTurnFirst && botMax >= startP) {
        thinking = true; updateBidDisplay(uCan, startP, "botFirst");
        setTimeout(() => {
              bid = (startP + 5 <= botMax && Math.random() < 0.45) ? startP + 5 : (startP + 2 <= botMax) ? startP + 2 : startP;
            leader = "bot"; thinking = false; updateBidDisplay(uCan, startP);
        }, 700);
    } else updateBidDisplay(uCan, startP);
}
function updateBidDisplay(uCan = true, startP = 4, mode = "") {
    $("current-bid").textContent = `${bid} млн €`;
    const el = $("bid-leader"), p = lots[lotIdx], toBench = uMain.some(x => x.pos === p.pos);
    if (mode === "botFirst") { el.textContent = "Очередь Бота открывать торги... (Думает)"; el.style.color = "#f1c40f"; }
    else if (!uCan) { el.textContent = "Основа и запас (2/2) полны! Нажми «Пас»"; el.style.color = "#94a3b8"; }
    else if (leader === "none") { el.textContent = toBench ? `Твой ход! Старт: ${startP} млн € (В запас)` : `Твой первый ход! Старт: ${startP} млн €`; el.style.color = "#f1c40f"; }
    else if (leader === "user") { el.textContent = "Лидирует: Твоя ставка! (Бот думает...)"; el.style.color = "#2ecc71"; }
    else { el.textContent = "Лидирует: Ставка Бота! Перебьешь?"; el.style.color = "#e74c3c"; }

      const res = 0;
    $("btn-bid-2").disabled = thinking || !uCan || (uMoney - (leader === "none" ? bid : bid + 2) < res);
    $("btn-bid-5").disabled = thinking || !uCan || (uMoney - (leader === "none" ? bid + 3 : bid + 5) < res);
    $("btn-pass").disabled = thinking;
}

$("btn-bid-2").onclick = () => makeBid(2);
$("btn-bid-5").onclick = () => makeBid(5);
$("btn-pass").onclick = () => {
    if (thinking) return;
    const p = lots[lotIdx];
    if (!bCanTake(p.pos) || bMoney < 2) { lotIdx++; return startLot(); }
    if (leader === "none") bid = Math.min(bMoney, Math.max(4, p.startPrice));
    sell("bot");
};

function makeBid(step) {
    if (thinking) return;
    thinking = true;
    bid = leader === "none" ? (step === 5 ? bid + 3 : bid) : bid + step;
    leader = "user";
    updateBidDisplay();
    setTimeout(() => {
        if (bid + 5 <= botMax && Math.random() < 0.45) {
            bid += 5;
            leader = "bot";
            thinking = false;
            updateBidDisplay();
        } else if (bid + 2 <= botMax) {
            bid += 2;
            leader = "bot";
            thinking = false;
            updateBidDisplay();
        } else {
            thinking = false;
            sell("user");
        }
    }, 650);
}


function sell(winner) {
    const p = { ...lots[lotIdx], boughtFor: bid };
    const main = winner === "user" ? uMain : bMain;
    const bench = winner === "user" ? uBench : bBench;
    if (winner === "user") uMoney -= bid; else bMoney -= bid;

    const existingIdx = main.findIndex(x => x.pos === p.pos);
    if (existingIdx === -1) {
        // Позиция в основе свободна — ставим сразу в старт!
        main.push(p);
    } else if (p.power > main[existingIdx].power) {
        // Новичок сильнее по рейтингу! Старый игрок уходит на скамейку, а новый встает в основу!
        bench.push(main[existingIdx]);
        main[existingIdx] = p;
    } else {
        // Новичок слабее или равен по силе — садится на скамейку запасных
        bench.push(p);
    }
    lotIdx++; updateUI(); startLot();
}
function updateUI() {
    $("user-money").textContent = `${uMoney} млн €`; $("bot-money").textContent = `${bMoney} млн €`;
    const uL = $("user-roster-list"), bL = $("bot-roster-list"); uL.innerHTML = ""; bL.innerHTML = "";
    posOrder.forEach(pos => {
        const u = uMain.find(p => p.pos === pos), b = bMain.find(p => p.pos === pos);
        uL.innerHTML += `<li><span>${pos}: <strong>${u ? u.name : "—"}</strong></span><span>${u ? u.boughtFor + " млн €" : ""}</span></li>`;
        bL.innerHTML += `<li><span>${pos}: <strong>${b ? b.name : "—"}</strong></span><span>${b ? b.boughtFor + " млн €" : ""}</span></li>`;
    });
    [0, 1].forEach(i => {
        const ub = uBench[i], bb = bBench[i];
        uL.innerHTML += `<li style="color:#f1c40f" class="${i === 0 ? "bench-divider" : ""}"><span>Запас ${i + 1}: <strong>${ub ? ub.name + " (" + ub.pos + ")" : "—"}</strong></span><span>${ub ? ub.boughtFor + " млн €" : ""}</span></li>`;
        bL.innerHTML += `<li style="color:#f1c40f" class="${i === 0 ? "bench-divider" : ""}"><span>Запас ${i + 1}: <strong>${bb ? bb.name + " (" + bb.pos + ")" : "—"}</strong></span><span>${bb ? bb.boughtFor + " млн €" : ""}</span></li>`;
    });
}

function fillEmptySlots(mainArr, benchArr) {
    posOrder.forEach(pos => {
        if (!mainArr.some(p => p.pos === pos) && benchArr.length > 0) {
            benchArr.sort((a, b) => getPositionPenalty(a.pos, pos) - getPositionPenalty(b.pos, pos));
            const sub = benchArr.shift();
            mainArr.push({ ...sub, assignedPos: pos, effPower: Math.max(40, sub.power - getPositionPenalty(sub.pos, pos)), movedFromBench: true });
        }
    });
      mainArr.forEach(p => { if (!p.movedFromBench) { p.assignedPos = p.pos; p.effPower = p.power; } });
}

function renderPitch() {
    const pitch = $("tactical-pitch");
    pitch.querySelectorAll(".pitch-player").forEach(el => el.remove());
    const uCoords = { "Вратарь": { x: 8, y: 50 }, "Защитник": { x: 20, y: 50 }, "Полузащитник": { x: 31, y: 50 }, "Вингер": { x: 42, y: 25 }, "Нападающий": { x: 42, y: 75 } };
    const bCoords = { "Вратарь": { x: 92, y: 50 }, "Защитник": { x: 80, y: 50 }, "Полузащитник": { x: 69, y: 50 }, "Вингер": { x: 58, y: 75 }, "Нападающий": { x: 58, y: 25 } };
    const drawSide = (team, coords, cls) => {
        team.forEach(p => {
            const c = coords[p.assignedPos], lastName = p.name.split(" ").pop();
            const badge = p.movedFromBench ? `<div class="player-subpos">${p.assignedPos} (с запаса)</div>` : `<div class="player-subpos">${p.assignedPos}</div>`;
            pitch.innerHTML += `<div class="pitch-player" style="left:${c.x}%;top:${c.y}%"><div class="player-dot ${cls}">${p.effPower}</div><div class="player-tag">${lastName}${badge}</div></div>`;
        });
    };
    drawSide(uMain, uCoords, "u-dot"); drawSide(bMain, bCoords, "b-dot");
    $("final-user-bench").innerHTML = uBench.length ? uBench.map(p => `<div class="bench-chip"><strong>${p.name}</strong><br><small>${p.pos} • ${p.power}</small></div>`).join("") : "<small style='color:#94a3b8'>Нет игроков</small>";
    $("final-bot-bench").innerHTML = bBench.length ? bBench.map(p => `<div class="bench-chip"><strong>${p.name}</strong><br><small>${p.pos} • ${p.power}</small></div>`).join("") : "<small style='color:#94a3b8'>Нет игроков</small>";
}

function finishAuction() {
    fillEmptySlots(uMain, uBench); fillEmptySlots(bMain, bBench);
    $("auction-arena").classList.add("hidden"); $("auction-result").classList.remove("hidden"); renderPitch();

    const gk = uMain.find(p => p.assignedPos === "Вратарь"), def = uMain.find(p => p.assignedPos === "Защитник");
    const mid = uMain.find(p => p.assignedPos === "Полузащитник"), wng = uMain.find(p => p.assignedPos === "Вингер"), fwd = uMain.find(p => p.assignedPos === "Нападающий");
    let str = [], weak = [];

    if (uMain.length < 5) {
        weak.push(`Критическая проблема: команда играет в меньшинстве (${uMain.length} из 5 игроков) — на поле пустая зона, соперник легко этим пользуется!`);
    }

    const atk = ((fwd ? fwd.effPower : 0) + (wng ? wng.effPower : 0)) / 2;
    if (atk >= 86) str.push("Убойная атака и фланги — форварды разрывают оборону на скорости!");
    else if (atk <= 82) weak.push("Не хватает звездной мощи в атаке против плотной обороны.");

    if (mid && mid.effPower >= 86) str.push("Полный контроль центра поля — идеальные пасы и дриблинг.");
    else if (!mid || mid.effPower <= 82) weak.push("Провал в центре поля — некому связывать защиту и атаку.");

    if (def && def.effPower >= 85) str.push("Железобетонная оборона — пройти защитника 1 в 1 почти нереально.");
    else if (!def || def.effPower <= 81) weak.push("Оборона уязвима против быстрых контратак соперника.");

    if (gk && gk.effPower >= 86) str.push(`Надежный вратарь (${gk.name}) — тащит сложные удары в девятку.`);
    else if (!gk || gk.effPower < 80) weak.push("Серьезные проблемы на последнем рубеже — вратарская позиция ослаблена.");

    if (uMain.some(p => p.movedFromBench)) weak.push("Пришлось закрывать пустую позицию игроком со скамейки не по профилю.");
        if (uBench.length === 0) weak.push("Не хватило глубины состава — скамейка запасных пуста, в концовке матча некем было усилить игру!");
    else if (uBench.length === 1) weak.push("Короткая скамейка запасных (всего 1 игрок в резерве) — соперник переиграл за счет свежих замен.");

    $("strong-text").textContent = str.length ? str.join(" ") : "Команда держится только за счет индивидуального мастерства отдельных игроков.";
    $("weak-text").textContent = weak.length ? weak.join(" ") : "Явных слабых мест нет — ты собрал сбалансированную команду чемпионского уровня!";

       const uPow = uMain.reduce((s, p) => s + p.effPower, 0) + uBench.reduce((s, p) => s + Math.round(p.power * 0.05), 0);
    const bPow = bMain.reduce((s, p) => s + p.effPower, 0) + bBench.reduce((s, p) => s + Math.round(p.power * 0.1), 0);
    const diff = uPow - bPow;
    let uG = 1, bG = 1, verdict = "НИЧЬЯ 🤝";
    if (diff > 0) {
        uG = diff >= 30 ? 4 : diff >= 14 ? 3 : 2;
        bG = diff >= 30 ? 0 : 1;
        verdict = "ПОБЕДА! 🎉";
    } else if (diff < 0) {
        const ad = Math.abs(diff);
        bG = ad >= 30 ? 4 : ad >= 14 ? 3 : 2;
        uG = ad >= 30 ? 0 : 1;
        verdict = "ПОРАЖЕНИЕ 😔";
    }
    $("match-sim-result").innerHTML = `Матч против Бота: <strong>${uG} : ${bG} — ${verdict}</strong><br><small style="font-size:15px;color:#cbd5e1">Рейтинг составов: Твоя команда (${uPow} балл.) vs Бот (${bPow} балл.)</small>`;
}
