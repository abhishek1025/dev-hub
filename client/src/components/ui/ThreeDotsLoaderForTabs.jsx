import React from "react";
import { ThreeDots } from "react-loader-spinner";

const ThreeDotsLoaderForTabs = () => {
    return (
        <div className="h-[250px] flex items-center justify-center">
            <ThreeDots
                visible={true}
                height="100"
                width="100"
                radius="9"
                color="black"
                ariaLabel="three-dots-loading"
                wrapperStyle={{}}
                wrapperClass=""
            />
        </div>
    );
};

export default ThreeDotsLoaderForTabs;
