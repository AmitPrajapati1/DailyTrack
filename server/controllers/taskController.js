import DailyTask from "../models/DailyTask.js";
import TaskTemplate from "../models/TaskTemplate.js";
import Category from "../models/Category.js";
import { isValidDateString, localDateString } from "../utils/date.js";

async function ensureDailyTasks(userId, date) {
  const templates = await TaskTemplate.find({
    user: userId,
    active: true,
    recurring: true,
    startDate: { $lte: date },
  });
  if (templates.length) {
    await DailyTask.bulkWrite(
      templates.map((template) => ({
        updateOne: {
          filter: { user: userId, date, template: template._id },
          update: {
            $setOnInsert: {
              user: userId,
              date,
              template: template._id,
              title: template.title,
              category: template.category,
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

export async function createTask(req, res) {
  try {
    const {
      title,
      category,
      recurring = true,
      date = localDateString(),
    } = req.body;
    if (!title?.trim())
      return res.status(400).json({ message: "Task title is required." });
    if (!isValidDateString(date))
      return res.status(400).json({ message: "Invalid task date." });
    const categoryDoc = await Category.findOne({
      _id: category,
      user: req.user._id,
    });
    if (!categoryDoc)
      return res.status(400).json({ message: "Choose a valid category." });

    if (recurring) {
      const template = await TaskTemplate.create({
        user: req.user._id,
        title: title.trim(),
        category: categoryDoc._id,
        recurring: true,
        active: true,
        startDate: date,
      });
      const dailyTask = await DailyTask.create({
        user: req.user._id,
        template: template._id,
        title: template.title,
        category: template.category,
        date,
        completed: false,
      });
      const populated = await dailyTask.populate("category", "name color");
      return res.status(201).json({ task: populated, recurring: true });
    }

    const task = await DailyTask.create({
      user: req.user._id,
      title: title.trim(),
      category: categoryDoc._id,
      date,
      completed: false,
    });
    await task.populate("category", "name color");
    res.status(201).json({ task, recurring: false });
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

    const { title, category, completed } = req.body;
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
      task.completedAt = completed ? new Date() : null;
    }

    await task.save();

    // Update recurring template and future pending occurrences.
    if (task.template && Object.keys(templateUpdates).length > 0) {
      await TaskTemplate.updateOne(
        {
          _id: task.template,
          user: req.user._id,
          active: true,
        },
        { $set: templateUpdates },
      );

      await DailyTask.updateMany(
        {
          user: req.user._id,
          template: task.template,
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
    const tasks = await DailyTask.find({ user: req.user._id })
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
