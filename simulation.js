/**
 * Simulation visuelle de l'ecran de compilation Schooding.
 * Les resultats sont fixes et reprennent l'exemple des captures; aucun code C# n'est execute.
 */

function setupGlobalSimulation() {
    document.querySelectorAll('.exoIframe').forEach(frame => {
        const installer = () => {
            try {
                const frameWindow = frame.contentWindow;
                const frameDoc = $(frame.contentDocument);
                if (!frameDoc.find('#runBtn').length) return;

                const exerciseId = frame.getAttribute('data-exoId');
                frameWindow.submit = () => simulateCompilation(frameDoc, exerciseId);
            } catch (error) {
                console.warn('Simulation indisponible pour cet exercice.', error);
            }
        };

        frame.addEventListener('load', installer);
        if (frame.contentDocument && frame.contentDocument.readyState === 'complete') installer();
    });
}

function simulateCompilation(doc, exerciseId) {
    const runButton = doc.find('#runBtn');
    const lastResult = doc.find('#lastresult');
    const progressContent = doc.find('#progressContent');
    const progressBody = doc.find('#progressContentBody');
    const resultContent = doc.find('#resultContent');
    const resultBody = doc.find('#resultContentBody');
    const resultTitle = doc.find('#resultContentTitle');

    if (!runButton.length || !progressContent.length || !resultContent.length) return;

    runButton.prop('disabled', true)
        .html('<span class="material-icons">hourglass_empty</span> Compilation...');
    resultContent.hide();
    progressContent.show();
    lastResult.addClass('fullscreen');

    progressBody.html(`
        <div class="progress my-3" style="height:20px" aria-label="Progression de l'evaluation">
            <div class="progress-bar progress-bar-striped progress-bar-animated" role="progressbar"
                 style="width:0%" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div>
        </div>
    `);
    const bar = progressBody.find('.progress-bar');

    // Duree variable, progression reguliere par etapes, comme une evaluation serveur.
    const duration = 2600 + Math.floor(Math.random() * 1300);
    const startedAt = Date.now();
    const interval = setInterval(() => {
        const elapsed = Date.now() - startedAt;
        const percent = Math.min(100, Math.round((elapsed / duration) * 100));
        bar.css('width', `${percent}%`).attr('aria-valuenow', percent);

        if (percent >= 100) {
            clearInterval(interval);
            setTimeout(() => showSimulatedResult(doc, runButton, progressContent, resultContent,
                resultBody, resultTitle, lastResult, exerciseId), 450);
        }
    }, 100);
}

function showSimulatedResult(doc, runButton, progressContent, resultContent, resultBody,
    resultTitle, lastResult, exerciseId) {
    progressContent.hide();
    resultTitle.text('50% des tests passent...');

    // Sorties d'exemple recopiees des captures fournies.
    const consoleOutput = `**Constructeur complet**
ID: 1
Nom: Simba
Espèce: Lion
Changement du nom:
ID: 1
Nom: Baba
Espèce: Lion
**Constructeur partiel**
ID: 2
Nom: 1
Espèce: Tigre
**Constructeur par copie**
ID: 1
Nom: Baba
Espèce: Lion`;

    const expectedOutput = `**Constructeur complet**
ID: 1
Nom: Simba
Espèce: Lion
Changement du nom:
ID: 1
Nom: Baba
Espèce: Lion
**Constructeur partiel**
ID: 2
Nom:
Espèce: Tigre
**Constructeur par copie**
ID: 1
Nom: Baba
Espèce: Lion`;

    const safeText = value => $('<div>').text(value).html();
    const detail = `
        <div class="list-group-item d-flex justify-content-between align-items-center text-success">
            <span>Compilation</span><span class="material-icons">check_circle</span>
        </div>
        <div class="list-group-item d-flex justify-content-between align-items-center text-success">
            <span>Test 1 : Just one set</span><span class="material-icons">check_circle</span>
        </div>
        <div class="list-group-item p-3">
            <div class="d-flex justify-content-between align-items-center text-danger mb-2">
                <span>Test 2 : Validator</span><span class="material-icons">cancel</span>
            </div>
            <div class="mb-3"><div>Attendu&nbsp;&nbsp;&nbsp; : 'Nom:'</div><div>Lu&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; : 'Nom: 1'</div></div>
            <div class="row">
                <div class="col-md-6"><div class="font-weight-bold mb-1">Sortie console</div>
                    <textarea class="form-control bg-secondary text-white" rows="12" readonly>${safeText(consoleOutput)}</textarea>
                </div>
                <div class="col-md-6"><div class="font-weight-bold mb-1">Sortie attendue</div>
                    <textarea class="form-control bg-secondary text-white" rows="12" readonly>${safeText(expectedOutput)}</textarea>
                </div>
            </div>
        </div>
        ${[3, 4, 5, 6].map(n => `
            <div class="list-group-item d-flex justify-content-between align-items-center text-warning">
                <span>Test ${n}</span><span class="material-icons">schedule</span>
            </div>`).join('')}
    `;

    resultBody.html(detail);
    resultContent.css('display', 'flex').show();
    lastResult.addClass('fullscreen');

    runButton.prop('disabled', false)
        .html('<span class="material-icons">play_circle_outline</span>Exécuter');

    // 50% affiche une progression partielle, sans marquer l'exercice comme entierement valide.
    if (typeof updateProgressions === 'function') updateProgressions(exerciseId, 50);
}

$(document).ready(setupGlobalSimulation);
