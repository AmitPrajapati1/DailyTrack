import { isValidDateString } from "./date.js";

const dayOffset = (from, to) => {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  return Math.floor((b - a) / 86400000);
};

export function occursOn(rule, date) {
  if (!rule || !isValidDateString(date) || date < rule.startDate) return false;
  if (rule.endDate && date > rule.endDate) return false;
  if (rule.customDates?.length) return rule.customDates.includes(date);
  const dow = new Date(`${date}T00:00:00Z`).getUTCDay();
  const elapsed = dayOffset(rule.startDate, date);
  const interval = Math.max(1, Number(rule.interval) || 1);
  switch (rule.type) {
    case "daily": return true;
    case "alternate": return elapsed % 2 === 0;
    case "weekdays": return dow >= 1 && dow <= 5;
    case "weekends": return dow === 0 || dow === 6;
    case "weekly": return Math.floor(elapsed / 7) % interval === 0 && (!rule.selectedDays?.length || rule.selectedDays.includes(dow));
    case "monthly": return new Date(`${rule.startDate}T00:00:00Z`).getUTCDate() === new Date(`${date}T00:00:00Z`).getUTCDate();
    case "custom": return !!rule.selectedDays?.includes(dow);
    default: return false;
  }
}

export function validRuleInput(rule) {
  if (!rule || !["daily", "alternate", "weekly", "weekdays", "weekends", "custom", "monthly"].includes(rule.type)) return false;
  if (!isValidDateString(rule.startDate)) return false;
  if (rule.endDate && (!isValidDateString(rule.endDate) || rule.endDate < rule.startDate)) return false;
  if (rule.selectedDays && (!Array.isArray(rule.selectedDays) || rule.selectedDays.some((d) => !Number.isInteger(d) || d < 0 || d > 6))) return false;
  if (rule.type === "custom" && !rule.selectedDays?.length && !rule.customDates?.length) return false;
  if (rule.customDates && (!Array.isArray(rule.customDates) || rule.customDates.some((d) => !isValidDateString(d)))) return false;
  return true;
}
