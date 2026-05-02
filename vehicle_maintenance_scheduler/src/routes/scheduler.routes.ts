import { Router } from "express";
import { runScheduler } from "../controllers/scheduler.controller";

const router = Router();

router.get("/schedule", runScheduler);

export default router;