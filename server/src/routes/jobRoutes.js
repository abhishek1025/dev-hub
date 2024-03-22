import { Router } from "express";
import {
    getAllUniqueCategoryAndJobType,
    getJobs,
} from "../controllers/jobController.js";

const jobRouter = new Router();

jobRouter.route("/").get(getJobs);
jobRouter
    .route("/categories-and-job-types")
    .get(getAllUniqueCategoryAndJobType);

export default jobRouter;
