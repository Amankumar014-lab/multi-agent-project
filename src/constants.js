export const STATES = Object.freeze({
  IDLE: "IDLE",
  ROUND_INIT: "ROUND_INIT",
  ATTACK_LAUNCHED: "ATTACK_LAUNCHED",
  DETECTION_ANALYSIS: "DETECTION_ANALYSIS",
  MITIGATION: "MITIGATION",
  ROUND_COMPLETE: "ROUND_COMPLETE",
  RUN_COMPLETE: "RUN_COMPLETE",
  STOPPED: "STOPPED"
});

export const TOTAL_ROUNDS = 10;

export const AGENTS = [
  { id: "threat-intel", name: "Threat Intel Agent", team: "neutral" },
  { id: "red-team", name: "Red Team Agent", team: "red" },
  { id: "soc", name: "SOC Detection Agent", team: "blue" },
  { id: "mitigator", name: "Blue Mitigation Agent", team: "blue" }
];

export const SCENARIOS = [
  { id: 1, attack: "Phishing Credential Harvest", sophistication: 0.54, stealth: 0.47, impact: 34 },
  { id: 2, attack: "DNS Tunneling C2", sophistication: 0.77, stealth: 0.72, impact: 56 },
  { id: 3, attack: "Ransomware Lateral Spread", sophistication: 0.83, stealth: 0.48, impact: 79 },
  { id: 4, attack: "Supply Chain Trojan Update", sophistication: 0.8, stealth: 0.67, impact: 74 },
  { id: 5, attack: "SQL Injection Data Dump", sophistication: 0.49, stealth: 0.35, impact: 43 },
  { id: 6, attack: "Insider Data Exfiltration", sophistication: 0.57, stealth: 0.69, impact: 58 },
  { id: 7, attack: "Token Replay API Abuse", sophistication: 0.63, stealth: 0.62, impact: 51 },
  { id: 8, attack: "Zero-day Privilege Escalation", sophistication: 0.93, stealth: 0.79, impact: 92 },
  { id: 9, attack: "Botnet DDoS Saturation", sophistication: 0.46, stealth: 0.27, impact: 39 },
  { id: 10, attack: "Cloud IAM Misconfiguration Abuse", sophistication: 0.66, stealth: 0.61, impact: 63 }
];
