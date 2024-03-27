import cors from "cors";
import express from "express";
import logger from "morgan";
import { PORT, STATIC_FOLDER, swaggerSpec } from "./config/config.js";
import connectDB from "./connectDB/db.js";
import apiRouter from "./routes/index.js";
import handleError from "./middlewares/globalErrorHandler.js";
import cookieParser from "cookie-parser";
import fs from "fs";
import swaggerUi from "swagger-ui-express";
import { fetchJobFromExternalAPisAndStore } from "./controllers/jobController.js";
import winston from "winston";

export const app = express();

app.use(express.json());
app.use(cors({ origin: "*" }));
app.use(logger("dev"));
app.use(cookieParser());
app.use(express.static(STATIC_FOLDER));

app.use("/", apiRouter);

app.use(handleError);

// Serve Swagger documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const folderName = "./public";

try {
    if (!fs.existsSync(folderName)) {
        fs.mkdirSync(folderName);
    }
} catch (err) {
    console.error(err);
}

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Listening on port ${PORT}`);
    });
    // fetchJobFromExternalAPisAndStore();
});
