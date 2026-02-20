// San Viceroy Chaos Grid Simulation Logic

const mapContainer = document.getElementById('map-grid');
const feedContainer = document.getElementById('intel-feed');

// Current App State
let nodes = [];
let simInterval;
let metrics = {
    danger: 89,
    load: 124,
    speed: 115,
    stressLevel: 'CRITICAL'
};

let actionsState = {
    EMS_REROUTE: false,
    WARN_CIVILIANS: false,
    CONTAIN_IMPACT: false
};

// Math Utils
const randomCoordX = () => Math.floor(Math.random() * 95) + 2;
const randomCoordY = () => Math.floor(Math.random() * 95) + 2;

// Initialize
function initSim() {
    updateTime();
    setInterval(updateTime, 1000);

    // Create initial tracking entities
    createNode('suspect', 60, 40);
    for (let i = 0; i < 4; i++) createNode('police', 65, 45 + i * 2);
    for (let i = 0; i < 3; i++) createNode('ems', 20 + i * 15, 20);
    for (let i = 0; i < 60; i++) createNode('civ', randomCoordX(), randomCoordY());

    logIntel("SYSTEM ONLINE. High-speed chase detected.", "danger");
    logIntel("Suspect entering multi-zone junction.", "warning");

    // Start simulations
    setInterval(generateRandomIntel, 6000);
    simInterval = setInterval(simulationTick, 800);
    updateMetricsVisuals();
}

// DOM Node creation factory
function createNode(type, x, y) {
    const el = document.createElement('div');
    el.className = `map-node node-${type}`;
    el.style.left = `${x}%`;
    el.style.top = `${y}%`;
    mapContainer.appendChild(el);

    const node = { id: Math.random(), el, type, x, y, active: true };
    nodes.push(node);
    return node;
}

let chaseTarget = { x: 20, y: 20 };

// Simulation tick loop
function simulationTick() {
    const suspect = nodes.find(n => n.type === 'suspect');
    if (!suspect) return;

    // Suspect changes target destination periodically
    if (Math.random() > 0.8) {
        chaseTarget = { x: randomCoordX(), y: Math.min(80, randomCoordY()) };
    }

    nodes.forEach(node => {
        if (!node.active) return;

        let dx = 0, dy = 0;
        let speed = 2;

        if (node.type === 'suspect') {
            speed = metrics.speed / 25;
            if (actionsState.CONTAIN_IMPACT) speed *= 0.4;

            dx = (chaseTarget.x - node.x) > 0 ? speed : -speed;
            dy = (chaseTarget.y - node.y) > 0 ? speed : -speed;

            dx += (Math.random() - 0.5) * 6;
            dy += (Math.random() - 0.5) * 6;
        }
        else if (node.type === 'police') {
            speed = (metrics.speed / 25) - 0.2;
            dx = (suspect.x - node.x) > 0 ? speed : -speed;
            dy = (suspect.y - node.y) > 0 ? speed : -speed;
            dx += (Math.random() - 0.5) * 4;
            dy += (Math.random() - 0.5) * 4;
        }
        else if (node.type === 'ems') {
            speed = 3;
            if (actionsState.EMS_REROUTE) {
                // Reroute active: EMS avoids the suspect path deliberately
                dx = (node.x - suspect.x) > 0 ? speed : -speed;
                dy = (node.y - suspect.y) > 0 ? speed : -speed;
            } else {
                dx = (Math.random() - 0.5) * 6;
                dy = (Math.random() - 0.5) * 6;
            }
        }
        else if (node.type === 'civ') {
            if (actionsState.WARN_CIVILIANS) {
                // Warning active: civilians clear the central zones
                speed = 1.5;
                if (node.x < 50) dx = -speed; else dx = speed;
                if (node.y < 50) dy = -speed; else dy = speed;
            } else {
                dx = (Math.random() - 0.5) * 2;
                dy = (Math.random() - 0.5) * 2;
            }
        }

        // Apply movement with boundary constraints
        node.x = Math.max(3, Math.min(97, node.x + dx));
        node.y = Math.max(3, Math.min(97, node.y + dy));

        node.el.style.left = `${node.x}%`;
        node.el.style.top = `${node.y}%`;
    });

    // Random metric fluctuations to simulate live telemetry
    if (Math.random() > 0.6) {
        let dangerChange = (Math.random() - 0.5) * 4;
        if (actionsState.WARN_CIVILIANS) dangerChange -= 1;
        metrics.danger = Math.min(100, Math.max(0, metrics.danger + dangerChange));

        let loadChange = (Math.random() - 0.5) * 8;
        if (actionsState.CONTAIN_IMPACT) loadChange += 3;
        metrics.load = Math.max(20, metrics.load + loadChange);

        // Speed fluctuations
        let targetSpeed = 115;
        if (actionsState.CONTAIN_IMPACT) targetSpeed = 60;
        metrics.speed += (targetSpeed - metrics.speed) * 0.1 + (Math.random() - 0.5) * 10;
        metrics.speed = Math.max(20, Math.min(160, metrics.speed));
    }

    updateMetricsVisuals();
}

// Tactical feed logging
function logIntel(msg, type = "info") {
    const el = document.createElement('div');
    const time = new Date().toLocaleTimeString('en-US', { hour12: false, hour: "numeric", minute: "numeric", second: "numeric" });
    el.className = `intel-item ${type}`;

    // Create typewriter container
    const headerHtml = `<span style="opacity:0.6; font-family:'Orbitron',sans-serif; margin-right: 8px; font-size: 0.9em;">[${time}]</span>`;
    el.innerHTML = `${headerHtml} <span class="typewriter-text"></span><span class="typewriter-cursor"></span>`;
    feedContainer.prepend(el);

    if (feedContainer.children.length > 50) {
        feedContainer.lastElementChild.remove();
    }

    const textSpan = el.querySelector('.typewriter-text');
    const cursorSpan = el.querySelector('.typewriter-cursor');
    let i = 0;

    function typeWriter() {
        if (i < msg.length) {
            textSpan.innerHTML += msg.charAt(i);
            i++;
            setTimeout(typeWriter, 15 + Math.random() * 20); // random typing delay for realism
        } else {
            // Remove cursor a little after it finishes typing
            setTimeout(() => { if (cursorSpan) cursorSpan.remove(); }, 2000);
        }
    }
    typeWriter();
}

