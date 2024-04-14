import { Typography } from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { getRequest } from "../../utils/api";
import { ThreeDotsLoaderForTabs } from "../ui";
import Chart from "react-apexcharts";

const UsersSkillsBreakdown = () => {
    const { data, isLoading } = useQuery({
        queryKey: ["UsersSkillsBreakdown"],
        queryFn: async () => {
            const response = await getRequest({
                endpoint: "/dashboard/users-by-skill",
            });
            return response.data;
        },
    });

    return (
        <div className="flex-1 h-[400px] p-5 flex flex-col bg-white rounded shadow-sm">
            <Typography variant="h6">Breakdown of Users by Skills</Typography>

            {isLoading && (
                <div className="flex-1 flex justify-center items-center">
                    <ThreeDotsLoaderForTabs />
                </div>
            )}

            {!isLoading && data && (
                <div className="mt-8 flex-1">
                    <Chart
                        type="bar"
                        series={[
                            {
                                name: "Users Count",
                                data: data.map((skill) => skill.count),
                            },
                        ]}
                        options={{
                            xaxis: {
                                categories: data.map((skill) => skill.skill),
                            },

                            yaxis: {
                                title: {
                                    text: "Users Count",
                                },
                            },

                            colors: ["#4CAF50"],
                        }}
                        height="100%"
                    />
                </div>
            )}
        </div>
    );
};

export default UsersSkillsBreakdown;
