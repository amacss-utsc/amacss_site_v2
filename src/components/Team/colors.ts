/** Each department's colour on the team page, keyed by department name in
 * src/data/team.ts. Use six-digit hex values: the page appends alpha digits
 * to them. Departments without an entry take a colour from FALLBACK_COLORS.
 */
const DEPARTMENT_COLORS: Record<string, string> = {
  Executive: "#EABF43",
  "Senior Vice-President": "#00D2FF",
  Technology: "#0033A0",
  Marketing: "#E35DA8",
  Finance: "#3EBB8D",
  "Review Seminar": "#EF4444",
  "Special Events": "#5968E8",
  Academics: "#7752D8",
  Operations: "#209EAB",
  Outreach: "#F97316",
  "Campus Life": "#A2C657",
  // Not in the Figma design; chosen to stay distinct from the colours above.
  Engagement: "#E879F9",
  Volunteer: "#FACC15",
  "First Year": "#6EE7B7",
  Advisors: "#94A3B8",
}

const FALLBACK_COLORS = ["#0033A0", "#E35DA8", "#3EBB8D", "#F97316", "#7752D8"]

export function departmentColor(name: string): string {
  const color = DEPARTMENT_COLORS[name]
  if (color) return color

  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return FALLBACK_COLORS[Math.abs(hash) % FALLBACK_COLORS.length]
}
