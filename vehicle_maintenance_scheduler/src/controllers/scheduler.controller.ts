import { Request, Response } from "express";
import { getDepots, getVehicles } from "../services/api.service";
import { scheduleVehicles } from "../services/scheduler.service";

export const runScheduler = async (
  _req: Request,
  res: Response
) => {
  try {
    const depots = await getDepots();
    const vehicles = await getVehicles();

    const assignments = scheduleVehicles(
      vehicles,
      depots
    );

    res.status(200).json({
      success: true,
      totalAssignments: assignments.length,
      assignments
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};