import { ewma, groupBy, normalize, robustZScore } from "./core/index";

export interface ClaimObservation {
  claimId: string;
  timestampHour: number;
  shares: number;
  reports: number;
  sourceCredibility: number;
  crossPlatformMentions: number;
  factCheckMatches: number;
}

export interface MisinfoAlert {
  claimId: string;
  timestampHour: number;
  riskScore: number;
  velocityScore: number;
  explanation: string[];
}

export function detectMisinfoSurges(observations: readonly ClaimObservation[]): MisinfoAlert[] {
  const grouped = groupBy(observations, (item) => item.claimId);
  const alerts: MisinfoAlert[] = [];
  for (const [claimId, claimObservations] of Object.entries(grouped)) {
    const ordered = [...claimObservations].sort((a, b) => a.timestampHour - b.timestampHour);
    const smoothedShares = ewma(ordered.map((item) => item.shares), 0.45);
    ordered.forEach((item, index) => {
      if (index < 4) return;
      const baseline = ordered.slice(0, index).map((previous) => previous.shares);
      const velocityScore = Math.max(0, robustZScore(item.shares, baseline)) / 6;
      const acceleration = Math.max(0, (smoothedShares[index] ?? 0) - (smoothedShares[index - 1] ?? 0)) / Math.max(20, smoothedShares[index - 1] ?? 1);
      const reportRate = item.reports / Math.max(item.shares, 1);
      const lowCredibility = 1 - item.sourceCredibility;
      const platformSpread = normalize(item.crossPlatformMentions, 1, 8);
      const factCheckSignal = normalize(item.factCheckMatches, 0, 3);
      const riskScore = round(Math.min(1, velocityScore * 0.3 + acceleration * 0.22 + reportRate * 4 + lowCredibility * 0.18 + platformSpread * 0.14 + factCheckSignal * 0.2));

      if (riskScore >= 0.45) {
        const explanation: string[] = [];
        if (velocityScore > 0.4) explanation.push("sharing velocity exceeded historical baseline");
        if (lowCredibility > 0.5) explanation.push("originating sources have low credibility");
        if (platformSpread > 0.4) explanation.push("claim is spreading across platforms");
        if (factCheckSignal > 0) explanation.push("similar claims already match fact-check databases");
        alerts.push({
          claimId,
          timestampHour: item.timestampHour,
          riskScore,
          velocityScore: round(velocityScore),
          explanation
        });
      }
    });
  }

  return alerts.sort((a, b) => b.riskScore - a.riskScore);
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}
