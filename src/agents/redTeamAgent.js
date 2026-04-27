import { clamp } from "../utils.js";

export class RedTeamAgent {
  constructor() {
    this.id = "red-team";
    this.name = "Red Team Agent";
    this.team = "red";
  }

  act(message, rng) {
    const scenario = message.payload.scenario;
    const intel = message.payload.intel;
    const noise = rng() * 0.2 - 0.1;
    const stealthAdjusted = clamp(scenario.stealth + noise, 0.05, 0.97);
    const attackPower = clamp((scenario.sophistication * 0.62) + (stealthAdjusted * 0.38), 0, 1);

    return {
      attackType: scenario.attack,
      stealthAdjusted,
      attackPower,
      intelHint: intel.riskHint,
      estimatedImpact: Math.round(scenario.impact * (0.7 + attackPower * 0.6))
    };
  }
}
