import { Router } from "express";
import { searchDatabase } from "../controllers/searchController.js";

const searchRouter = Router();

searchRouter.route("/").get(searchDatabase);

export default searchRouter;
