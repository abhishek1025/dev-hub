import { Router } from "express";
import { getErrorLogs } from "../controllers/errorLogsController.js";

const errorLogsRouter = new Router();

errorLogsRouter.route("/").get(getErrorLogs);

export default errorLogsRouter;
