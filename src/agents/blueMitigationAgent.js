import { clamp } from "../utils.js";

export class BlueMitigationAgent {
  constructor() {
    this.id = "mitigator";
    this.name = "Blue Mitigation Agent";
    this.team = "blue";
  }

  act(message, rng) {
    const detection = message.payload.detection;
    const responseEffectiveness = clamp((detection.detectionConfidence * 0.65) + (rng() * 0.35), 0, 1);
    const mitigated = detection.detected && responseEffectiveness > 0.52;

    return {
      mitigated,
      responseEffectiveness,
      action: mitigated ? "contain_and_patch" : "escalate_incident"
    };
  }
}
