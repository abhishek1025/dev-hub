import React from "react";
import { Button, Typography } from "@material-tailwind/react";
import { AiFillDollarCircle } from "react-icons/ai";
import { FaClock } from "react-icons/fa";
import { MdArrowOutward } from "react-icons/md";

const JobCard = ({ job }) => {
    const { title, url, company_name, job_type, salary, description, category } = job;

    const JOB_TYPES = {
        full_time: "Full Time",
        contract: "Contract",
        part_time: "Part Time",
        freelance: "Freelance",
        internship: "Internship",
    };

    return (
        <div className="border py-4 px-3">
            <div className="flex gap-x-5">
                <div className="flex-1">
                    <Typography variant="h5">{title}</Typography>

                    <p className="text-blue-600 underline">{company_name}</p>
                    <p className="text-sm text-gray-700 mt-2">{category}</p>

                    <p
                        className="my-2 line-clamp-3"
                        dangerouslySetInnerHTML={{ __html: description }}
                    ></p>

                    <div className="flex md:items-center flex-col md:flex-row gap-4 justify-between mt-4 md:mt-0">
                        <div className="flex items-center gap-x-5 flex-1">
                            <div className="flex items-center gap-x-2 md:w-[25%]">
                                <FaClock size="20px" />
                                <span className="text-sm">{JOB_TYPES[job_type]}</span>
                            </div>

                            <div className="flex items-center gap-x-2 flex-1">
                                <div>
                                    <AiFillDollarCircle size="20px" />
                                </div>
                                <span className="text-sm line-clamp-1">
                                    {salary ? salary : "NOT SPECIFIED"}
                                </span>
                            </div>
                        </div>
                        <div className="md:w-[26%]">
                            <a href={url} target="_blank" rel="noreferrer">
                                <Button size="sm" color="blue" className="flex gap-x-3">
                                    <span>Apply now</span>
                                    <MdArrowOutward size="15px" />
                                </Button>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobCard;
