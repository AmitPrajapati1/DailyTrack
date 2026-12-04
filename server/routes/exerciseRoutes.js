import { Router } from "express";
import protect from "../middleware/authMiddleware.js";
import { createPlan, listPlans, updatePlan, listOccurrences, updateOccurrence, progress } from "../controllers/exerciseController.js";

const router = Router();
router.use(protect);
router.get("/plans", listPlans);
router.post("/plans", createPlan);
router.patch("/plans/:id", updatePlan);
router.get("/occurrences", listOccurrences);
router.patch("/occurrences/:id", updateOccurrence);
router.get("/progress", progress);
export default router;
