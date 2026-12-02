import { AccountCompromiseAlert } from "./AccountCompromiseAlert";
import { BruteForceAlert } from "./BruteForceAlert";

export type ThreatAlert = BruteForceAlert | AccountCompromiseAlert;