import { Option, Select, Typography } from "@material-tailwind/react";
import React, { useState } from "react";
import { FaQuestionCircle, FaUsers } from "react-icons/fa";
import { v4 as uuid } from "uuid";

const Dashboard = () => {
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 21 }, (_, i) => currentYear - 20 + i);
    const [year, setYear] = useState(currentYear);

    return (
        <div>
            {/* <PageTitle title="Dashboard" className="mb-5" /> */}

            <div className="flex justify-between gap-x-8">
                <div className="w-[65%]">
                    {/* Key Analytics Overview */}
                    <div className="grid grid-cols-3 gap-x-8">
                        <div className="bg-white px-8 py-5 flex items-center gap-x-4 rounded shadow-sm">
                            <div className="h-[50px] w-[50px] flex items-center justify-center bg-blue-50 rounded-full">
                                <FaUsers size="30px" className="text-blue-600" />
                            </div>
                            <div>
                                <p className="text-xl font-bold">400</p>
                                <p className="text-sm text-gray-600">Total Users</p>
                            </div>
                        </div>

                        <div className="bg-white px-8 py-5 flex items-center gap-x-4 rounded shadow-sm">
                            <div className="h-[50px] w-[50px] flex items-center justify-center bg-green-50 rounded-full">
                                <FaUsers size="30px" className="text-green-600" />
                            </div>
                            <div>
                                <p className="text-xl font-bold">400</p>
                                <p className="text-sm text-gray-600">Total Mentors</p>
                            </div>
                        </div>

                        <div className="bg-white px-8 py-5 flex items-center gap-x-4 rounded shadow-sm">
                            <div className="h-[50px] w-[50px] flex items-center justify-center bg-deep-orange-50 rounded-full">
                                <FaQuestionCircle
                                    size="30px"
                                    className="text-deep-orange-600"
                                />
                            </div>
                            <div>
                                <p className="text-xl font-bold">400</p>
                                <p className="text-sm text-gray-600">Total Questions</p>
                            </div>
                        </div>

                        {/* <div className="bg-white px-8 py-5 flex items-center gap-x-4 rounded shadow-sm">
                    <div className="h-[50px] w-[50px] flex items-center justify-center bg-cyan-50 rounded-full">
                        <MdArticle size="30px" className="text-cyan-600" />
                    </div>
                    <div>
                        <p className="text-xl font-bold">400</p>
                        <p className="text-sm text-gray-600">Total Posts</p>
                    </div>
                </div> */}
                    </div>

                    <div className="h-[350px] bg-white mt-8 rounded shadow-sm p-5">
                        <div className="flex justify-between items-center">
                            <Typography variant="h5">
                                Monthly User Growth for {year}
                            </Typography>

                            <div>
                                <Select
                                    label="Year"
                                    size="md"
                                    value={year}
                                    onChange={(value) => setYear(value)}
                                >
                                    {years.map((year) => (
                                        <Option key={uuid()} value={year}>
                                            {year}
                                        </Option>
                                    ))}
                                </Select>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex-1 bg-white rounded shadow-sm py-5 px-3">
                    <Typography variant="h5">
                        <Typography variant="h5">
                            Active vs. Deactivated User Ratio
                        </Typography>
                    </Typography>
                </div>
            </div>

            <div className="flex justify-between gap-x-8 mt-10">
                <div className="flex-1 bg-white rounded shadow-sm p-5">
                    <Typography variant="h5">Breakdown of Users by Skills</Typography>
                </div>

                <div className="w-[60%] bg-white rounded shadow-sm h-[400px] p-5">
                    <div className="flex justify-between items-center gap-x-5">
                        <Typography variant="h5">
                            Monthly Questions/Answers/Posts Growth for {year}
                        </Typography>

                        <div>
                            <Select
                                label="Year"
                                size="md"
                                value={year}
                                onChange={(value) => setYear(value)}
                            >
                                {years.map((year) => (
                                    <Option key={uuid()} value={year}>
                                        {year}
                                    </Option>
                                ))}
                            </Select>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
