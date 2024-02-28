import { Schema, SchemaType } from "mongoose";

const followerSchema = new Schema(
    {
        mentor: { type: Schema.Types.ObjectId, ref: "User" },
        follower: { type: Schema.Types.ObjectId, ref: "User" },
    },
    { timeStamps: true }
);

export default followerSchema;
