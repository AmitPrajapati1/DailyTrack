
import { Router } from "express";
import protect from "../middleware/authMiddleware.js";

import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory
} from "../controllers/categoryController.js";

const router = Router();

router.use(protect);

router.get("/", listCategories);
router.post("/", createCategory);
router.patch("/:id", updateCategory);
router.delete("/:id", deleteCategory);

export default router;
