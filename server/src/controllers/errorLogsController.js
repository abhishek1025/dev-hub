import { asyncErrorHandler, sendSuccessResponse } from "../helpers/index.js";
import { ErrorLog } from "../schemaModels/model.js";
import ApiFeatures from "../utils/apiFeatures.js";

// GET /error-logs
export const getErrorLogs = asyncErrorHandler(async (req, res) => {
    const search = req.query.search || "";
    const httpMethod = req.query.httpMethod || "";

    const getErrorLogQuery = ErrorLog.find({
        $or: [
            { path: { $regex: search, $options: "i" } },
            { method: { $regex: search, $options: "i" } },
        ],
    })
        .sort({ createdAt: -1 })
        .where({
            statusCode: { $gte: 500 },
        });

    if (httpMethod) {
        getErrorLogQuery.where("method", httpMethod);
    }

    const apiFeature = new ApiFeatures(getErrorLogQuery, req.query).paginate();

    const errorLogs = await apiFeature.query;

    sendSuccessResponse({
        res,
        data: errorLogs,
        message: "Error logs fetched successfully",
    });
});
