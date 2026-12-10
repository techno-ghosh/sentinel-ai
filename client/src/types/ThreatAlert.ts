import type { AccountCompromiseAlert } from "./AccountCompromiseAlert";
import type { BruteForceAlert } from "./BruteForceAlert";

export type ThreatAlert = BruteForceAlert | AccountCompromiseAlert;