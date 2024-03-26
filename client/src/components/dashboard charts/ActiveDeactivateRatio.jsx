import { Typography } from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { getRequest } from "../../utils/api";

import { ThreeDotsLoaderForTabs } from "../ui";
import Chart from "react-apexcharts";

const ActiveDeactivateRatio = () => {
    const { data, isLoading } = useQuery({
        queryKey: ["activeDeactivateRatio"],
        queryFn: async () => {
            const response = await getRequest({
                endpoint: "/dashboard/active-deactivated-ratio",
            });
            return response.data;
        },
    });

    return (
        <div className="flex-1 bg-white rounded shadow-sm py-4 px-3 flex flex-col">
            <Typography variant="h6">Active vs Deactivated User Ratio</Typography>

            {isLoading && (
                <div className="flex-1 flex justify-center items-center">
                    <ThreeDotsLoaderForTabs />
                </div>
            )}

            {data && (
                <div className="mt-8">
                    <Chart
                        type="pie"
                        series={[data.activeUsers, data.deactivatedUsers]}
                        options={{
                            labels: ["Active Users", "Deactivated Users"],
                            colors: ["#4CAF50", "#F44336"],
                            legend: {
                                show: true,
                                position: "bottom",
                            },
                        }}
                        height={350}
                    />
                </div>
            )}
        </div>
    );
};

export default ActiveDeactivateRatio;
