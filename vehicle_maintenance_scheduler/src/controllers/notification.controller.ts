import { Request, Response } from "express";
import { getTopNotifications } from "../services/notification.service";

export const getPrioritizedNotifications =
  async (
    _req: Request,
    res: Response
  ) => {
    try {
      const notifications =
        await getTopNotifications();

      res.status(200).json({
        success: true,
        total: notifications.length,
        notifications
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  };