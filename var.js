const varScreen = document.getElementById("var-screen");
const canvas = document.getElementById("var-canvas");
const ctx = canvas.getContext("2d");

let varIdx = 0, varScore = 0, camMode = 1, slowMo = false, isPaused = false, animProgress = 0, animId = null, answered = false;

const varEpisodes = [
    {
        title: "Эпизод 1: Офсайд на миллиметры?",
        desc: "Красная команда делает пас на ход. Включи Камеру 2 (VAR-линию), чтобы проверить положение форварда!",
        options: ["⚽ Засчитать гол", "🚩 Офсайд (отменить гол)", "🟨 Желтая за симуляцию", "🔄 Спорный мяч"],
        correct: 1,
        rule: "Офсайд! На Камере 2 видно, что бутса и колено красного нападающего в момент паса оказались ближе к воротам, чем последний защитник синих.",
        type: "offside_yes"
    },
    {
        title: "Эпизод 2: Отскок от защитника",
        desc: "Красный форвард стоит за спинами защитников, но мяч ему отлетает после неудачного выноса синего игрока.",
        options: ["🚩 Офсайд (отменить)", "⚽ Чистый гол! Засчитать", "🟨 Штрафной в пользу синих", "🟥 Красная карточка"],
        correct: 1,
        rule: "Гол засчитан! По правилам ФИФА игрок не считается в офсайде, если получает мяч после умышленной игры (выноса) защитника соперника.",
        type: "offside_deflect"
    },
    {
        title: "Эпизод 3: Выход 2 в 1 и пас на гол",
        desc: "Два нападающих красных вышли на одного вратаря. Игрок с мячом отдает пас партнеру чуть назад.",
        options: ["🚩 Офсайд у забившего", "⚽ Гол по правилам!", "🟨 Опасная игра", "⚠️ Свободный удар"],
        correct: 1,
        rule: "Гол засчитан! Офсайд определяется не только по защитникам, но и по линии мяча. Принимающий игрок был позади мяча в момент паса.",
        type: "pass_back"
    },
    {
          
        title: "Эпизод 4: Опорная рука после единоборства",
        desc: "Синий защитник борется плечом в плечо с форвардом, теряет равновесие и при падении опирается рукой о газон, куда попадает мяч.",
        options: ["👉 Пенальти + Желтая", "👉 Пенальти без карточки", "✅ Играть дальше (не рука)", "⚠️ Свободный удар"],
        correct: 2,
        rule: "Пенальти нет! Защитник упал в результате естественного единоборства, а рука, на которую он опирается о газон, не увеличивает объем тела.",
        type: "hand_support"
    },
    {
        title: "Эпизод 5: Отставленная рука в штрафной",
        desc: "Красный бьет по воротам, защитник синих выставляет руку далеко в сторону и прерывает полет мяча.",
        options: ["✅ Играть дальше", "👉 Пенальти + Желтая", "⚠️ Свободный удар", "🔄 Угловой удар"],
        correct: 1,
        rule: "Пенальти и желтая карточка! Защитник неестественно увеличил объем тела, прервав удар по воротам.",
        type: "hand_penalty"
    },
    {
        title: "Эпизод 6: Жесткий подкат в штрафной",
        desc: "Включи Камеру 2! Защитник синих бросается в подкат под убегающего нападающего красных.",
        options: ["👉 Пенальти в ворота синих", "🟥 Пенальти + Красная", "✅ Чистый отбор в мяч!", "🟨 Симуляция красного"],
        correct: 2,
        rule: "Играть дальше! На крупном плане видно, что защитник первым касанием чисто выбил мяч, а контакт произошел уже по инерции.",
        type: "clean_tackle"
    },
    {
        title: "Эпизод 7: Фол последней надежды",
        desc: "Красный нападающий убегает 1 на 1 с вратарем, защитник бьет его сзади по ногам в штрафной.",
        options: ["👉 Пенальти + Красная", "👉 Пенальти + Желтая", "⚠️ Только штрафной", "✅ Игровой стык"],
        correct: 0,
        rule: "Пенальти и красная карточка! Защитник лишил соперника явной возможности забить гол, не пытаясь сыграть в мяч.",
        type: "red_foul"
    },
    {
        title: "Эпизод 8: Мяч на линии ворот",
        desc: "После удара мяч бьется в перекладину и падает вниз. Пересек ли он линию полностью? Проверь Камеру 2!",
        options: ["⚽ Гол! Мяч за линией", "❌ Гола нет! Не пересек", "🔄 Угловой удар", "⚠️ Свободный удар"],
        correct: 1,
        rule: "Гола нет! По правилам мяч должен пересечь линию ворот ВСЕЙ своей проекцией. На Камере 2 видно, что край мяча еще на линии.",
        type: "goal_line"
    },
    {
        title: "Эпизод 9: Помеха вратарю при дальнем ударе",
        desc: "Красный бьет издалека в угол. Его партнер стоит в офсайде прямо перед вратарем и закрывает обзор.",
        options: ["⚽ Гол засчитан (он не трогал мяч)", "🚩 Отменить гол (пассивный офсайд)", "🟨 Желтая вратарю", "🔄 Угловой"],
        correct: 1,
        rule: "Гол отменяется! Даже не касаясь мяча, игрок в офсайде перекрыл линию обзора вратарю и активно помешал спасти ворота.",
        type: "keeper_block"
    },
    {
        title: "Эпизод 10: Падение через руки вратаря",
        desc: "Нападающий прокидывает мяч мимо кипера и падает в штрафной. Посмотри на Камере 2, был ли контакт!",
        options: ["👉 Пенальти + Желтая вратарю", "👉 Пенальти + Красная", "🟨 Свободный + Желтая за нырок", "✅ Удар от ворот"],
        correct: 2,
        rule: "Симуляция! На приближении видно, что вратарь убрал руки и контакта не было — нападающий начал падать заранее.",
        type: "dive"
    }
];

