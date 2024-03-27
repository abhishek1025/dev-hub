import { Option, Select, Typography } from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { v4 as uuid } from "uuid";
import { formatDataForDashboardChart, getRequest } from "../../utils";
import ThreeDotsLoaderForTabs from "../ui/ThreeDotsLoaderForTabs";
import Chart from "react-apexcharts";

const GrowthMetricsChart = () => {
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 21 }, (_, i) => currentYear - 20 + i);
    const [year, setYear] = useState(currentYear);

    const [seriesInfo, setSeriesInfo] = useState({});
    const [xCategories, setXCategories] = useState([]);

    const options = {
        stroke: {
            curve: "smooth",
        },
        grid: {
            row: {
                colors: ["#f3f3f3", "transparent"],
                opacity: 0.6,
            },
        },
        yaxis: {
            title: {
                text: "Count",
            },
        },
    };

    const { data = [], isLoading } = useQuery({
        queryKey: ["growthMetrics", year],
        queryFn: async () => {
            const res = await getRequest({
                endpoint: `/dashboard/monthly-content-growth/${year}`,
            });

            const questionsCount = formatDataForDashboardChart(res.data.questionsCount);
            const answersCount = formatDataForDashboardChart(res.data.answersCount);
            const postsCount = formatDataForDashboardChart(res.data.postsCount);

            setSeriesInfo([
                { name: "Questions Count", data: questionsCount.data },
                { name: "Posts Count", data: answersCount.data },
                { name: "Answers Count", data: postsCount.data },
            ]);

            setXCategories(questionsCount.labels);

            return { questionsCount, postsCount, answersCount };
        },
    });

    return (
        <div className="w-[55%] bg-white rounded shadow-sm h-[400px] p-5 flex flex-col">
            <div className="flex justify-between items-center gap-x-5">
                <Typography variant="h6">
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

export default GrowthMetricsChart;
