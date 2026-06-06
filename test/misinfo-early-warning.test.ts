import { describe, expect, it } from "vitest";
import { detectMisinfoSurges, type ClaimObservation } from "../src/index";

describe("misinfo-early-warning", () => {
  it("flags sudden multi-platform low-credibility surges", () => {
    const observations: ClaimObservation[] = [
      12, 15, 13, 14, 220
    ].map((shares, index) => ({
      claimId: "cure-hoax",
      timestampHour: index,
      shares,
      reports: index === 4 ? 25 : 0,
      sourceCredibility: index === 4 ? 0.15 : 0.4,
      crossPlatformMentions: index === 4 ? 6 : 1,
      factCheckMatches: index === 4 ? 2 : 0
    }));

    const alerts = detectMisinfoSurges(observations);
    expect(alerts[0]?.claimId).toBe("cure-hoax");
    expect(alerts[0]?.explanation).toContain("claim is spreading across platforms");
  });
});
