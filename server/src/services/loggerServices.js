import winston from "winston";
import { DB_URL } from "../config/config.js";
const { combine, timestamp, json } = winston.format;

import * as winstonMongoDB from "winston-mongodb";

const options = {
    db: DB_URL,
    collection: "ErrorLogs",
    level: "error",
    options: { useUnifiedTopology: true },
};

export const winstonLogger = winston.createLogger({
    format: combine(
        timestamp({
            format: "YYYY-MM-DD hh:mm:ss.SSS A",
        }),
        json()
    ),
    level: "error",
    transports: [
        new winston.transports.Console(),
        new winston.transports.File({ filename: "combined.json" }),
        new winston.transports.MongoDB(options),
    ],
});
