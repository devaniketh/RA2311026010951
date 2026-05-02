import { Depot, Vehicle } from "../types/vehicle";

interface Assignment {
  vehicleId: string;
  depotId: number;
  priorityScore: number;
}

export const scheduleVehicles = (
  vehicles: Vehicle[],
  depots: Depot[]
): Assignment[] => {
  const assignments: Assignment[] = [];

  const sortedVehicles = [...vehicles].sort(
    (a, b) => b.Impact - a.Impact
  );

  for (const vehicle of sortedVehicles) {
    const availableDepot = depots.find(
      (depot) => depot.MechanicHours >= vehicle.Duration
    );

    if (availableDepot) {
      const priorityScore =
        vehicle.Impact / vehicle.Duration;

      assignments.push({
        vehicleId: vehicle.TaskID,
        depotId: availableDepot.ID,
        priorityScore
      });

      availableDepot.MechanicHours -= vehicle.Duration;
    }
  }

  return assignments;
};