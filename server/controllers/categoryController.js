import Category from "../models/Category.js";
import TaskTemplate from "../models/TaskTemplate.js";
import DailyTask from "../models/DailyTask.js";

export async function listCategories(req, res) {
  try {
    const categories = await Category.find({
      user: req.user._id,
    }).sort({ name: 1 });

    res.json({ categories });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function createCategory(req, res) {
  try {
    const name = req.body.name?.trim();
    const color = req.body.color || "#64748b";

    if (!name) {
      return res.status(400).json({
        message: "Category name is required.",
      });
    }

    const existing = await Category.findOne({
      user: req.user._id,
      name: { $regex: `^${name}$`, $options: "i" },
    });

    if (existing) {
      return res.status(409).json({
        message: "Category already exists.",
      });
    }

    const category = await Category.create({
      user: req.user._id,
      name,
      color,
    });

    res.status(201).json({ category });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

// UPDATE CATEGORY
export async function updateCategory(req, res) {
  try {
    const { name, color } = req.body;

    const category = await Category.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found.",
      });
    }

    if (name !== undefined) {
      const trimmedName = name.trim();

      if (!trimmedName) {
        return res.status(400).json({
          message: "Category name cannot be empty.",
        });
      }

      const duplicate = await Category.findOne({
        user: req.user._id,
        _id: { $ne: category._id },
        name: { $regex: `^${trimmedName}$`, $options: "i" },
      });

      if (duplicate) {
        return res.status(409).json({
          message: "Another category already has this name.",
        });
      }

      category.name = trimmedName;
    }

    if (color !== undefined) {
      if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
        return res.status(400).json({
          message: "Please provide a valid hex color.",
        });
      }

      category.color = color;
    }

    await category.save();

    res.json({
      message: "Category updated successfully.",
      category,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Unable to update category.",
    });
  }
}

// DELETE CATEGORY
export async function deleteCategory(req, res) {
  try {
    const category = await Category.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found.",
      });
    }

    const [hasTemplates, hasDailyTasks] = await Promise.all([
      TaskTemplate.exists({
        user: req.user._id,
        category: category._id,
      }),
      DailyTask.exists({
        user: req.user._id,
        category: category._id,
      }),
    ]);

    if (hasTemplates || hasDailyTasks) {
      return res.status(400).json({
        message:
          "This category is used by existing tasks or history. Move those tasks to another category first.",
      });
    }

    await category.deleteOne();

    res.json({
      message: "Category deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Unable to delete category.",
    });
  }
}
