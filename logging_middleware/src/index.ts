import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

type Stack =
  | "backend"
  | "frontend";

type Level =
  | "debug"
  | "info"
  | "warn"
  | "error"
  | "fatal";

interface LogPayload {
  stack: Stack;
  level: Level;
  packageName: string;
  message: string;
}

const LOG_API_URL = process.env.LOG_API_URL as string;

export const Log = async ({
  stack,
  level,
  packageName,
  message
}: LogPayload) => {
  try {
    const response = await axios.post(
      LOG_API_URL,
      {
        stack,
        level,
        package: packageName,
        message
      }
    );

    return response.data;
  } catch (error) {
    console.error(error);
  }
};