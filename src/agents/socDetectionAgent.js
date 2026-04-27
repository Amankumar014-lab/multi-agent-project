import { clamp } from "../utils.js";

export class SocDetectionAgent {
  constructor() {
    this.id = "soc";
    this.name = "SOC Detection Agent";
    this.team = "blue";
  }

  act(message, rng) {
    const attack = message.payload.attack;
    const baseDetectability = 1 - attack.stealthAdjusted;
    const capability = 0.44 + rng() * 0.45;
    const detectionConfidence = clamp((baseDetectability * 0.56) + (capability * 0.44), 0, 1);
    const detected = detectionConfidence >= 0.45;
    const latency = Math.round(140 + (attack.stealthAdjusted * 320) + (rng() * 85));

    return {
      detected,
      detectionConfidence,
      detectionLatencyMs: latency
    };
  }
}
