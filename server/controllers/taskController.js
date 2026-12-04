import DailyTask from "../models/DailyTask.js";
import TaskTemplate from "../models/TaskTemplate.js";
import Category from "../models/Category.js";
import { isValidDateString, localDateString } from "../utils/date.js";
import RecurrenceRule from "../models/RecurrenceRule.js";
import { occursOn, validRuleInput } from "../utils/recurrence.js";

async function ensureDailyTasks(userId, date) {
  const templates = await TaskTemplate.find({
    user: userId,
    active: true,
    recurring: true,
    startDate: { $lte: date },
    $or: [{ endDate: null }, { endDate: { $gte: date } }],
    paused: { $ne: true },
  });
  const dueTemplates = [];
  for (const template of templates) {
    const rule = template.recurrenceRuleId
      ? await RecurrenceRule.findOne({ _id: template.recurrenceRuleId, user: userId, active: true })
      : null;
    // Older templates without a rule retain their original daily behaviour.
    if (!template.recurrenceRuleId || occursOn(rule, date)) dueTemplates.push(template);
  }
  if (dueTemplates.length) {
    await DailyTask.bulkWrite(
      dueTemplates.map((template) => ({
        updateOne: {
          filter: { user: userId, date, template: template._id },
          update: {
            $setOnInsert: {
              user: userId,
              date,
              template: template._id,
              title: template.title,
              category: template.category,
              taskType: template.taskType || "general",
              description: template.description || "",
              priority: template.priority || "medium",
              scheduledTime: template.scheduledTime || null,
              endTime: template.endTime || null,
              location: template.location || "",
              participants: template.participants || [],
              notes: template.notes || "",
              recurrenceRuleId: template.recurrenceRuleId || null,
              recurring: true,
              completed: false,
            },
          },
          upsert: true,
        },
      })),
    );
  }
}

