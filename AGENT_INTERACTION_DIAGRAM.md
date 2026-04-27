# Agent Interaction Diagram

```mermaid
flowchart LR
    C[Run Controls\nStart/Stop/Reset/Seed] --> S[State Machine]

    S --> TI[Threat Intel Agent]
    TI --> RT[Red Team Agent]
    RT --> SOC[SOC Detection Agent]
    SOC --> BM[Blue Mitigation Agent]

    RT --> REF[Referee Agent]
    SOC --> REF
    BM --> REF

    REF --> M[Metrics Dashboard]
    REF --> L[Structured Event Logs]
    S --> P[State Panel]
    TI --> I[Interaction Panel]
    RT --> I
    SOC --> I
    BM --> I
    REF --> I
```

Round order per cycle:
1. ROUND_INIT
2. ATTACK_LAUNCHED
3. DETECTION_ANALYSIS
4. MITIGATION
5. ROUND_COMPLETE

After round 10:
1. RUN_COMPLETE
