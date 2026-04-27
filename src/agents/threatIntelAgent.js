import { clamp } from "../utils.js";

export class ThreatIntelAgent {
  constructor() {
    this.id = "threat-intel";
    this.name = "Threat Intel Agent";
    this.team = "neutral";
  }

  act(message) {
    const scenario = message.payload.scenario;
    const riskHint = clamp((scenario.sophistication + scenario.stealth) / 2, 0, 1);
    return {
      riskHint,
      likelyVector: scenario.attack.split(" ")[0].toLowerCase(),
      recommendation: riskHint > 0.7 ? "raise_alert_level" : "normal_monitoring"
    };
  }
}
