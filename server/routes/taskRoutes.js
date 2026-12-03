import { Router } from "express";
import protect from "../middleware/authMiddleware.js";
import { getDayTasks, createTask, updateTask, deleteTask, getHistory } from "../controllers/taskController.js";

const router = Router();
router.use(protect);
router.get("/day", getDayTasks);
router.get("/history", getHistory);
router.post("/", createTask);
router.patch("/:id", updateTask);
router.delete("/:id", deleteTask);
export default router;
