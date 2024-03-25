import React, { useState } from "react";
import { FaSearch } from "react-icons/fa";
import { getRequest, useDebounce } from "../utils";
import { Input, Option, Select } from "@material-tailwind/react";
import {
    JobCard,
    JobCardLoader,
    Loader,
    NoDataComponent,
    PageTitle,
    PaginationButton,
    PostCardLoader,
} from "../components";
import { useQuery } from "@tanstack/react-query";
import { v4 as uuid } from "uuid";

const Jobs = () => {
    const [page, setPage] = useState(1);
    const [searchText, setSearchText] = useState("");
    const debouncedSearchTextValue = useDebounce(searchText, 1000);
    const LIMIT = 10;

    const [filterByJobType, setFilterJobType] = useState("");
    const [jobCategory, setJobCategory] = useState("");

    const { data: categoriesAndJobTypes, isLoading: isCategoriesAndJobTypesLoading } =
        useQuery({
            queryKey: ["categoriesAndJobTypes"],
            queryFn: async () => {
                const res = await getRequest({
                    endpoint: "/jobs/categories-and-job-types",
                });

                return res?.data || {};
            },
        });

    const { data: jobs, isLoading } = useQuery({
        queryKey: [debouncedSearchTextValue, page, filterByJobType, jobCategory, "jobs"],
        queryFn: async ({ queryKey }) => {
            const res = await getRequest({
                endpoint: `/jobs?search=${queryKey[0]}&page=${queryKey[1]}&limit=${LIMIT}&jobType=${queryKey[2]}&category=${queryKey[3]}`,
            });

            return res?.data || [];
        },
    });

    if (isLoading || isCategoriesAndJobTypesLoading) {
        return (
            <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-y-4 md:gap-y-0">
                    <div>
                        <PageTitle title="Jobs" />
                    </div>

                    <div className="flex justify-center gap-y-4 gap-x-5 mt-3 lg:mt-0 flex-col lg:flex-row w-full lg:w-auto">
                        <div className="w-full">
                            {/* Jobs Type Drop Down */}
                            <Select label="Job Type" key={uuid()}>
                                <Option>
                                    {filterByJobType ? filterByJobType : "All"}
                                </Option>
                            </Select>
                        </div>

                        <div className="w-full">
                            {/* Jobs Type Drop Down */}
                            <Select label="Category" key={uuid()}>
                                <Option>{jobCategory ? jobCategory : "All"}</Option>
                            </Select>
                        </div>

                        <div className="w-full lg:w-[300px]">
                            <Input
                                type="text"
                                value={searchText}
                                onChange={(e) => {
                                    setSearchText(e.target.value);
                                    setPage(1);
                                }}
                                icon={<FaSearch />}
                                label="Search Events"
                                className="w-full"
                            />
                        </div>
                    </div>
                </div>

                <div className="my-5 grid grid-cols-1 lg:grid-cols-2 gap-x-5 gap-y-8">
                    <JobCardLoader />
                    <JobCardLoader />
                    <JobCardLoader />
                    <JobCardLoader />
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-y-4 md:gap-y-0">
                <div>
                    <PageTitle title="Jobs" />
                </div>

                <div className="flex justify-center gap-y-4 gap-x-5 mt-3 lg:mt-0 flex-col lg:flex-row w-full lg:w-auto">
                    <div className="w-full">
                        {/* Jobs Type Drop Down */}
                        <Select
                            label="Job Type"
                            onChange={(value) => {
                                setFilterJobType(value);
                                setPage(1);
                            }}
                            selected={(element) =>
                                element &&
                                React.cloneElement(element, {
                                    disabled: true,
                                    className:
                                        "flex items-center opacity-100 px-0 gap-2 pointer-events-none",
                                })
                            }
                            value={filterByJobType}
                        >
                            {categoriesAndJobTypes?.jobTypes?.map((jobType) => {
                                return (
                                    <Option value={jobType} key={uuid()}>
                                        {jobType.split("_").join(" ").toUpperCase()}
                                    </Option>
                                );
                            })}
                        </Select>
                    </div>

                    <div className="w-full">
                        {/* Jobs Type Drop Down */}
                        <Select
                            label="Category"
                            onChange={(value) => {
                                setJobCategory(value);
                                setPage(1);
                            }}
                            selected={(element) =>
                                element &&
                                React.cloneElement(element, {
                                    disabled: true,
                                    className:
                                        "flex items-center opacity-100 px-0 gap-2 pointer-events-none",
                                })
                            }
                            value={jobCategory}
                        >
                            {categoriesAndJobTypes?.categories?.map((category) => {
                                return (
                                    <Option value={category} key={uuid()}>
                                        {category}
                                    </Option>
                                );
                            })}
                        </Select>
                    </div>

                    <div className="w-full lg:w-[300px]">
                        <Input
                            type="text"
                            value={searchText}
                            onChange={(e) => {
                                setSearchText(e.target.value);
                                setPage(1);
                            }}
                            icon={<FaSearch />}
                            label="Search Events"
                            className="w-full"
                        />
                    </div>
                </div>
            </div>

            {jobs.length === 0 && (
                <div className="py-10">
                    <NoDataComponent message="No Jobs Found" />
                </div>
            )}

            <div className="my-5 grid grid-cols-1 lg:grid-cols-2 gap-x-5 gap-y-8">
                {jobs.map((job) => (
                    <JobCard job={job} key={uuid()} />
                ))}
            </div>

            <PaginationButton
                length={jobs?.length}
                page={page}
                setPage={setPage}
                limit={LIMIT}
            />
        </div>
    );
};

export default Jobs;
