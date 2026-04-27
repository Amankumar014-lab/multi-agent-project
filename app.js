import { TOTAL_ROUNDS } from "./src/constants.js";
import { SecuritySimulator } from "./src/simulator.js";

const dom = {
  seedInput: document.getElementById("seedInput"),
  startBtn: document.getElementById("startBtn"),
  stopBtn: document.getElementById("stopBtn"),
  resetBtn: document.getElementById("resetBtn"),
  replayBtn: document.getElementById("replayBtn"),
  runId: document.getElementById("runId"),
  roundProgress: document.getElementById("roundProgress"),
  currentState: document.getElementById("currentState"),
  stateHistory: document.getElementById("stateHistory"),
  agentList: document.getElementById("agentList"),
  interactionLog: document.getElementById("interactionLog"),
  eventLog: document.getElementById("eventLog"),
  metricLatency: document.getElementById("metricLatency"),
  metricBreach: document.getElementById("metricBreach"),
  metricMitigation: document.getElementById("metricMitigation"),
  metricDetection: document.getElementById("metricDetection"),
  metricBaseline: document.getElementById("metricBaseline")
};

let simulator = null;
let activeAgentId = "";
let lastRunSeed = String(dom.seedInput.value || "42").trim() || "42";

function toSafeSeed(rawSeed) {
  const value = String(rawSeed || "").trim();
  return value.length ? value : "42";
}

function stopCurrentRunIfNeeded() {
  if (simulator && simulator.isRunning) {
    simulator.stop();
  }
}

function createSimulator(seed) {
  simulator = new SecuritySimulator(seed, {
    onAgentActive: (agentId) => {
      activeAgentId = agentId;
      render();
    },
    onRender: () => {
      render();
    }
  });
  activeAgentId = "";
  render();
}

function renderAgents() {
  const items = simulator.getAgentMeta();
  dom.agentList.innerHTML = items
    .map((agent) => {
      const activeClass = agent.id === activeAgentId ? " active" : "";
      return `<div class="agent-pill${activeClass}">${agent.name}</div>`;
    })
    .join("");
}

function renderTransitions() {
  const lines = simulator.transitionHistory.slice(-20).map((entry) => {
    const li = document.createElement("li");
    li.textContent = `${entry.ts} | R${entry.round} ${entry.from} -> ${entry.to} | ${entry.reason}`;
    return li;
  });

  dom.stateHistory.replaceChildren(...lines);
}

function renderInteractions() {
  const rows = simulator.interactionMessages.slice(-60).map((line) => {
    const cls = line.team || "neutral";
    return `<div class="log-line ${cls}">[${line.ts}] <strong>${line.agentName}:</strong> ${line.text}</div>`;
  });

  dom.interactionLog.innerHTML = rows.join("");
}

function renderEvents() {
  const latest = simulator.eventLogs.slice(-60);
  dom.eventLog.textContent = JSON.stringify(latest, null, 2);
}

function renderMetrics() {
  const summary = simulator.summary();
  dom.metricLatency.textContent = String(summary.avgLatency);
  dom.metricBreach.textContent = String(simulator.metrics.breachScore);
  dom.metricMitigation.textContent = `${summary.mitigationRate}%`;
  dom.metricDetection.textContent = `${summary.detectionRate}%`;
  dom.metricBaseline.textContent = String(simulator.metrics.baselineBreachScore);
}

function renderHeader() {
  dom.runId.textContent = simulator.runId;
  dom.roundProgress.textContent = `${simulator.round}/${TOTAL_ROUNDS}`;
  dom.currentState.textContent = simulator.state;
}

function render() {
  if (!simulator) {
    return;
  }

  renderHeader();
  renderAgents();
  renderTransitions();
  renderInteractions();
  renderEvents();
  renderMetrics();
}

function startRun(seedOverride) {
  const seed = toSafeSeed(seedOverride ?? dom.seedInput.value);
  dom.seedInput.value = seed;
  stopCurrentRunIfNeeded();
  createSimulator(seed);
  lastRunSeed = seed;
  simulator.start();
}

dom.startBtn.addEventListener("click", () => {
  startRun();
});

dom.stopBtn.addEventListener("click", () => {
  if (simulator) {
    simulator.stop();
    render();
  }
});

dom.resetBtn.addEventListener("click", () => {
  const seed = toSafeSeed(dom.seedInput.value);
  stopCurrentRunIfNeeded();
  createSimulator(seed);
});

dom.replayBtn.addEventListener("click", () => {
  startRun(lastRunSeed);
});

createSimulator(lastRunSeed);
