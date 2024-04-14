import { ErrorLog } from "../schemaModels/model.js";

// this middleware handles the error globally
const handleError = (error, req, res, next) => {
    error.statusCode = error.statusCode || 500;
    error.status = error.status || "error";

    if (error.statusCode >= 500) {
        const errorDetails = {
            message: error?.message,
            stack: error?.stack,
            path: req.path,
            method: req.method,
            statusCode: error?.statusCode,
            body: req?.body,
        };

        const errorLog = new ErrorLog(errorDetails);
        errorLog.save();
    }

    if (error.name === "TokenExpiredError") {
        error.message = "Unauthorized: Token is expired";
        error.statusCode = 401;
    }

    res.status(error.statusCode).json({
        status: error.statusCode || 500,
        message: error.message,
    });

    next();
};

export default handleError;