export async function getDayTasks(req, res) {
  try {
    const date = req.query.date || localDateString();
    if (!isValidDateString(date))
      return res.status(400).json({ message: "Date must be YYYY-MM-DD." });
    await ensureDailyTasks(req.user._id, date);
    const tasks = await DailyTask.find({ user: req.user._id, date })
      .populate("category", "name color")
      .sort({ createdAt: 1 });
    const completed = tasks.filter((t) => t.completed).length;
    res.json({
      date,
      tasks,
      summary: {
        total: tasks.length,
        completed,
        pending: tasks.length - completed,
        percentage: tasks.length
          ? Math.round((completed / tasks.length) * 100)
          : 0,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || "Unable to load tasks." });
  }
}

export async function getTaskRange(req, res) {
  const { start, end } = req.query;
  if (!isValidDateString(start) || !isValidDateString(end) || start > end) return res.status(400).json({ message: "Provide a valid date range." });
  const span = (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86400000;
  if (span > 62) return res.status(400).json({ message: "Date ranges are limited to 63 days." });
  for (let i = 0; i <= span; i++) {
    const d = new Date(Date.parse(`${start}T00:00:00Z`) + i * 86400000).toISOString().slice(0, 10);
    await ensureDailyTasks(req.user._id, d);
  }
  const tasks = await DailyTask.find({ user: req.user._id, date: { $gte: start, $lte: end } }).populate("category", "name color").sort({ date: 1, scheduledTime: 1, createdAt: 1 });
  res.json({ tasks });
}

export async function listTaskSeries(req, res) {
  const series = await TaskTemplate.find({ user: req.user._id }).populate("category", "name color").populate("recurrenceRuleId").sort({ updatedAt: -1 });
  res.json({ series });
}

export async function updateTaskSeries(req, res) {
  const series = await TaskTemplate.findOne({ _id: req.params.id, user: req.user._id });
  if (!series) return res.status(404).json({ message: "Routine not found." });
  const { action, recurrenceRule } = req.body;
  if (!["pause", "resume", "end", "update"].includes(action)) return res.status(400).json({ message: "Choose pause, resume, end, or update." });
  if (action === "pause") series.paused = true;
  if (action === "resume") { if (!series.active) return res.status(400).json({ message: "An ended routine cannot be resumed." }); series.paused = false; }
  if (action === "end") { series.active = false; series.paused = false; series.endDate = localDateString(); }
  if (action === "update" && recurrenceRule) {
    const rule = await RecurrenceRule.findOne({ _id: series.recurrenceRuleId, user: req.user._id });
    const input = { ...recurrenceRule, startDate: series.startDate };
    if (!rule || !validRuleInput(input)) return res.status(400).json({ message: "Invalid recurrence settings." });
    Object.assign(rule, input); await rule.save();
    series.endDate = input.endDate || null;
  }
  await series.save();
  if (["pause", "end", "update"].includes(action)) {
    await DailyTask.deleteMany({ user: req.user._id, template: series._id, date: { $gte: localDateString() }, status: "pending", completed: false });
  }
  if (action === "end" && series.recurrenceRuleId) await RecurrenceRule.updateOne({ _id: series.recurrenceRuleId, user: req.user._id }, { active: false });
  const populated = await series.populate("category", "name color");
  res.json({ series: populated });
}

export async function createTask(req, res) {
  try {
    const {
      title,
      category,
      recurring = true,
      date = localDateString(),
      scheduledTime,
      taskType = "general",
      exerciseMetrics,
      notes,
      description = "",
      priority = req.user.defaultPriority || "medium",
      endTime,
      taskDates,
      recurrenceRule,
      location = "",
      participants = [],
    } = req.body;
    if (!title?.trim())
      return res.status(400).json({ message: "Task title is required." });
    if (!isValidDateString(date))
      return res.status(400).json({ message: "Invalid task date." });
    const dates = [...new Set((Array.isArray(taskDates) ? taskDates : [date]).filter(isValidDateString))];
    if (!dates.length || dates.length !== (Array.isArray(taskDates) ? new Set(taskDates).size : 1))
      return res.status(400).json({ message: "Provide valid task dates." });
    if (!["low", "medium", "high"].includes(priority))
      return res.status(400).json({ message: "Invalid task priority." });
    const categoryDoc = await Category.findOne({
      _id: category,
      user: req.user._id,
    });
    if (!categoryDoc)
      return res.status(400).json({ message: "Choose a valid category." });

    const taskData = {
      user: req.user._id,
      title: title.trim(),
      category: categoryDoc._id,
      date,
      completed: false,
      scheduledTime: scheduledTime || null,
      taskType,
      notes: notes?.trim() || "",
      description: typeof description === "string" ? description.trim() : "",
      priority,
      endTime: endTime || null,
      location: typeof location === "string" ? location.trim() : "",
      participants: Array.isArray(participants) ? participants.filter((p) => typeof p === "string").map((p) => p.trim()).filter(Boolean) : [],
      isMeeting: taskType === "meeting",
    };

    if (taskType === "exercise" && exerciseMetrics) {
      taskData.exerciseMetrics = {
        duration: exerciseMetrics.duration || null,
        repetitions: exerciseMetrics.repetitions || null,
        completedDuration: 0,
        completedRepetitions: 0,
      };
    }

    if (recurring) {
      const ruleInput = recurrenceRule || { type: "daily", startDate: date };
      ruleInput.startDate = ruleInput.startDate || date;
      if (!validRuleInput(ruleInput)) return res.status(400).json({ message: "Invalid recurrence settings." });
      const rule = await RecurrenceRule.create({ user: req.user._id, ...ruleInput, active: true });
      const template = await TaskTemplate.create({
        user: req.user._id,
        title: title.trim(),
        category: categoryDoc._id,
        recurring: true,
        active: true,
        startDate: date,
        endDate: ruleInput.endDate || null,
        recurrenceRuleId: rule._id,
        description: taskData.description,
        priority,
        taskType,
        scheduledTime: taskData.scheduledTime,
        endTime: taskData.endTime,
        location: taskData.location,
        participants: taskData.participants,
        notes: taskData.notes,
      });
      taskData.template = template._id;
      await ensureDailyTasks(req.user._id, date);
      const dailyTask = await DailyTask.findOne({ user: req.user._id, template: template._id, date }).populate("category", "name color");
      const populated = dailyTask;
      return res.status(201).json({ task: populated, recurring: true });
    }

    const created = await DailyTask.insertMany(dates.map((scheduledDate) => ({ ...taskData, date: scheduledDate })));
    const task = created[0];
    await task.populate("category", "name color");
    res.status(201).json({ task, tasks: created, recurring: false });
  } catch (error) {
    res
      .status(500)
      .json({ message: error.message || "Unable to create task." });
  }
}

export async function updateTask(req, res) {
  try {
    const task = await DailyTask.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found.",
      });
    }
    
    const {
      title,
      category,
      completed,
      status,
      scheduledTime,
      endTime,
      taskType,
      priority,
      description,
      location,
      participants,
      exerciseMetrics,
      notes,
      date,
      recurring,
      editScope = "future",
    } = req.body;
    if (!["occurrence", "future", "series"].includes(editScope)) return res.status(400).json({ message: "Invalid recurring edit scope." });
    const originalTemplate = task.template;
    
    const templateUpdates = {};

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          message: "Task title cannot be empty.",
        });
      }

      task.title = title.trim();
      templateUpdates.title = title.trim();
    }

    if (category !== undefined) {
      const categoryDoc = await Category.findOne({
        _id: category,
        user: req.user._id,
      });

      if (!categoryDoc) {
        return res.status(400).json({
          message: "Invalid category.",
        });
      }

      task.category = categoryDoc._id;
      templateUpdates.category = categoryDoc._id;
    }

    if (completed !== undefined) {
      if (typeof completed !== "boolean") {
        return res.status(400).json({
          message: "Completed must be true or false.",
        });
      }

      task.completed = completed;
      task.status = completed ? "completed" : "pending";
      task.completedAt = completed ? new Date() : null;
    }
    if (status !== undefined) {
      if (!["pending", "completed", "skipped"].includes(status)) return res.status(400).json({ message: "Invalid task status." });
      task.status = status;
      task.completed = status === "completed";
      task.completedAt = status === "completed" ? (task.completedAt || new Date()) : null;
    }

    if (scheduledTime !== undefined) {
      task.scheduledTime = scheduledTime || null;
      templateUpdates.scheduledTime = scheduledTime || null;
    }

    if (endTime !== undefined) { task.endTime = endTime || null; templateUpdates.endTime = endTime || null; }

    if (taskType !== undefined) {
      task.taskType = taskType;
      templateUpdates.taskType = taskType;
    }
    if (priority !== undefined) { if (!["low", "medium", "high"].includes(priority)) return res.status(400).json({ message: "Invalid task priority." }); task.priority = priority; templateUpdates.priority = priority; }
    if (description !== undefined) { task.description = String(description).slice(0, 1000); templateUpdates.description = task.description; }
    if (location !== undefined) { task.location = String(location).slice(0, 500); templateUpdates.location = task.location; }
    if (participants !== undefined) { task.participants = Array.isArray(participants) ? participants.filter((p) => typeof p === "string").map((p) => p.trim()).filter(Boolean) : []; templateUpdates.participants = task.participants; }
    if (notes !== undefined) templateUpdates.notes = notes?.trim() || "";

    if (exerciseMetrics !== undefined) {
      task.exerciseMetrics = {
        duration: exerciseMetrics.duration || null,
        repetitions: exerciseMetrics.repetitions || null,
        completedDuration: task.exerciseMetrics?.completedDuration || 0,
        completedRepetitions: task.exerciseMetrics?.completedRepetitions || 0,
      };
    }

    if (notes !== undefined) {
      task.notes = notes?.trim() || "";
    }

    if (date !== undefined) {
      if (!isValidDateString(date)) {
        return res.status(400).json({
          message: "Invalid task date.",
        });
      }
      task.date = date;
    }

    if (recurring !== undefined) {
      if (recurring && !task.template) {
        // Convert to recurring task
        const template = await TaskTemplate.create({
          user: req.user._id,
          title: task.title,
          category: task.category,
          recurring: true,
          active: true,
          startDate: task.date,
        });
        task.template = template._id;
      } else if (!recurring && task.template) {
        // Convert to one-time task
        const oldSeries = await TaskTemplate.findOne({ _id: task.template, user: req.user._id }).select("recurrenceRuleId");
        await TaskTemplate.updateOne(
          { _id: task.template, user: req.user._id },
          { active: false }
        );
        if (oldSeries?.recurrenceRuleId) await RecurrenceRule.updateOne({ _id: oldSeries.recurrenceRuleId, user: req.user._id }, { active: false });
        await DailyTask.deleteMany({ user: req.user._id, template: task.template, date: { $gt: task.date }, status: "pending", completed: false });
        task.template = null;
      }
    }

    if (originalTemplate && recurring !== false && editScope === "occurrence") {
      task.template = null;
      task.recurrenceRuleId = null;
      task.recurring = false;
    }

    await task.save();

    // Update recurring template and future pending occurrences.
    if (originalTemplate && task.template && recurring !== false && editScope !== "occurrence" && Object.keys(templateUpdates).length > 0) {
      await TaskTemplate.updateOne(
        {
          _id: originalTemplate,
          user: req.user._id,
          active: true,
        },
        { $set: templateUpdates },
      );

      await DailyTask.updateMany(
        {
          user: req.user._id,
          template: originalTemplate,
          date: { $gt: task.date },
          completed: false,
        },
        { $set: templateUpdates },
      );
    }

    await task.populate("category", "name color");

    res.json({
      message: "Task updated successfully.",
      task,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Unable to update task.",
    });
  }
}

