import axios from "axios";
import dotenv from "dotenv";
import { Depot, Vehicle } from "../types/vehicle";

dotenv.config();

const BASE_URL = "http://20.207.122.201/evaluation-service";

const headers = {
  Authorization: `Bearer ${process.env.AUTH_TOKEN}`
};

export const getDepots = async (): Promise<Depot[]> => {
  const response = await axios.get(
    `${BASE_URL}/depots`,
    { headers }
  );

  return response.data.depots;
};

export const getVehicles = async (): Promise<Vehicle[]> => {
  const response = await axios.get(
    `${BASE_URL}/vehicles`,
    { headers }
  );

  return response.data.vehicles;
};