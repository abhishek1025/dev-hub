import { sendSuccessResponse } from "../helpers/apiResponseHandler.js";
import { asyncErrorHandler } from "../helpers/asyncErrorHandler.js";
import { Job } from "../schemaModels/model.js";
import ApiFeatures from "../utils/apiFeatures.js";

export const fetchJobFromExternalAPisAndStore = async () => {
    const res = await fetch("https://remotive.com/api/remote-jobs");
    const resData = await res.json();

    const jobs = resData.jobs.map((job) => {
        const {
            url,
            title,
            company_name,
            company_logo,
            category,
            tags,
            job_type,
            date,
            candidate_required_location,
            salary,
            description,
        } = job;

        return {
            url,
            title,
            company_name,
            company_logo,
            category,
            tags,
            job_type,
            date,
            candidate_required_location,
            salary,
            description,
        };
    });

    // console.log(jobs[0]);
    await Job.deleteMany();

    await Job.insertMany(jobs);
};

// GET /jobs
export const getJobs = asyncErrorHandler(async (req, res) => {
    const searchStr = req.query.search || "";
    const jobType = req.query.jobType === "All" ? "" : req.query.jobType;
    const category = req.query.category === "All" ? "" : req.query.category;

    const getJobsQuery = Job.find({
        $or: [
            { title: { $regex: searchStr, $options: "i" } },
            { company_name: { $regex: searchStr, $options: "i" } },
            { job_type: { $regex: searchStr, $options: "i" } },
            { category: { $regex: searchStr, $options: "i" } },
            {
                candidate_required_location: {
                    $regex: searchStr,
                    $options: "i",
                },
            },
            { tags: { $regex: searchStr, $options: "i" } },
        ],
    });

    if (jobType) {
        getJobsQuery.where({ job_type: jobType });
    }

    if (category) {
        getJobsQuery.where({ category });
    }

    const apiFeature = new ApiFeatures(getJobsQuery, req.query).paginate();

    const jobs = await apiFeature.query;

    sendSuccessResponse({
        res,
        data: jobs,
        message: "Jobs fetched successfully",
    });
});

// GET /jobs/categories-and-job-types
export const getAllUniqueCategoryAndJobType = asyncErrorHandler(
    async (req, res) => {
        const [categories, jobTypes] = await Promise.all([
            await Job.find().distinct("category"),
            await Job.find().distinct("job_type"),
        ]);

        const data = {
            categories: ["All", ...categories.filter(Boolean)],
            jobTypes: ["All", ...jobTypes.filter(Boolean)],
        };

        sendSuccessResponse({
            res,
            data,
            message: "Categories and Job types fetched successfully",
        });
    }
);