document.getElementById("btn-start-var").onclick = () => {
    document.body.classList.add("var-bg");
    document.getElementById("main-menu").classList.add("hidden");
    varScreen.classList.remove("hidden");
    varIdx = 0; varScore = 0;
    document.getElementById("var-stage").classList.remove("hidden");
    document.getElementById("var-result").classList.add("hidden");
    document.getElementById("btn-var-back").classList.remove("hidden");
    loadVarEpisode();
};

document.getElementById("btn-var-back").onclick = () => {
    cancelAnimationFrame(animId);
    document.body.classList.remove("var-bg");
    varScreen.classList.add("hidden");
    document.getElementById("main-menu").classList.remove("hidden");
};

document.getElementById("btn-var-pause").onclick = function() {
    isPaused = !isPaused;
    this.classList.toggle("active", isPaused);
    this.textContent = isPaused ? "▶ Продолжить" : "⏸ Пауза";
};

document.getElementById("btn-var-slow").onclick = function() {
    slowMo = !slowMo;
    this.classList.toggle("active", slowMo);
    this.textContent = slowMo ? "🐌 Слоу-мо ВКЛ (0.5x)" : "🐌 Слоу-мо (0.5x)";
};

document.getElementById("btn-var-cam").onclick = function() {
    camMode = camMode === 1 ? 2 : 1;
    this.classList.toggle("active", camMode === 2);
    this.textContent = camMode === 2 ? "🎥 Камера 1 (ТВ-план)" : "🎥 Камера 2 (VAR-зум)";
    document.getElementById("cam-indicator").textContent = camMode === 2 ? "🔍 КАМЕРА 2: VAR-ЗУМ И ЛИНИИ" : "🎥 КАМЕРА 1: ТВ-ПЛАН";
};

document.getElementById("btn-var-next").onclick = () => {
    varIdx++;
    if (varIdx < varEpisodes.length) loadVarEpisode();
    else finishVar();
};

document.getElementById("btn-var-home").onclick = () => {
    document.body.classList.remove("var-bg");
    varScreen.classList.add("hidden");
    document.getElementById("main-menu").classList.remove("hidden");
    document.getElementById("btn-var-back").classList.remove("hidden");
};

