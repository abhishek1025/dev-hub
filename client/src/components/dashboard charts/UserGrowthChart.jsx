import { Option, Select, Typography } from "@material-tailwind/react";
import { useState } from "react";

import { v4 as uuid } from "uuid";

const UserGrowthChart = () => {
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 21 }, (_, i) => currentYear - 20 + i);
    const [year, setYear] = useState(currentYear);

    return (
        <div className="h-[350px] bg-white mt-8 rounded shadow-sm p-5">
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
        </div>
    );
};

export default UserGrowthChart;
