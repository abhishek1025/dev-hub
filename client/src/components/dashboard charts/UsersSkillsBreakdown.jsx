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
        <div className="flex-1 bg-white rounded shadow-sm p-5 flex flex-col">
            <Typography variant="h6">Breakdown of Users by Skills</Typography>

            {isLoading && (
                <div className="flex-1 flex justify-center items-center">
                    <ThreeDotsLoaderForTabs />
                </div>
            )}

            {data && (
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

                            legend: {
                                show: true,
                                position: "bottom",
                            },
                        }}
                        height="100%"
                    />
                </div>
            )}
        </div>
    );
};

export default UsersSkillsBreakdown;
