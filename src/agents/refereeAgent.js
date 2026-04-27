export class RefereeAgent {
  constructor() {
    this.id = "referee";
    this.name = "Referee Agent";
    this.team = "neutral";
  }

  evaluate(round, attackEvent, detectionEvent, mitigationEvent, metrics) {
    const rawImpact = attackEvent.estimatedImpact;
    const detectionShield = detectionEvent.detected ? Math.round(detectionEvent.detectionConfidence * 26) : 0;
    const mitigationShield = mitigationEvent.mitigated ? Math.round(mitigationEvent.responseEffectiveness * 39) : 0;
    const roundBreachDelta = Math.max(0, rawImpact - detectionShield - mitigationShield);

    const baselineShield = 8;
    const baselineDelta = Math.max(0, rawImpact - baselineShield);

    metrics.breachScore += roundBreachDelta;
    metrics.baselineBreachScore += baselineDelta;

    return {
      round,
      rawImpact,
      detectionShield,
      mitigationShield,
      roundBreachDelta,
      cumulativeBreach: metrics.breachScore,
      cumulativeBaselineBreach: metrics.baselineBreachScore
    };
  }
}
