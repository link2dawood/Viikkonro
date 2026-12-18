// Search Console traffic floors. Higher traffic is not a failure.
export function evaluateTrafficDay(row, { impressionsMin, clicksMin }) {
  const date = row.keys[0];
  const failures = [];
  if (!Number.isFinite(row.impressions) || !Number.isFinite(row.clicks)) {
    throw new Error(`Search Console returned invalid traffic metrics for ${date}.`);
  }
  if (row.impressions < impressionsMin) {
    failures.push(`${date}: ${Math.round(row.impressions)} impressions (minimum ${impressionsMin})`);
  }
  if (row.clicks < clicksMin) {
    failures.push(`${date}: ${Math.round(row.clicks)} clicks (minimum ${clicksMin})`);
  }
  return failures;
}
