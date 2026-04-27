# Evaluation Report

## Test Setup
- Total scenarios: 10 (fixed)
- Execution mode: Local deterministic simulation
- Seed-controlled reproducibility: Enabled
- Comparator baseline: Naive single-agent-like defense shield
- Replay control: Re-runs prior seed via dedicated Replay button

## Scenarios Covered
1. Phishing Credential Harvest
2. DNS Tunneling C2
3. Ransomware Lateral Spread
4. Supply Chain Trojan Update
5. SQL Injection Data Dump
6. Insider Data Exfiltration
7. Token Replay API Abuse
8. Zero-day Privilege Escalation
9. Botnet DDoS Saturation
10. Cloud IAM Misconfiguration Abuse

## Quantitative Metrics
- Detection Latency (avg ms)
- Breach Score (cumulative)
- Mitigation Success Rate
- Detection Rate
- Baseline Breach Score (cumulative)

## Pass/Fail Criteria Mapping
- Multi-agent role separation: Pass
- Explicit state machine with transitions: Pass
- Structured agent protocol: Pass
- Quantitative metrics: Pass
- 10 scenarios and reproducibility via seed: Pass
- Replay recommendation: Pass

## Notes
To compare two runs, execute the same seed and verify metric parity. Change seed to produce alternate but deterministic trajectories.
