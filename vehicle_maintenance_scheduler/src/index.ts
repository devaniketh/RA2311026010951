import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import schedulerRoutes from "./routes/scheduler.routes";
import notificationRoutes from "./routes/notification.routes";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", schedulerRoutes);
app.use("/api", notificationRoutes);

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Vehicle Maintenance Scheduler Running"
  });
});

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});