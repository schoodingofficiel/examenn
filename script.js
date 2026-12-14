(function() {
    // === 1. NETTOYAGE DES INTERVALLES PRÉCÉDENTS ===
    let id = window.setInterval(function() {}, 0);
    while (id--) { window.clearInterval(id); window.clearTimeout(id); }

    // === 2. CONFIGURATION DYNAMIQUE ===
    const displayedName = prompt("Nom à afficher ?", "Paul Clairembault") || "Élève";
    const numberOfExercises = Math.max(0, parseInt(prompt("Combien d'exercices au total ? (1-12)")) || 0);

    const exercisePoints = [];
    for (let i = 1; i <= numberOfExercises; i++) {
        let pts = prompt(`Points pour l'ex ${i} ?`, "2");
        exercisePoints.push(pts + "pts");
    }

    // Sélection des QCM
    const qcmInput = prompt("Quels numéros sont des QCM ? (ex: 2,5,8) - Laissez vide si aucun");
    const qcmList = qcmInput ? qcmInput.split(',').map(n => parseInt(n.trim())) : [];

    // Réglage du début ("Commence dans") et de la durée de l'épreuve
    const startInMinutes = Math.max(0, parseFloat(prompt("Commence dans combien de minutes ? (0 = tout de suite)", "0")) || 0);
    const h = parseInt(prompt("Durée de l'épreuve - Heures ?", "1")) || 0;
    const m = parseInt(prompt("Durée de l'épreuve - Minutes ?", "30")) || 0;

    const totalExamSeconds = Math.max(1, (h * 3600) + (m * 60));
    const startTime = Date.now() + (startInMinutes * 60 * 1000);
    const endTime = startTime + (totalExamSeconds * 1000);

    // === 3. MISE À JOUR DE L'INTERFACE PARENTE ===
    const nameSpan = document.querySelector("#time .small i") || document.querySelector("#time .small");
    if (nameSpan) nameSpan.innerHTML = `<span style="font-style: italic;">${displayedName}</span>`;

    const navTabs = document.querySelector(".nav-tabs");
    const preCountdownElement = document.querySelector(".precountdown");
    const countdownElement = document.querySelector(".countdown");

    function activerOnglet(link) {
        const targetSelector = link.getAttribute("href");
        if (!targetSelector || !targetSelector.startsWith("#")) return;

        document.querySelectorAll(".nav-tabs .nav-link").forEach(tab => {
            tab.classList.remove("active");
            tab.setAttribute("aria-selected", "false");
        });
        link.classList.remove("disabled");
        link.classList.add("active");
        link.setAttribute("aria-selected", "true");

        document.querySelectorAll("#exoTabContent .tab-pane").forEach(pane => {
            pane.classList.remove("show", "active");
        });
        const targetPane = document.querySelector(targetSelector);
        if (targetPane) {
            targetPane.classList.add("show", "active");
        }
    }

    function initExercises() {
        if (!navTabs) return;
        navTabs.querySelectorAll(".nav-exo").forEach((link, i) => {
            const exoNum = i + 1;
            if (i < numberOfExercises) {
                link.classList.remove("disabled");
                link.removeAttribute("disabled");
                link.removeAttribute("aria-disabled");
                link.style.display = "inline-block";
                link.style.cursor = "pointer";
                link.style.pointerEvents = "auto";
                link.style.opacity = "1";
                link.setAttribute("data-toggle", "tab");

                // Mise à jour du texte "Ex X"
                link.childNodes.forEach(n => {
                    if (n.nodeType === 3 && n.textContent.includes('Ex')) n.textContent = ` Ex ${exoNum}`;
                });

                // Mise à jour des points
                if (link.querySelector("small")) link.querySelector("small").textContent = exercisePoints[i];

                // Icône dynamique : Case à cocher pour QCM, Code pour les autres
                const icon = link.querySelector(".material-icons");
                if (icon) {
                    icon.textContent = qcmList.includes(exoNum) ? "check_box" : "code";
                }
            } else {
                link.style.display = "none";
            }
        });
    }

    initExercises();

    // Capture en phase de capture pour garder les exercices cliquables à tout moment
    document.addEventListener("click", (e) => {
        const link = e.target.closest(".nav-tabs .nav-link");
        if (!link) return;
        if (link.classList.contains("nav-exo") && link.style.display === "none") return;

        link.classList.remove("disabled");
        link.style.pointerEvents = "auto";
        if (link.getAttribute("href") && link.getAttribute("href").startsWith("#")) {
            e.preventDefault();
            e.stopPropagation();
            activerOnglet(link);
        }
    }, true);

    // === 4. FORMATAGE ET RENDU DU CHRONO ===
    function formatChrono(remainingSeconds) {
        const sec = Math.max(0, Math.floor(remainingSeconds));
        const hours = Math.floor(sec / 3600);
        const mins = Math.floor((sec % 3600) / 60);
        const secs = sec % 60;

        const mm = mins.toString().padStart(2, '0');
        const ss = secs.toString().padStart(2, '0');

        // Dès qu'il reste moins d'une heure, le "0h" disparaît et on garde minutes + secondes
        if (hours > 0) {
            return `${hours}h ${mm}m ${ss}s`;
        }
        return `${mm}m ${ss}s`;
    }

    function appliquerStyleChronoNeutre() {
        if (!countdownElement) return;
        countdownElement.style.setProperty("background-color", "transparent", "important");
        countdownElement.style.setProperty("background", "transparent", "important");
        countdownElement.style.setProperty("color", "white", "important");
    }

    function render() {
        const now = Date.now();

        // Maintient les exercices actifs et cliquables même avant le début
        if (navTabs) {
            navTabs.querySelectorAll(".nav-exo").forEach((link, i) => {
                if (i < numberOfExercises) {
                    link.classList.remove("disabled");
                    link.removeAttribute("disabled");
                    link.style.pointerEvents = "auto";
                }
            });
        }

        // Couleur de la barre d'onglets
        const timeHue = (now / 10000) % 360;
        const navColor = `hsl(${timeHue}, 100%, 30%)`;
        const activeColor = `hsl(${timeHue}, 100%, 40%)`;

        if (navTabs) {
            navTabs.style.backgroundColor = navColor;
            navTabs.querySelectorAll(".nav-link").forEach(link => {
                link.style.setProperty("background-color", link.classList.contains("active") ? activeColor : navColor, "important");
            });
        }

        appliquerStyleChronoNeutre();

        // Phase 1 : Avant le début de l'épreuve
        if (now < startTime) {
            const beforeRemaining = (startTime - now) / 1000;
            if (preCountdownElement) {
                preCountdownElement.style.display = "";
                preCountdownElement.textContent = "Commence dans : ";
            }
            if (countdownElement) {
                countdownElement.innerText = formatChrono(beforeRemaining);
            }
            requestAnimationFrame(render);
            return;
        }

        // Phase 2 : Pendant l'épreuve
        const diff = endTime - now;
        const remaining = Math.max(0, Math.floor(diff / 1000));

        if (preCountdownElement) {
            preCountdownElement.style.display = "none";
        }

        if (countdownElement) {
            countdownElement.innerText = formatChrono(remaining);
        }

        if (diff > 0) {
            requestAnimationFrame(render);
        } else {
            if (countdownElement) countdownElement.innerText = "Temps écoulé !";
        }
    }

    render();
})();
