import "dotenv/config";
import express from "express";
import cors from "cors";
import geofenceRoutes from "./src/routes/geofence.route.ts";
import vehicleRoutes from "./src/routes/vehicle.route.ts";
import alertRoutes from "./src/routes/alert.route.ts";
import violationRoutes from "./src/routes/violations.route.ts";
import { errorHandler } from "./src/middleware/error.middleware.ts";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/geofences", geofenceRoutes);
app.use("/vehicles", vehicleRoutes);
app.use("/alerts", alertRoutes);
app.use("/violations", violationRoutes);
app.use(errorHandler);

export default app;