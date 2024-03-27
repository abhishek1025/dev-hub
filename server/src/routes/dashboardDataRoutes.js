import { Router } from "express";
import {
    getActiveDeactivatedRatio,
    getDashboardMetrics,
    getMonthlyContentGrowthByYear,
    getUsersBySkill,
    getUsersCountByMonthForAYear,
} from "../controllers/dashboardDataController.js";

const dashboardDataRouter = Router();

dashboardDataRouter.get("/metrics", getDashboardMetrics);
dashboardDataRouter.get("/active-deactivated-ratio", getActiveDeactivatedRatio);
dashboardDataRouter.get("/users-by-skill", getUsersBySkill);
dashboardDataRouter.get(
    "/monthly-users-count/:year",
    getUsersCountByMonthForAYear
);
dashboardDataRouter.get(
    "/monthly-content-growth/:year",
    getMonthlyContentGrowthByYear
);

export default dashboardDataRouter;
