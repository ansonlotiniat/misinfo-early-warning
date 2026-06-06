# Misinfo Early Warning

Misinfo Early Warning detects sudden surges in harmful claims using velocity, acceleration, reporting, source credibility, cross-platform spread, and fact-check matches.

## Why It Matters

Public-health rumors, election misinformation, and crisis hoaxes can spread faster than response teams. Early warning can help fact-checkers prioritize limited attention.

## Technical Highlights

- Robust baseline comparison for sharing velocity.
- EWMA acceleration tracking.
- Risk model combining spread, credibility, reports, and fact-check similarity.
- Explanations for why a claim was flagged.

## Run

```bash
npm test -- projects/misinfo-early-warning
```

## Next Steps

- Add multilingual claim clustering.
- Integrate embedding-based fact-check matching.
- Evaluate false positives with real social data.

## Install

```bash
npm install
npm test
npm run typecheck
```

## Repository Notes

This repository is intentionally standalone. The small `src/core` folder contains shared math, graph, geo, and optimization helpers needed by this project so it can be cloned and reviewed independently.
