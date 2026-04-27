# Architecture Document

## System Objective
Simulate Red Team vs Blue Team adversarial cycles over 10 deterministic rounds with explicit state transitions, structured logging, and quantitative scoring.

## Agent Topology
- Threat Intel Agent (context preparation)
- Red Team Agent (attack execution)
- SOC Detection Agent (detect + latency)
- Blue Mitigation Agent (defensive response)
- Referee Agent (independent scoring + baseline comparison)

Implementation separation:
- `src/agents/threatIntelAgent.js`
- `src/agents/redTeamAgent.js`
- `src/agents/socDetectionAgent.js`
- `src/agents/blueMitigationAgent.js`
- `src/agents/refereeAgent.js`

This satisfies the minimum 3-agent requirement excluding the evaluator/referee.

## State Machine
States:
- IDLE
- ROUND_INIT
- ATTACK_LAUNCHED
- DETECTION_ANALYSIS
- MITIGATION
- ROUND_COMPLETE
- RUN_COMPLETE
- STOPPED

Every transition is logged as a structured event with timestamp, source state, target state, reason, and round number.

## Message Protocol
Agent invocations are emitted as structured JSON events:
- type: agent.invocation
- payload: { runId, round, agentId, input, output, ts }

Inter-agent handoff is routed through a dedicated JSON message bus:
- module: `src/messageBus.js`
- event type: `message_bus.handoff`
- envelope: { runId, round, ts, from, to, kind, payload }

Additional event types:
- system.state_transition
- attack.executed
- detection.analysis
- mitigation.action
- referee.round_evaluation

## Determinism and Reproducibility
- User-provided seed initializes deterministic PRNG.
- Fixed scenario set (10 scenarios).
- Same seed yields reproducible run behavior and metrics.

## Metrics
Primary quantitative outputs:
- Detection latency average (ms)
- Breach score (cumulative)
- Mitigation success rate
- Detection rate
- Baseline breach score (naive comparator)

## UI Mapping to Requirements
- Agent panel: highlights active agent.
- State panel: current state + transition history.
- Interaction panel: timestamped agent/referee messages.
- Metrics dashboard: quantitative metrics.
- Run controls: Start / Stop / Reset / Replay / Seed.

## Local Execution
Single-page app with no paid APIs and local-only execution.
