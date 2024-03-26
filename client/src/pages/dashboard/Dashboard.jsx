import { useQuery } from "@tanstack/react-query";
import { FaQuestionCircle, FaUsers } from "react-icons/fa";
import {
    ActiveDeactivateRatio,
    GrowthMetricsChart,
    UserGrowthChart,
    UsersSkillsBreakdown,
} from "../../components/dashboard charts";
import { getRequest } from "../../utils/api";

const Dashboard = () => {
    const { data: metrics = {} } = useQuery({
        queryKey: ["metrics"],
        queryFn: async () => {
            const response = await getRequest({
                endpoint: "/dashboard/metrics",
            });
            return response.data;
        },
    });

    const formatNumber = (number) => {
        if (!number) return "000";

        return number > 100 ? number : number > 10 ? `0${number}` : `00${number}`;
    };

    return (
        <div>
            <div className="flex justify-between gap-x-8">
                <div className="w-[65%]">
                    {/* Key Analytics Overview */}
                    <div className="grid grid-cols-3 gap-x-8">
                        <div className="bg-white px-8 py-5 flex items-center gap-x-4 rounded shadow-sm">
                            <div className="h-[50px] w-[50px] flex items-center justify-center bg-blue-50 rounded-full">
                                <FaUsers size="30px" className="text-blue-600" />
                            </div>
                            <div>
                                <p className="text-xl font-bold">
                                    {formatNumber(metrics?.totalUsers)}
                                </p>
                                <p className="text-sm text-gray-600">Total Users</p>
                            </div>
                        </div>

                        <div className="bg-white px-8 py-5 flex items-center gap-x-4 rounded shadow-sm">
                            <div className="h-[50px] w-[50px] flex items-center justify-center bg-green-50 rounded-full">
                                <FaUsers size="30px" className="text-green-600" />
                            </div>
                            <div>
                                <p className="text-xl font-bold">
                                    {" "}
                                    {formatNumber(metrics?.totalMentors)}
                                </p>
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
                                <p className="text-xl font-bold">
                                    {formatNumber(metrics?.totalQuestions)}
                                </p>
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

                    <UserGrowthChart />
                </div>

                <ActiveDeactivateRatio />
            </div>

            <div className="flex justify-between gap-x-8 mt-10">
                <UsersSkillsBreakdown />

                <GrowthMetricsChart />
            </div>
        </div>
    );
};

export default Dashboard;
