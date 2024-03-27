import { Option, Select, Typography } from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import Chart from "react-apexcharts";
import { v4 as uuid } from "uuid";
import { formatDataForDashboardChart, getRequest } from "../../utils";
import { ThreeDotsLoaderForTabs } from "../ui";

const UserGrowthChart = () => {
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 21 }, (_, i) => currentYear - 20 + i);
    const [year, setYear] = useState(currentYear);
    const [seriesInfo, setSeriesInfo] = useState({});
    const [xCategories, setXCategories] = useState([]);

    const options = {
        chart: {
            type: "line",
        },

        stroke: {
            curve: "straight",
        },
        grid: {
            row: {
                colors: ["#f3f3f3", "transparent"],
                opacity: 0.6,
            },
        },
        yaxis: {
            title: {
                text: "Users Count",
            },
        },
    };

    const { data = [], isLoading } = useQuery({
        queryKey: ["monthlyUsersCount", year],
        queryFn: async () => {
            const res = await getRequest({
                endpoint: `/dashboard/monthly-users-count/${year}`,
            });

            const { labels, data: _data } = formatDataForDashboardChart(res.data);

            setSeriesInfo([{ name: "Users Count", data: _data }]);
            setXCategories(labels);

            return { labels, data: _data };
        },
    });

    return (
        <div className="h-[350px] bg-white mt-8 rounded shadow-sm p-5 flex flex-col">
            <div className="flex justify-between items-center">
                <Typography variant="h6">Monthly User Growth for {year}</Typography>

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

            {isLoading && (
                <div className="flex-1 flex justify-center items-center">
                    <ThreeDotsLoaderForTabs />
                </div>
            )}

            {!isLoading && data && (
                <div className="mt-5 flex-1">
                    <Chart
                        type="line"
                        series={seriesInfo}
                        options={{
                            ...options,
                            xaxis: {
                                categories: xCategories,
                            },
                        }}
                        height="100%"
                    />
                </div>
            )}
        </div>
    );
};

export default UserGrowthChart;
