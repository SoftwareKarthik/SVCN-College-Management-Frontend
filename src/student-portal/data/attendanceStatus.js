export function getStatusInfo(pct) {
  if (pct >= 95) return { label: "Perfect", cls: "perfect", review: "Outstanding. Keep it up." };
  if (pct >= 85) return { label: "Good", cls: "good", review: "Comfortably above the minimum." };
  if (pct >= 80) return { label: "Average", cls: "average", review: "Safe, but try not to miss classes." };
  if (pct >= 75) return { label: "Near Detention", cls: "risk", review: "Close to the 75% limit. Attend regularly." };
  return { label: "Detention Risk", cls: "critical", review: "Below the 75% minimum. Meet your mentor." };
}