export async function deleteTask(req, res) {
  try {
    const task = await DailyTask.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!task) return res.status(404).json({ message: "Task not found." });
    if (task.template) {
      await TaskTemplate.updateOne(
        { _id: task.template, user: req.user._id },
        { active: false },
      );
      await DailyTask.deleteMany({
        user: req.user._id,
        template: task.template,
        date: { $gte: localDateString() },
        completed: false,
      });
    } else {
      await task.deleteOne();
    }
    res.json({ message: "Task deleted. Past task history is preserved." });
  } catch (error) {
    res
      .status(500)
      .json({ message: error.message || "Unable to delete task." });
  }
}

export async function getHistory(req, res) {
  try {
    const filter = { user: req.user._id };
    if (req.query.from && isValidDateString(req.query.from)) filter.date = { ...(filter.date || {}), $gte: req.query.from };
    if (req.query.to && isValidDateString(req.query.to)) filter.date = { ...(filter.date || {}), $lte: req.query.to };
    const tasks = await DailyTask.find(filter)
      .populate("category", "name color")
      .sort({ date: -1, createdAt: 1 })
      .limit(1000);
    const grouped = {};
    for (const task of tasks) {
      grouped[task.date] ||= {
        date: task.date,
        total: 0,
        completed: 0,
        tasks: [],
      };
      grouped[task.date].total += 1;
      if (task.completed) grouped[task.date].completed += 1;
      grouped[task.date].tasks.push(task);
    }
    res.json({ history: Object.values(grouped) });
  } catch (error) {
    res
      .status(500)
      .json({ message: error.message || "Unable to load history." });
  }
}

export async function getWeeklyStats(req, res) {
  try {
    const today = new Date();
    const weeklyData = [];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateString = localDateString(date);
      
      const tasks = await DailyTask.find({ 
        user: req.user._id, 
        date: dateString 
      });
      
      const completed = tasks.filter(t => t.completed).length;
      
      weeklyData.push({
        day: dayNames[date.getDay()],
        date: dateString,
        completed,
        total: tasks.length,
      });
    }
    
    res.json({ weeklyData });
  } catch (error) {
    res.status(500).json({ message: error.message || "Unable to load weekly stats." });
  }
}