function loadVarEpisode() {
    const ep = varEpisodes[varIdx];
    answered = false; animProgress = 0; camMode = 1; isPaused = false;
    document.getElementById("btn-var-pause").classList.remove("active");
    document.getElementById("btn-var-pause").textContent = "⏸ Пауза";
    document.getElementById("btn-var-cam").classList.remove("active");
    document.getElementById("btn-var-cam").textContent = "🎥 Камера 2 (VAR-зум)";
    document.getElementById("cam-indicator").textContent = "🎥 КАМЕРА 1: ТВ-ПЛАН";
    document.getElementById("var-counter").textContent = `Эпизод ${varIdx + 1} из ${varEpisodes.length}`;
    document.getElementById("var-title").textContent = ep.title;
    document.getElementById("var-desc").textContent = ep.desc;
    document.getElementById("var-feedback").classList.add("hidden");

    const optBox = document.getElementById("var-options");
    optBox.innerHTML = "";
    ep.options.forEach((opt, i) => {
        const b = document.createElement("button");
        b.className = "var-opt-btn";
        b.textContent = opt;
        b.onclick = () => checkVarAnswer(i, b);
        optBox.appendChild(b);
    });

    cancelAnimationFrame(animId);
    animateVar();
}

function checkVarAnswer(idx, btn) {
    if (answered) return;
    answered = true;
    const ep = varEpisodes[varIdx];
    const btns = document.querySelectorAll(".var-opt-btn");
    btns.forEach(b => b.disabled = true);

    const vTitle = document.getElementById("var-verdict-title");
    if (idx === ep.correct) {
        btn.classList.add("correct");
        varScore++;
        vTitle.textContent = "✅ Верное решение арбитра!";
        vTitle.style.color = "#2ecc71";
    } else {
        btn.classList.add("wrong");
        btns[ep.correct].classList.add("correct");
        vTitle.textContent = "❌ Ошибка судьи! VAR поправляет:";
        vTitle.style.color = "#ff6b6b";
    }
    document.getElementById("var-rule-text").textContent = ep.rule;
    document.getElementById("var-feedback").classList.remove("hidden");
}

// Отрисовка живой фигурки футболиста (голова, корпус, руки, ноги, бутсы)
function drawHumanPlayer(x, y, color, legSwing = 0, armAngle = 0.3, sliding = false) {
    ctx.save();
    ctx.translate(x, y);
    if (sliding) { ctx.rotate(-1.2); }

    // Тень на газоне
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath(); ctx.ellipse(0, 26, 14, 5, 0, 0, Math.PI * 2); ctx.fill();

    // Ноги и бутсы
    ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-3, 8); ctx.lineTo(-5 + legSwing * 10, 24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, 8); ctx.lineTo(5 - legSwing * 10, 24); ctx.stroke();
    ctx.fillStyle = "#111";
    ctx.fillRect(-8 + legSwing * 10, 22, 7, 4);
    ctx.fillRect(2 - legSwing * 10, 22, 7, 4);

    // Руки
    ctx.strokeStyle = "#fed7aa"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(-12 - armAngle * 14, 4 - armAngle * 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -8); ctx.lineTo(12 + armAngle * 14, 4 - armAngle * 12); ctx.stroke();

    // Футболка (корпус)
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(-8, -11, 16, 20, 4); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 1; ctx.stroke();

    // Голова
    ctx.fillStyle = "#fed7aa";
    ctx.beginPath(); ctx.arc(0, -18, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}

function drawBall(x, y) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.stroke();
}

function drawLabel(text, x, y, bg = "rgba(0,0,0,0.75)") {
    ctx.font = "bold 10px sans-serif";
    const w = ctx.measureText(text).width + 8;
    ctx.fillStyle = bg;
    ctx.fillRect(x - w / 2, y - 36, w, 14);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.fillText(text, x, y - 26);
}

