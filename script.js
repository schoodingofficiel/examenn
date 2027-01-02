(function () {
    const STORAGE_KEY = "schooding_exam_config_v1";

    function promptConfig() {
        const displayedName = window.prompt("Nom à afficher ?", "") || "Élève";
        const numberOfExercises = Math.max(0, parseInt(window.prompt("Combien d'exercices au total ? (1-12)", "12"), 10) || 0);

        const exercisePoints = [];
        for (let i = 1; i <= numberOfExercises; i++) {
            const pts = window.prompt(`Points pour l'ex ${i} ?`, "2");
            exercisePoints.push((pts ?? "2") + "pts");
        }

        const qcmInput = window.prompt("Quels numéros sont des QCM ? (ex: 2,5,8) - Laissez vide si aucun", "");
        const qcmList = qcmInput
            ? qcmInput.split(",").map(n => parseInt(n.trim(), 10)).filter(n => !Number.isNaN(n))
            : [];

        const startInMinutes = Math.max(0, parseFloat(window.prompt("Commence dans combien de minutes ? (0 = tout de suite)", "0")) || 0);
        const h = parseInt(window.prompt("Durée de l'épreuve - Heures ?", "1"), 10) || 0;
        const m = parseInt(window.prompt("Durée de l'épreuve - Minutes ?", "30"), 10) || 0;

        const totalExamSeconds = Math.max(1, (h * 3600) + (m * 60));
        const startTime = Date.now() + (startInMinutes * 60 * 1000);
        const endTime = startTime + (totalExamSeconds * 1000);

        return {
            displayedName,
            numberOfExercises,
            exercisePoints,
            qcmList,
            startTime,
            endTime
        };
    }

    function loadConfig() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed.startTime !== "number" || typeof parsed.endTime !== "number") {
                return null;
            }
            return parsed;
        } catch (e) {
            return null;
        }
    }

    function saveConfig(cfg) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
        } catch (e) {}
    }

    let config = loadConfig();
    if (!config) {
        config = promptConfig();
        saveConfig(config);
    }

    // === 3. MISE À JOUR DE L'INTERFACE PARENTE ===
    const timeBox = document.getElementById("time");
    const nameContainer = document.querySelector("#time .small");
    const nameSpan = document.querySelector("#time .small i") || nameContainer;
    const navTabs = document.querySelector(".nav-tabs");
    const instructionsTab = document.getElementById("itab");
    const preCountdownElement = document.querySelector(".precountdown");
    const countdownElement = document.querySelector(".countdown");

    function applyConfigToUI(cfg) {
        if (timeBox) {
            timeBox.style.setProperty("display", "flex", "important");
            timeBox.style.setProperty("flex-direction", "column", "important");
            timeBox.style.setProperty("justify-content", "center", "important");
            timeBox.style.setProperty("align-items", "flex-end", "important");
            timeBox.style.setProperty("text-align", "right", "important");
            timeBox.style.setProperty("padding-right", "10px", "important");
            timeBox.style.setProperty("line-height", "1.15", "important");
            timeBox.style.setProperty("color", "white", "important");
        }

        if (nameContainer) {
            nameContainer.style.setProperty("font-size", "12px", "important");
            nameContainer.style.setProperty("line-height", "1.1", "important");
            nameContainer.style.setProperty("margin-bottom", "1px", "important");
            nameContainer.style.setProperty("opacity", "0.95", "important");
        }

        if (nameSpan) {
            nameSpan.innerHTML = `<span style="font-style: italic; font-size: 12px;">${cfg.displayedName}</span>`;
        }

        if (preCountdownElement) {
            preCountdownElement.style.setProperty("display", "block", "important");
            preCountdownElement.style.setProperty("font-style", "normal", "important");
            preCountdownElement.style.setProperty("font-size", "15px", "important");
            preCountdownElement.style.setProperty("font-weight", "400", "important");
            preCountdownElement.style.setProperty("line-height", "1.2", "important");
            preCountdownElement.style.setProperty("margin", "0", "important");
            preCountdownElement.style.setProperty("color", "white", "important");
        }

        if (countdownElement) {
            countdownElement.style.setProperty("display", "block", "important");
            countdownElement.style.setProperty("font-style", "normal", "important");
            countdownElement.style.setProperty("font-size", "15.5px", "important");
            countdownElement.style.setProperty("font-weight", "500", "important");
            countdownElement.style.setProperty("line-height", "1.2", "important");
            countdownElement.style.setProperty("margin", "0", "important");
            countdownElement.style.setProperty("color", "white", "important");
            countdownElement.style.setProperty("background-color", "transparent", "important");
            countdownElement.style.setProperty("background", "transparent", "important");
        }

        if (instructionsTab) {
            instructionsTab.style.setProperty("display", "inline-block", "important");
            instructionsTab.style.setProperty("order", "-1", "important");
            instructionsTab.style.cursor = "pointer";
            instructionsTab.style.verticalAlign = "middle";
            instructionsTab.style.lineHeight = "1.2";
            instructionsTab.innerHTML = "Instructions<br>Aide";
        }

        if (!navTabs) return;
        navTabs.querySelectorAll(".nav-exo").forEach((link, i) => {
            const exoNum = i + 1;
            if (i < cfg.numberOfExercises) {
                link.classList.remove("disabled");
                link.style.display = "inline-block";
                link.style.cursor = "pointer";
                link.style.pointerEvents = "auto";
                link.setAttribute("data-toggle", "tab");

                link.childNodes.forEach(n => {
                    if (n.nodeType === 3 && n.textContent.includes("Ex")) n.textContent = ` Ex ${exoNum}`;
                });

                const small = link.querySelector("small");
                if (small && cfg.exercisePoints[i] !== undefined) {
                    const saveIcon = small.querySelector(".exoSave");
                    small.textContent = cfg.exercisePoints[i] + " ";
                    if (saveIcon) small.appendChild(saveIcon);
                }

                const icon = link.querySelector(".material-icons");
                if (icon) {
                    icon.textContent = cfg.qcmList.includes(exoNum) ? "check_box" : "code";
                }
            } else {
                link.style.display = "none";
            }
        });
    }

    applyConfigToUI(config);

    // Modale propre indépendante de la fonction confirm() surchargée de Schooding
    let isReconfiguring = false;
    function openReconfigModal() {
        if (isReconfiguring || document.getElementById("customReconfigBackdrop")) return;
        isReconfiguring = true;

        const backdrop = document.createElement("div");
        backdrop.id = "customReconfigBackdrop";
        backdrop.style.cssText = [
            "position:fixed", "inset:0", "background:rgba(0,0,0,0.45)",
            "z-index:2000000", "display:flex", "align-items:center", "justify-content:center"
        ].join(";");

        const box = document.createElement("div");
        box.style.cssText = [
            "background:#fff", "color:#222", "padding:20px 22px", "border-radius:6px",
            "max-width:420px", "width:90%", "box-shadow:0 10px 30px rgba(0,0,0,0.35)",
            "font-family:sans-serif"
        ].join(";");

        box.innerHTML = `
            <div style="font-weight:700;font-size:16px;margin-bottom:8px;">Reconfigurer l'examen</div>
            <div style="font-size:14px;color:#555;margin-bottom:16px;">
                Relancer le questionnaire de configuration (nom, exercices, points, QCM, chrono) ?
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
                <button type="button" id="cancelReconfigBtn" class="btn btn-light btn-sm">Annuler</button>
                <button type="button" id="confirmReconfigBtn" class="btn btn-primary btn-sm">Reconfigurer</button>
            </div>
        `;

        backdrop.appendChild(box);
        document.body.appendChild(backdrop);

        const closeModal = () => {
            backdrop.remove();
            isReconfiguring = false;
        };

        backdrop.addEventListener("click", (ev) => {
            if (ev.target === backdrop) closeModal();
        });
        box.querySelector("#cancelReconfigBtn").addEventListener("click", closeModal);
        box.querySelector("#confirmReconfigBtn").addEventListener("click", () => {
            closeModal();
            try {
                localStorage.removeItem(STORAGE_KEY);
            } catch (err) {}

            setTimeout(() => {
                const nextConfig = promptConfig();
                config = nextConfig;
                saveConfig(config);
                applyConfigToUI(config);
            }, 10);
        });
    }

    // === RECONFIGURATION SUR 4 CLICS SUR LE NOM EN HAUT À DROITE ===
    const resetTarget = nameContainer || timeBox;
    if (resetTarget) {
        let clickTimestamps = [];
        resetTarget.style.cursor = "pointer";
        resetTarget.addEventListener("click", function (e) {
            e.stopPropagation();
            const now = Date.now();
            clickTimestamps = clickTimestamps.filter(t => now - t < 1200);
            clickTimestamps.push(now);

            if (clickTimestamps.length >= 4) {
                clickTimestamps = [];
                openReconfigModal();
            }
        });
    }

    // === 4. CHRONO ===
    function formatChrono(remainingSeconds) {
        const sec = Math.max(0, Math.floor(remainingSeconds));
        const hours = Math.floor(sec / 3600);
        const mins = Math.floor((sec % 3600) / 60);
        const secs = sec % 60;

        const mm = mins.toString().padStart(2, "0");
        const ss = secs.toString().padStart(2, "0");

        if (hours > 0) {
            return `${hours}h ${mm}m ${ss}s`;
        }
        return `${mm}m ${ss}s`;
    }

    function render() {
        const now = Date.now();

        const timeHue = (now / 10000) % 360;
        const navColor = `hsl(${timeHue}, 100%, 30%)`;
        const activeColor = `hsl(${timeHue}, 100%, 40%)`;

        if (navTabs) {
            navTabs.style.backgroundColor = navColor;
            navTabs.querySelectorAll(".nav-link").forEach(link => {
                link.style.setProperty("background-color", link.classList.contains("active") ? activeColor : navColor, "important");
            });
        }

        if (preCountdownElement) {
            preCountdownElement.style.display = "block";
            preCountdownElement.style.fontSize = "11px";
            preCountdownElement.style.color = "white";
        }

        if (countdownElement) {
            countdownElement.style.display = "block";
            countdownElement.style.color = "white";
            countdownElement.style.setProperty("background-color", "transparent", "important");
        }

        if (now < config.startTime) {
            const beforeRemaining = (config.startTime - now) / 1000;
            if (preCountdownElement) preCountdownElement.textContent = "Commence dans : ";
            if (countdownElement) countdownElement.innerText = formatChrono(beforeRemaining);
            requestAnimationFrame(render);
            return;
        }

        const diff = config.endTime - now;
        const remaining = Math.max(0, Math.floor(diff / 1000));

        if (preCountdownElement) preCountdownElement.textContent = "Termine dans : ";
        if (countdownElement) countdownElement.innerText = formatChrono(remaining);

        if (diff > 0) {
            requestAnimationFrame(render);
        } else {
            if (preCountdownElement) preCountdownElement.style.display = "none";
            if (countdownElement) countdownElement.innerText = "Temps écoulé !";
        }
    }

    render();
})();
