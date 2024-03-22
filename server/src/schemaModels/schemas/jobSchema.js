import { Schema } from "mongoose";

const jobSchema = new Schema(
    {
        url: {
            type: String,
            required: true,
        },
        title: {
            type: String,
            required: true,
        },
        company_name: {
            type: String,
            required: true,
        },
        company_logo: {
            type: String,
        },
        category: {
            type: String,
            required: true,
        },
        tags: [
            {
                type: String,
            },
        ],
        job_type: {
            type: String,
        },
        publication_date: {
            type: Date,
        },
        candidate_required_location: {
            type: String,
        },
        salary: {
            type: String,
        },
        description: {
            type: String,
        },
    },
    { timestamps: true }
);

export default jobSchema;
