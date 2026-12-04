import ExercisePlan from "../models/ExercisePlan.js";
import ExerciseOccurrence from "../models/ExerciseOccurrence.js";
import RecurrenceRule from "../models/RecurrenceRule.js";
import { isValidDateString } from "../utils/date.js";
import { occursOn, validRuleInput } from "../utils/recurrence.js";

const units = ["reps", "seconds", "minutes", "hours", "km", "meters", "steps"];

function targetFor(plan, date) {
  if (plan.customTargets?.has(date)) return plan.customTargets.get(date);
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  if (plan.customTargets?.has(String(day))) return plan.customTargets.get(String(day));
  if (plan.targetMethod === "fixed") return plan.fixedTarget;
  if (plan.targetMethod === "progression") {
    const days = Math.floor((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${plan.startDate}T00:00:00Z`)) / 86400000);
    const step = Math.floor(Math.max(0, days) / Math.max(1, plan.progressionConfig.interval || 1));
    const next = plan.progressionConfig.initial + step * plan.progressionConfig.increment;
    return plan.progressionConfig.maxTarget ? Math.min(next, plan.progressionConfig.maxTarget) : next;
  }
  return null;
}

async function ensureOccurrences(userId, date) {
  const plans = await ExercisePlan.find({ user: userId, active: true, startDate: { $lte: date }, $or: [{ endDate: null }, { endDate: { $gte: date } }] });
  for (const plan of plans) {
    const rule = plan.recurrenceRuleId ? await RecurrenceRule.findOne({ _id: plan.recurrenceRuleId, user: userId, active: true }) : null;
    if (plan.recurrenceRuleId && !occursOn(rule, date)) continue;
    const target = targetFor(plan, date);
    if (!Number.isFinite(target) || target <= 0) continue;
    await ExerciseOccurrence.updateOne(
      { user: userId, exercisePlanId: plan._id, date },
      { $setOnInsert: { user: userId, exercisePlanId: plan._id, date, plannedTarget: target, status: "pending" } },
      { upsert: true },
    );
  }
}

export async function listPlans(req, res) {
  const plans = await ExercisePlan.find({ user: req.user._id }).sort({ active: -1, createdAt: -1 });
  res.json({ plans });
}

export async function createPlan(req, res) {
  const { name, description = "", measurementType, targetMethod, fixedTarget, progressionConfig, customTargets = {}, sets = 1, restDuration = 0, startDate, endDate, recurrenceRule } = req.body;
  if (!name?.trim() || !units.includes(measurementType) || !["fixed", "progression", "custom"].includes(targetMethod) || !isValidDateString(startDate)) return res.status(400).json({ message: "Provide a name, valid unit, target method, and start date." });
  if (targetMethod === "fixed" && !(Number(fixedTarget) > 0)) return res.status(400).json({ message: "Fixed target must be greater than zero." });
  if (targetMethod === "progression" && !(Number(progressionConfig?.initial) > 0 && Number(progressionConfig?.increment) > 0)) return res.status(400).json({ message: "Progression requires a positive initial target and increment." });
  if (targetMethod === "custom" && !Object.values(customTargets).some((v) => Number(v) > 0)) return res.status(400).json({ message: "Add at least one positive custom target." });
  let ruleId = null;
  if (recurrenceRule) {
    const rule = { ...recurrenceRule, startDate };
    if (!validRuleInput(rule)) return res.status(400).json({ message: "Invalid recurrence settings." });
    ruleId = (await RecurrenceRule.create({ user: req.user._id, ...rule }))._id;
  }
  const plan = await ExercisePlan.create({ user: req.user._id, name: name.trim(), description, measurementType, targetMethod, fixedTarget: targetMethod === "fixed" ? Number(fixedTarget) : null, progressionConfig: targetMethod === "progression" ? { ...progressionConfig, initial: Number(progressionConfig.initial), increment: Number(progressionConfig.increment), interval: Math.max(1, Number(progressionConfig.interval) || 1) } : undefined, customTargets, sets: Math.max(1, Number(sets) || 1), restDuration: Math.max(0, Number(restDuration) || 0), startDate, endDate: endDate || null, recurrenceRuleId: ruleId });
  res.status(201).json({ plan });
}

export async function updatePlan(req, res) {
  const plan = await ExercisePlan.findOne({ _id: req.params.id, user: req.user._id });
  if (!plan) return res.status(404).json({ message: "Exercise plan not found." });
  const { name, description, fixedTarget, progressionConfig, customTargets, sets, restDuration, endDate, active, recurrenceRule } = req.body;
  if (name !== undefined) { if (!name.trim()) return res.status(400).json({ message: "Exercise name is required." }); plan.name = name.trim(); }
  if (description !== undefined) plan.description = String(description).slice(0, 500);
  if (fixedTarget !== undefined) { if (!(Number(fixedTarget) > 0)) return res.status(400).json({ message: "Target must be greater than zero." }); plan.fixedTarget = Number(fixedTarget); }
  if (progressionConfig !== undefined) {
    if (!(Number(progressionConfig.initial) > 0 && Number(progressionConfig.increment) > 0)) return res.status(400).json({ message: "Progression values must be greater than zero." });
    plan.progressionConfig = { ...progressionConfig, initial: Number(progressionConfig.initial), increment: Number(progressionConfig.increment), interval: Math.max(1, Number(progressionConfig.interval) || 1) };
  }
  if (customTargets !== undefined) plan.customTargets = customTargets;
  if (sets !== undefined) plan.sets = Math.max(1, Number(sets) || 1);
  if (restDuration !== undefined) plan.restDuration = Math.max(0, Number(restDuration) || 0);
  if (endDate !== undefined) { if (endDate && (!isValidDateString(endDate) || endDate < plan.startDate)) return res.status(400).json({ message: "Invalid plan end date." }); plan.endDate = endDate || null; }
  if (active !== undefined) plan.active = Boolean(active);
  if (recurrenceRule !== undefined) {
    const currentRule = plan.recurrenceRuleId ? await RecurrenceRule.findOne({ _id: plan.recurrenceRuleId, user: req.user._id }) : null;
    const input = { ...recurrenceRule, startDate: plan.startDate };
    if (!validRuleInput(input)) return res.status(400).json({ message: "Invalid recurrence settings." });
    if (currentRule) Object.assign(currentRule, input, { active: true });
    else plan.recurrenceRuleId = (await RecurrenceRule.create({ user: req.user._id, ...input, active: true }))._id;
    if (currentRule) await currentRule.save();
  }
  await plan.save();
  const today = new Date().toISOString().slice(0, 10);
  const future = await ExerciseOccurrence.find({ user: req.user._id, exercisePlanId: plan._id, date: { $gte: today }, status: "pending" });
  const rule = plan.recurrenceRuleId ? await RecurrenceRule.findOne({ _id: plan.recurrenceRuleId, user: req.user._id, active: true }) : null;
  for (const occurrence of future) {
    if (!plan.active || (plan.endDate && occurrence.date > plan.endDate) || (plan.recurrenceRuleId && !occursOn(rule, occurrence.date))) await occurrence.deleteOne();
    else { const target = targetFor(plan, occurrence.date); if (Number.isFinite(target) && target > 0) { occurrence.plannedTarget = target; await occurrence.save(); } }
  }
  res.json({ plan });
}

export async function listOccurrences(req, res) {
  const { date, start, end } = req.query;
  if (date) {
    if (!isValidDateString(date)) return res.status(400).json({ message: "Date must be YYYY-MM-DD." });
    await ensureOccurrences(req.user._id, date);
  } else {
    if (!isValidDateString(start) || !isValidDateString(end) || start > end) return res.status(400).json({ message: "Provide a valid date or date range." });
    const span = (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86400000;
    if (span > 62) return res.status(400).json({ message: "Date ranges are limited to 63 days." });
    for (let i = 0; i <= span; i++) await ensureOccurrences(req.user._id, new Date(Date.parse(`${start}T00:00:00Z`) + i * 86400000).toISOString().slice(0, 10));
  }
  const occurrences = await ExerciseOccurrence.find({ user: req.user._id, ...(date ? { date } : { date: { $gte: start, $lte: end } }) }).populate("exercisePlanId").sort({ date: 1, createdAt: 1 });
  res.json({ occurrences });
}

export async function updateOccurrence(req, res) {
  const { actualCompleted, completedSets, duration, status, notes } = req.body;
  const occurrence = await ExerciseOccurrence.findOne({ _id: req.params.id, user: req.user._id });
  if (!occurrence) return res.status(404).json({ message: "Exercise occurrence not found." });
  if (actualCompleted !== undefined && !(Number.isFinite(Number(actualCompleted)) && Number(actualCompleted) >= 0)) return res.status(400).json({ message: "Actual quantity must be zero or greater." });
  if (status !== undefined && !["pending", "completed", "skipped"].includes(status)) return res.status(400).json({ message: "Invalid status." });
  if (actualCompleted !== undefined) occurrence.actualCompleted = Number(actualCompleted);
  if (completedSets !== undefined) occurrence.completedSets = Array.isArray(completedSets) ? completedSets.map(Number).filter((v) => Number.isFinite(v) && v >= 0) : [];
  if (duration !== undefined) occurrence.duration = duration === null || duration === "" ? null : Math.max(0, Number(duration));
  if (status !== undefined) occurrence.status = status;
  if (notes !== undefined) occurrence.notes = String(notes).slice(0, 500);
  await occurrence.save();
  res.json({ occurrence });
}

export async function progress(req, res) {
  const from = req.query.from;
  const to = req.query.to;
  const filter = { user: req.user._id };
  if (from && isValidDateString(from)) filter.date = { ...(filter.date || {}), $gte: from };
  if (to && isValidDateString(to)) filter.date = { ...(filter.date || {}), $lte: to };
  const occurrences = await ExerciseOccurrence.find(filter).populate("exercisePlanId", "name measurementType").sort({ date: -1 });
  res.json({ occurrences });
}
