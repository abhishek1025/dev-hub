import fs from "fs";
import path from "path";
import * as url from "url";

export const deleteFile = (fileName) => {
    const __dirname = url.fileURLToPath(new URL(".", import.meta.url));

    // __dirname gives whole folderpath
    const directoryPath = path.join(__dirname, `../../public/${fileName}`);

    if (fs.existsSync(directoryPath)) {
        fs.unlinkSync(directoryPath, (err) => {
            if (err) {
                let error = new Error(err.message);
                throw error;
            }
        });
    }
};

export { default as ApiFeatures } from "./apiFeatures.js";
export * from "./calculateHotRankScore.js";
export { categorizeUser } from "./categorizeUser.js";
export * from "./countVotes.js";
export { generateAuthToken } from "./generateToken.js";
export { sendMail } from "./sendMail.js";
export * from "./fileUpload.js";
