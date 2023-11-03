import { Router } from "express";
import { asyncErrorHandler, sendSuccessResponse } from "../helpers/index.js";
import { Tag } from "../schemaModels/model.js";

const tagRouter = Router();

tagRouter.route("/").get(
    asyncErrorHandler(async (req, res) => {
        const tags = await Tag.find({ count: { $gt: 0 } })
            .sort({ count: -1 })
            .limit(10);

        sendSuccessResponse({
            res,
            data: tags,
        });
    })
);

export default tagRouter;
