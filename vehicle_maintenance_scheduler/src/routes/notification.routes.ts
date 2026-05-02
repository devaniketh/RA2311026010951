import { Router } from "express";
import { getPrioritizedNotifications } from "../controllers/notification.controller";

const router = Router();

router.get(
  "/notifications/top",
  getPrioritizedNotifications
);

export default router;