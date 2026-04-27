import { AGENTS, SCENARIOS, STATES, TOTAL_ROUNDS } from "./constants.js";
import { MessageBus } from "./messageBus.js";
import { ThreatIntelAgent } from "./agents/threatIntelAgent.js";
import { RedTeamAgent } from "./agents/redTeamAgent.js";
import { SocDetectionAgent } from "./agents/socDetectionAgent.js";
import { BlueMitigationAgent } from "./agents/blueMitigationAgent.js";
import { RefereeAgent } from "./agents/refereeAgent.js";
import { createDeterministicClock, createRunId, createSeededRandom, toPct } from "./utils.js";

export class SecuritySimulator {
  constructor(seed, hooks = {}) {
    this.state = STATES.IDLE;
    this.seed = seed;
    this.rng = createSeededRandom(seed);
    this.clock = createDeterministicClock(seed);
    this.now = () => this.clock.now();
    this.runId = createRunId(seed);
    this.round = 0;
    this.isRunning = false;
    this.timer = null;

    this.metrics = {
      detectionLatencies: [],
      mitigationSuccessCount: 0,
      detections: 0,
      breachScore: 0,
      baselineBreachScore: 0
    };

    this.transitionHistory = [];
    this.interactionMessages = [];
    this.eventLogs = [];

    this.hooks = {
      onAgentActive: hooks.onAgentActive || (() => {}),
      onRender: hooks.onRender || (() => {})
    };

    this.messageBus = new MessageBus(this.runId, () => this.round, this.now);

    this.threatIntelAgent = new ThreatIntelAgent();
    this.redTeamAgent = new RedTeamAgent();
    this.socDetectionAgent = new SocDetectionAgent();
    this.blueMitigationAgent = new BlueMitigationAgent();
    this.refereeAgent = new RefereeAgent();
  }

  getAgentMeta() {
    return AGENTS;
  }

  start() {
    if (this.isRunning || this.round >= TOTAL_ROUNDS) {
      return;
    }
    this.isRunning = true;
    this.setState(STATES.ROUND_INIT, "Simulation started");
    this.tick();
  }

  stop() {
    this.isRunning = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.setState(STATES.STOPPED, "Stopped by operator");
    this.hooks.onRender(this);
  }

  async tick() {
    if (!this.isRunning) {
      return;
    }

    if (this.round >= TOTAL_ROUNDS) {
      this.finalizeRun();
      return;
    }

    this.round += 1;
    const scenario = SCENARIOS[this.round - 1];

    this.setState(STATES.ROUND_INIT, `Round ${this.round} initialized`);
    await this.pause(120);

    const intelRequest = this.messageBus.handoff("orchestrator", "threat-intel", { scenario }, "request");
    const intelEvent = this.invokeAgent(this.threatIntelAgent, intelRequest);
    await this.pause(120);

    this.setState(STATES.ATTACK_LAUNCHED, `${scenario.attack} launched`);
    const attackRequest = this.messageBus.handoff("threat-intel", "red-team", {
      scenario,
      intel: intelEvent
    });
    const attackEvent = this.invokeAgent(this.redTeamAgent, attackRequest, true);
    await this.pause(120);

    this.setState(STATES.DETECTION_ANALYSIS, "Detection cycle running");
    const detectionRequest = this.messageBus.handoff("red-team", "soc", {
      scenario,
      attack: attackEvent
    });
    const detectionEvent = this.invokeAgent(this.socDetectionAgent, detectionRequest, true);
    await this.pause(120);

    this.setState(STATES.MITIGATION, "Mitigation decision in progress");
    const mitigationRequest = this.messageBus.handoff("soc", "mitigator", {
      scenario,
      detection: detectionEvent
    });
    const mitigationEvent = this.invokeAgent(this.blueMitigationAgent, mitigationRequest, true);

    const refereeResult = this.refereeAgent.evaluate(this.round, attackEvent, detectionEvent, mitigationEvent, this.metrics);
    this.logEvent("referee.round_evaluation", refereeResult, "referee");
    this.interactionMessages.push(this.message("Referee", `Round ${this.round} breach delta: ${refereeResult.roundBreachDelta}`, "neutral"));

    this.setState(STATES.ROUND_COMPLETE, `Round ${this.round} complete`);
    this.hooks.onRender(this);

    this.timer = setTimeout(() => this.tick(), 240);
  }

  finalizeRun() {
    this.isRunning = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.setState(STATES.RUN_COMPLETE, "All rounds completed");
    this.hooks.onRender(this);
  }

  setState(nextState, reason) {
    const prev = this.state;
    this.state = nextState;
    const transition = {
      ts: this.now(),
      from: prev,
      to: nextState,
      reason,
      round: this.round
    };
    this.transitionHistory.push(transition);
    this.logEvent("system.state_transition", transition, "system");
  }

  invokeAgent(agent, envelope, useRng = false) {
    this.hooks.onAgentActive(agent.id);
    this.logEvent("message_bus.handoff", envelope, "message-bus");

    const output = useRng ? agent.act(envelope, this.rng) : agent.act(envelope);
    const invocation = {
      runId: this.runId,
      round: this.round,
      agentId: agent.id,
      input: envelope.payload,
      output,
      ts: this.now()
    };

    this.logEvent("agent.invocation", invocation, agent.id);

    if (agent.id === "soc") {
      this.metrics.detectionLatencies.push(output.detectionLatencyMs);
      if (output.detected) {
        this.metrics.detections += 1;
      }
    }

    if (agent.id === "mitigator" && output.mitigated) {
      this.metrics.mitigationSuccessCount += 1;
    }

    if (agent.id === "threat-intel") {
      this.interactionMessages.push(this.message(agent.name, `Risk hint ${toPct(output.riskHint)} for ${envelope.payload.scenario.attack}`, "neutral"));
    }

    if (agent.id === "red-team") {
      this.interactionMessages.push(this.message(agent.name, `Executed ${output.attackType} with attack power ${toPct(output.attackPower)}`, "red"));
      this.logEvent("attack.executed", output, "red-team");
    }

    if (agent.id === "soc") {
      this.interactionMessages.push(this.message(agent.name, `${output.detected ? "Detected" : "Missed"} in ${output.detectionLatencyMs}ms (confidence ${toPct(output.detectionConfidence)})`, "blue"));
      this.logEvent("detection.analysis", output, "soc");
    }

    if (agent.id === "mitigator") {
      this.interactionMessages.push(this.message(agent.name, `${output.mitigated ? "Mitigation successful" : "Mitigation failed"} (${toPct(output.responseEffectiveness)})`, "blue"));
      this.logEvent("mitigation.action", output, "mitigator");
    }

    this.hooks.onRender(this);
    return output;
  }

  logEvent(type, payload, source) {
    this.eventLogs.push({
      runId: this.runId,
      type,
      source,
      ts: this.now(),
      payload
    });
  }

  message(agentName, text, team) {
    return {
      ts: this.now(),
      agentName,
      text,
      team
    };
  }

  pause(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  summary() {
    const rounds = Math.max(this.round, 1);
    const avgLatency = this.metrics.detectionLatencies.length
      ? Math.round(this.metrics.detectionLatencies.reduce((a, b) => a + b, 0) / this.metrics.detectionLatencies.length)
      : 0;
    const mitigationRate = Math.round((this.metrics.mitigationSuccessCount / rounds) * 100);
    const detectionRate = Math.round((this.metrics.detections / rounds) * 100);

    return {
      avgLatency,
      mitigationRate,
      detectionRate
    };
  }
}
