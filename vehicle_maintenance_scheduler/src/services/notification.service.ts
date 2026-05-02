import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

interface Notification {
  ID: string;
  Type: string;
  Message: string;
  Timestamp: string;
}

const BASE_URL =
  "http://20.207.122.201/evaluation-service";

const headers = {
  Authorization: `Bearer ${process.env.AUTH_TOKEN}`
};

const getTypeWeight = (type: string) => {
  if (type === "Placement") {
    return 10;
  }

  if (type === "Result") {
    return 7;
  }

  return 5;
};

export const getTopNotifications = async () => {
  const response = await axios.get(
    `${BASE_URL}/notifications`,
    { headers }
  );

  const notifications: Notification[] =
    response.data.notifications;

  const prioritized = notifications.map(
    (notification) => {
      const currentTime = new Date().getTime();

      const notificationTime = new Date(
        notification.Timestamp
      ).getTime();

      const ageInHours =
        (currentTime - notificationTime) /
        (1000 * 60 * 60);

      const recencyScore =
        Math.max(1, 24 - ageInHours);

      const priorityScore =
        getTypeWeight(notification.Type) +
        recencyScore;

      return {
        ...notification,
        priorityScore
      };
    }
  );

  prioritized.sort(
    (a, b) => b.priorityScore - a.priorityScore
  );

  return prioritized.slice(0, 10);
};