function updateTime() {
    document.getElementById('sys-time').innerText = `SYS.TIME: ` + new Date().toLocaleTimeString('en-US', { hour12: false });
}

// Handling User Actions
window.triggerAction = function (actionId) {
    const btnId = actionId === 'EMS_REROUTE' ? 'btn-ems' :
        actionId === 'WARN_CIVILIANS' ? 'btn-civ' : 'btn-impact';
    const titleId = actionId === 'EMS_REROUTE' ? 'title-ems' :
        actionId === 'WARN_CIVILIANS' ? 'title-civ' : 'title-impact';

    const btn = document.getElementById(btnId);
    const titleEl = document.getElementById(titleId);

    actionsState[actionId] = !actionsState[actionId];

    if (actionsState[actionId]) {
        btn.classList.add('active-action');
        titleEl.innerText = `[ACTIVE] ` + titleEl.innerText.replace('[EXECUTE] ', '').replace('[ACTIVE] ', '');
    } else {
        btn.classList.remove('active-action');
        titleEl.innerText = `[EXECUTE] ` + titleEl.innerText.replace('[ACTIVE] ', '').replace('[EXECUTE] ', '');
    }

    if (actionId === 'EMS_REROUTE') {
        logIntel(actionsState[actionId] ? "EMS Re-route activated. Corridors cleared." : "EMS running on standard routes.", "warning");
        if (actionsState[actionId]) {
            metrics.danger -= 15;
            metrics.stressLevel = 'ELEVATED';
        }
    }

    if (actionId === 'WARN_CIVILIANS') {
        logIntel(actionsState[actionId] ? "Civilian panic mitigation signal broadcast." : "Civilian mitigation disabled.", "info");
        if (actionsState[actionId]) {
            metrics.danger -= 25;
            metrics.load -= 15;
        }
    }

    if (actionId === 'CONTAIN_IMPACT') {
        logIntel(actionsState[actionId] ? "Zone containment initiated. Traffic jammed to redirect chaos." : "Containment dropped.", "danger");
        if (actionsState[actionId]) {
            metrics.stressLevel = 'CRITICAL OVERLOAD';
            document.getElementById('zone-hospital').classList.add('text-danger');
        } else {
            metrics.stressLevel = 'CRITICAL';
        }
    }

    metrics.danger = Math.max(0, metrics.danger);
    updateMetricsVisuals();
}

function updateMetricsVisuals() {
    document.getElementById('metric-danger').innerText = `${Math.floor(metrics.danger)}%`;
    document.getElementById('bar-danger').style.width = `${Math.floor(metrics.danger)}%`;

    document.getElementById('metric-load').innerText = `${Math.floor(metrics.load)}%`;
    document.getElementById('bar-load').style.width = `${Math.min(100, Math.floor(metrics.load / 1.5))}%`;

    document.getElementById('metric-speed').innerText = `${Math.floor(metrics.speed)} MPH`;
    document.getElementById('bar-speed').style.width = `${Math.min(100, Math.floor(metrics.speed / 1.6))}%`;

    const stressEl = document.getElementById('metric-stress');
    stressEl.innerText = metrics.stressLevel;

    if (metrics.stressLevel === 'CRITICAL OVERLOAD') {
        stressEl.style.textShadow = '0 0 15px var(--red)';
        stressEl.classList.add('text-danger');
    } else {
        stressEl.style.textShadow = '';
    }

    // Dynamic Trend Indicators
    document.getElementById('trend-danger').innerText = metrics.danger > 75 ? '↑ SURGE' : '↓ DROPPING';
    document.getElementById('trend-danger').style.color = metrics.danger > 75 ? 'var(--red)' : 'var(--cyan)';

    document.getElementById('trend-load').innerText = metrics.load > 100 ? '↑ OVERSATURATED' : '↓ STABLE';
    document.getElementById('trend-load').style.color = metrics.load > 100 ? 'var(--yellow)' : 'var(--cyan)';

    document.getElementById('trend-speed').innerText = metrics.speed > 100 ? '↑ HIGH RISK' : '↓ SLOWING';
    document.getElementById('trend-speed').style.color = metrics.speed > 100 ? 'var(--red)' : 'var(--cyan)';
}

// Procedural event text generator
const intelSources = ["[SYS-AUTO]", "[AERO-3]", "[DISPATCH]", "[CAM-9X]", "[TACTICAL]"];
const randomMessages = [
    "Traffic collision reported on Sector 4.",
    "Suspect vehicle sideswiped civilian sedan.",
    "Helicopter 3 reporting visual loss. Reacquiring.",
    "Hospital priority entrance blocked by traffic overflow.",
    "Civilian override codes failing in Business District.",
    "School lockdown successfully initiated.",
    "Suspect accelerating towards dense traffic.",
    "EMS Unit 4 diverted due to roadblock."
];

function generateRandomIntel() {
    const src = intelSources[Math.floor(Math.random() * intelSources.length)];
    const msg = randomMessages[Math.floor(Math.random() * randomMessages.length)];
    const isDanger = Math.random() > 0.7;
    logIntel(`${src} ${msg}`, isDanger ? 'danger' : 'info');
}

// Start Application
initSim();