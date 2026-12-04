import { Router } from "express";
import protect from "../middleware/authMiddleware.js";
import { getDayTasks, getTaskRange, listTaskSeries, updateTaskSeries, createTask, updateTask, deleteTask, getHistory, getWeeklyStats } from "../controllers/taskController.js";

const router = Router();
router.use(protect);
router.get("/day", getDayTasks);
router.get("/range", getTaskRange);
router.get("/series", listTaskSeries);
router.patch("/series/:id", updateTaskSeries);
router.get("/history", getHistory);
router.get("/weekly", getWeeklyStats);
router.post("/", createTask);
router.patch("/:id", updateTask);
router.delete("/:id", deleteTask);
export default router;
