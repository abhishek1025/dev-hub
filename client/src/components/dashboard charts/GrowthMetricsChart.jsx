import { Option, Select, Typography } from "@material-tailwind/react";
import { useState } from "react";

import { v4 as uuid } from "uuid";

const GrowthMetricsChart = () => {
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 21 }, (_, i) => currentYear - 20 + i);
    const [year, setYear] = useState(currentYear);

    return (
        <div className="w-[55%] bg-white rounded shadow-sm h-[400px] p-5">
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
        </div>
    );
};

export default GrowthMetricsChart;