function animateVar() {
    const ep = varEpisodes[varIdx];
      if (!isPaused) animProgress += slowMo ? 0.0035 : 0.0085;

    if (animProgress > 1.4) animProgress = 0;
    const t = Math.min(1, animProgress);

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (camMode === 2) {
        if (ep.type === "goal_line" || ep.type === "keeper_block" || ep.type === "dive") {
            // Наводим камеру прямо на линию ворот и вратарскую!
            ctx.translate(-760, -180);
            ctx.scale(2.1, 2.1);
        } else {
            ctx.translate(-320, -130);
            ctx.scale(1.8, 1.8);
        }
    }
    // Газон и разметка
    ctx.fillStyle = "#166534"; ctx.fillRect(0, 0, 760, 340);
    ctx.fillStyle = "#15803d";
    for (let i = 0; i < 760; i += 80) ctx.fillRect(i, 0, 40, 340);

    ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 3;
    ctx.strokeRect(460, 40, 260, 260);
    ctx.strokeRect(640, 105, 80, 130);
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(720, 120, 22, 100);
    ctx.strokeRect(720, 120, 22, 100);

    const swing = Math.sin(t * 18);
   if (ep.type !== "dive") drawHumanPlayer(705, 170, "#facc15", 0, 0.2); // Вратарь

       if (ep.type === "offside_yes") {
        const freezeT = t < 0.25 ? 0 : (t - 0.25) / 0.75;
        const defX = 545 + freezeT * 20, attX = 572 + freezeT * 55;
        drawHumanPlayer(370, 185, "#ef4444", t < 0.25 ? 0.8 : 0);
        drawLabel("Пас!", 370, 185, "#b91c1c");
        drawHumanPlayer(defX, 145, "#2563eb", swing);
        drawLabel("Защитник", defX, 145, "#1d4ed8");
        drawHumanPlayer(attX, 195, "#ef4444", -swing);
        drawLabel("Форвард", attX, 195, "#b91c1c");
        drawBall(380 + freezeT * 247, 195);
        if (camMode === 2 || t < 0.25) {
            ctx.strokeStyle = "#3b82f6"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(defX + 8, 50); ctx.lineTo(defX + 8, 290); ctx.stroke();
            ctx.strokeStyle = "#ef4444"; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(attX + 8, 50); ctx.lineTo(attX + 8, 290); ctx.stroke(); ctx.setLineDash([]);
            drawLabel("СТОП-КАДР ПАСА", 560, 80, "#dc2626");
        }
    } else if (ep.type === "offside_deflect") {
        drawHumanPlayer(380, 155, "#ef4444", 0);
        drawHumanPlayer(535, 155, "#2563eb", swing);
        drawLabel("Вынос защитника", 535, 155, "#1d4ed8");
        drawHumanPlayer(615, 200, "#ef4444", t > 0.65 ? 0.9 : 0);
        drawLabel("Форвард", 615, 200, "#b91c1c");
        let bx, by;
        if (t < 0.35) { bx = 390 + (t / 0.35) * 145; by = 155; }
        else if (t < 0.65) { bx = 535 + ((t - 0.35) / 0.3) * 80; by = 155 + ((t - 0.35) / 0.3) * 45; }
        else { bx = 615 + ((t - 0.65) / 0.35) * 115; by = 200 - ((t - 0.65) / 0.35) * 55; }
        drawBall(bx, by);
    } else if (ep.type === "pass_back") {
        const moveT = Math.min(t, 0.7) / 0.7;
        const p1X = 515 + moveT * 95, p2X = 490 + moveT * 95;
        drawHumanPlayer(p1X, 140, "#ef4444", t < 0.7 ? swing : 0);
        drawLabel("С мячом", p1X, 140, "#b91c1c");
        drawHumanPlayer(p2X, 205, "#ef4444", t > 0.7 ? 0.9 : swing);
        drawLabel("Позади мяча", p2X, 205, "#15803d");
        let bx, by;
        if (t < 0.4) { bx = p1X + 10; by = 145; }
        else if (t < 0.7) { const pt = (t - 0.4) / 0.3; bx = (p1X + 10) - pt * 35; by = 145 + pt * 60; }
        else { const st = (t - 0.7) / 0.3; bx = p2X + st * 145; by = 205 - st * 65; }
        drawBall(bx, by);
    } else if (ep.type === "hand_support") {
        const fall = t > 0.4;
        drawHumanPlayer(545 + t * 20, 158, "#ef4444", swing, 0.5);
        drawLabel("Единоборство", 545 + t * 20, 158, "#b91c1c");
        drawHumanPlayer(565, 178, "#2563eb", fall ? 0 : swing, 0.1, fall);
        if (fall) drawLabel("Опорная рука", 565, 178, "#15803d");
        drawHumanPlayer(410, 198, "#ef4444", 0);
        drawBall(420 + t * 145, 198);
        if (camMode === 2 && t > 0.7) { ctx.strokeStyle = "#2ecc71"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(565, 198, 14, 0, Math.PI * 2); ctx.stroke(); }
    } else if (ep.type === "hand_penalty") {
        drawHumanPlayer(410, 162, "#ef4444", t < 0.2 ? -0.9 : 0.7);
        drawLabel("Удар", 410, 162, "#b91c1c");
        drawHumanPlayer(570, 170, "#2563eb", 0, 1.3);
        drawLabel("Рука в сторону", 570, 170, "#1d4ed8");
        drawBall(420 + t * 140, 162);
        if (camMode === 2 && t > 0.7) { ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(556, 162, 14, 0, Math.PI * 2); ctx.stroke(); }
    } else if (ep.type === "clean_tackle") {
        const attX = 470 + t * 115;
        drawHumanPlayer(attX, 170, "#ef4444", swing, 0.3, t > 0.62);
        drawHumanPlayer(565, 185, "#2563eb", 0, 0.2, t > 0.42);
        drawBall(t > 0.52 ? 565 - (t - 0.52) * 130 : attX + 12, t > 0.52 ? 175 + (t - 0.52) * 160 : 185);
    } else if (ep.type === "red_foul") {
        const attX = 500 + t * 115, defX = 455 + t * 145, hit = t > 0.55;
        drawHumanPlayer(attX, 175, "#ef4444", hit ? 0 : swing, 0.4, hit);
        drawHumanPlayer(defX, 178, "#2563eb", hit ? 0 : swing, 0.2, t > 0.48);
        drawBall(attX + 14, 182);
        if (camMode === 2 && hit) { ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(attX - 5, 185, 15, 0, Math.PI * 2); ctx.stroke(); }
    } else if (ep.type === "goal_line") {
        drawHumanPlayer(525, 170, "#ef4444", t < 0.2 ? -0.9 : 0.8);
        drawLabel("Удар", 525, 170, "#b91c1c");
        drawBall(535 + t * 181, 170);
        if (camMode === 2 && t > 0.75) { ctx.strokeStyle = "#facc15"; ctx.lineWidth = 2; ctx.strokeRect(712, 158, 16, 24); }
    } else if (ep.type === "keeper_block") {
        drawHumanPlayer(475, 170, "#ef4444", t < 0.2 ? -0.9 : 0.8);
        drawLabel("Дальний удар", 475, 170, "#b91c1c");
        drawHumanPlayer(665, 170, "#ef4444", 0);
        drawLabel("Закрыл обзор", 665, 170, "#b91c1c");
        drawBall(485 + t * 235, 170);
    } else {
        const keeperX = 705 - Math.min(t, 0.45) * 95, attX = 490 + t * 145, dive = t > 0.48;
        drawHumanPlayer(keeperX, 175, "#facc15", 0, -0.3);
        drawLabel("Убрал руки", keeperX + 18, 175, "#ca8a04");
        drawHumanPlayer(attX, 175, "#ef4444", dive ? 0 : swing, 0.6, dive);
              if (dive) drawLabel("Падение в штрафной", attX - 28, 175, "#b91c1c");
        drawBall(500 + t * 238, 155 - t * 72);
        if (camMode === 2 && dive) {
            ctx.strokeStyle = "#2ecc71"; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
            ctx.beginPath(); ctx.moveTo(648, 145); ctx.lineTo(648, 205); ctx.stroke(); ctx.setLineDash([]);
        }
    }

    ctx.restore();
    animId = requestAnimationFrame(animateVar);
}
function finishVar() {
    cancelAnimationFrame(animId);
    document.getElementById("var-stage").classList.add("hidden");
    document.getElementById("var-result").classList.remove("hidden");
    const rating = Math.max(1.0, (varScore * 1.0)).toFixed(1);
    document.getElementById("var-final-score").textContent = `Твой рейтинг арбитра: ${rating} / 10.0 (Верно: ${varScore} из 10)`;
    let rank = varScore >= 9 ? "🏆 Арбитр финала Лиги чемпионов! Идеальное знание правил и железные нервы."
        : varScore >= 7 ? "⚖️ Судья высшей категории РПЛ! Отличный результат, лишь пара спорных моментов."
        : varScore >= 5 ? "📺 Стажер VAR-центра. Базовые правила знаешь, но в тонкостях стоит потренироваться!"
        : "🚩 Трибуны негодуют! Пересмотри повторы еще раз и изучи подсказки после эпизодов.";
    document.getElementById("var-rank-text").textContent = rank;
}
