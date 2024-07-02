import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import fs from "fs";
import logger from "morgan";
import cron from "node-cron";
import { PORT, STATIC_FOLDER } from "./config/config.js";
import connectDB from "./connectDB/db.js";
import { fetchJobFromExternalAPisAndStore } from "./controllers/jobController.js";
import handleError from "./middlewares/globalErrorHandler.js";
import apiRouter from "./routes/index.js";
import {
    calculatePostsScoreInBatch,
    calculateQuestionScoreInBatch,
} from "./services/updateDocumentScoreServices.js";

const app = express();

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(cors({ origin: "*" }));
app.use(logger("dev"));
app.use(cookieParser());
app.use(express.static(STATIC_FOLDER));

app.use("/", apiRouter);

app.use(handleError);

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

    // Uncomment and update cron jobs as needed
    cron.schedule("0 5 * * *", () => {
        try {
            fetchJobFromExternalAPisAndStore();
        } catch (error) {
            console.log(error);
        }
    });

    cron.schedule("* * * * *", function () {
        try {
            calculateQuestionScoreInBatch();
            calculatePostsScoreInBatch();
        } catch (error) {
            console.log(error);
        }
    });
});
