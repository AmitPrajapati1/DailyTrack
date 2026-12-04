import { Router } from "express";
import protect from "../middleware/authMiddleware.js";
import optionalAuth from "../middleware/optionalAuthMiddleware.js";
import { requireAdmin } from "../utils/access.js";
import { deleteFeedback, listFeedback, submitFeedback, updateFeedbackStatus } from "../controllers/feedbackController.js";

const router = Router();
router.post("/", optionalAuth, submitFeedback);
router.get("/", protect, requireAdmin, listFeedback);
router.patch("/:id/status", protect, requireAdmin, updateFeedbackStatus);
router.delete("/:id", protect, requireAdmin, deleteFeedback);
export default router;
