import { isoNow } from "./utils.js";

export class MessageBus {
  constructor(runId, roundProvider, nowProvider = isoNow) {
    this.runId = runId;
    this.roundProvider = roundProvider;
    this.nowProvider = nowProvider;
  }

  handoff(from, to, payload, kind = "handoff") {
    const envelope = {
      runId: this.runId,
      round: this.roundProvider(),
      ts: this.nowProvider(),
      from,
      to,
      kind,
      payload
    };

    // Enforce strict JSON handoff payloads.
    return JSON.parse(JSON.stringify(envelope));
  }
}
