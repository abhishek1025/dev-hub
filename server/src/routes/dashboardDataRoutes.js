import { Router } from "express";
import {
    getActiveDeactivatedRatio,
    getDashboardMetrics,
    getUsersBySkill,
} from "../controllers/dashboardDataController.js";

const dashboardDataRouter = Router();

dashboardDataRouter.get("/metrics", getDashboardMetrics);
dashboardDataRouter.get("/active-deactivated-ratio", getActiveDeactivatedRatio);
dashboardDataRouter.get("/users-by-skill", getUsersBySkill);

export default dashboardDataRouter;
