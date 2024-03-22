import {
    Button,
    Tab,
    TabsHeader,
    Tabs,
    TabsBody,
    TabPanel,
    Typography,
} from "@material-tailwind/react";
import { AiFillDollarCircle } from "react-icons/ai";
import { BsQuestionCircle } from "react-icons/bs";
import { FaClock, FaTags } from "react-icons/fa";
import {
    MdArrowOutward,
    MdEvent,
    MdOutlineArticle,
    MdOutlineQuestionAnswer,
} from "react-icons/md";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export const QSkeletonLoader = () => {
    return (
        <SkeletonTheme baseColor="#c6c8cc">
            <div className="border bg-gray-100 px-2 md:px-4 py-3 space-y-7 md:space-y-5 rounded">
                <h2 className="text-lg font-semibold">
                    <Skeleton height="28px" />
                </h2>

                {/* Tags */}
                <section className="flex flex-wrap gap-x-4 gap-y-3">
                    <section className="text-xs rounded-3xl  w-[90px] h-[34px]">
                        {/* {tag} */} <Skeleton height="100%" />
                    </section>
                    <section className="text-xs rounded-3xl  w-[90px] h-[34px]">
                        {/* {tag} */} <Skeleton height="100%" />
                    </section>
                    <section className="text-xs rounded-3xl  w-[90px] h-[34px]">
                        {/* {tag} */} <Skeleton height="100%" />
                    </section>
                </section>

                {/* Bottom Sec */}
                <section className="flex flex-col lg:flex-row gap-y-4 lg:items-center justify-between">
                    {/* Question Statistics */}
                    <div className="flex items-center gap-x-7">
                        <div className="h-[16px] w-[60px]">
                            <Skeleton height="100%" />
                        </div>

                        <div className="h-[16px] w-[60px]">
                            <Skeleton height="100%" />
                        </div>

                        <div className="h-[16px] w-[60px]">
                            <Skeleton height="100%" />
                        </div>
                    </div>

                    {/* User Info */}
                    <div className="flex gap-x-2 items-center flex-wrap">
                        <div className="flex items-center  gap-x-2">
                            <div className="w-[20px] h-[20px] rounded-full">
                                <Skeleton circle height="100%" />
                            </div>
                            <p className="font-semibold text-sm w-[120px] h-[20px]">
                                {/* {user.name} */} <Skeleton height="100%" />
                            </p>
                        </div>

                        <div className="h-[20px] w-[1px]">
                            <Skeleton height="100%" />
                        </div>

                        <p className="text-xs h-[20px] w-[95px]">
                            {/* asked {moment(new Date(createdAt)).fromNow()}{" "} */}{" "}
                            <Skeleton height="100%" />
                        </p>
                    </div>
                </section>
            </div>
        </SkeletonTheme>
    );
};

export const DescSkeletonLoader = () => {
    return (
        <SkeletonTheme baseColor="#c6c8cc">
            <div className="bg-white p-5 rounded space-y-7">
                <section className="flex flex-col md:flex-row justify-between items-start gap-y-5 md:items-center flex-wrap">
                    {/* User Info */}
                    <div className="flex items-center gap-x-2">
                        <div className="flex items-center  gap-x-2">
                            <div className="w-[20px] h-[20px] rounded-full">
                                <Skeleton circle height="100%" />
                            </div>
                            <p className="font-semibold text-sm w-[170px] h-[20px]">
                                {/* {user.name} */} <Skeleton height="100%" />
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-x-7">
                        {/* Upvote */}
                        <div className="w-[55px] h-[24px]">
                            <Skeleton height="100%" />
                        </div>

                        {/* Downvote */}
                        <div className="w-[55px] h-[24px]">
                            <Skeleton height="100%" />
                        </div>

                        {/* Bookmarks */}
                        <div className="w-[55px] h-[24px]">
                            <Skeleton height="100%" />
                        </div>
                    </div>
                </section>

                <h2 className="text-lg font-semibold">
                    <Skeleton height="32px" />
                </h2>

                <div className="flex items-center gap-x-7">
                    <div className="h-[16px] w-[110px]">
                        <Skeleton height="100%" />
                    </div>

                    <div className="h-[16px] w-[80px]">
                        <Skeleton height="100%" />
                    </div>

                    <div className="h-[16px] w-[80px]">
                        <Skeleton height="100%" />
                    </div>
                </div>

                <div>
                    <div className="h-[0.1px] mb-6">
                        <Skeleton height="100%" />
                    </div>

                    <div className="space-y-1">
                        {[1, 2, 3, 4, 5].map((el) => (
                            <p className="h-[22px]" key={el}>
                                <Skeleton height="100%" />
                            </p>
                        ))}
                    </div>

                    <div className="h-[0.1px] mb-6">
                        <Skeleton height="100%" />
                    </div>
                </div>

                <div className="flex items-center justify-between py-8">
                    {/* Total number of answers */}
                    <h2 className="text-xl font-semibold text-blue-500 h-[40px] w-[150px]">
                        {/* {answers.length} Answers */}
                        <Skeleton height="100%" />
                    </h2>

                    {/* Answer filtering options */}
                    <div className="w-[150px] h-[40px]">
                        <Skeleton height="100%" />
                    </div>
                </div>

                {/* Answer skeleton */}
                <div className="bg-white p-5 rounded space-y-7">
                    <div>
                        <section className="flex flex-col md:flex-row justify-between items-start gap-y-5 md:items-center flex-wrap">
                            {/* User Info */}
                            <div className="flex items-center gap-x-2">
                                <div className="flex items-center  gap-x-2">
                                    <div className="w-[20px] h-[20px] rounded-full">
                                        <Skeleton circle height="100%" />
                                    </div>
                                    <p className="font-semibold text-sm w-[170px] h-[20px]">
                                        {/* {user.name} */} <Skeleton height="100%" />
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-x-7">
                                {/* Upvote */}
                                <div className="w-[55px] h-[24px]">
                                    <Skeleton height="100%" />
                                </div>

                                {/* Downvote */}
                                <div className="w-[55px] h-[24px]">
                                    <Skeleton height="100%" />
                                </div>

                                {/* Bookmarks */}
                                <div className="w-[55px] h-[24px]">
                                    <Skeleton height="100%" />
                                </div>
                            </div>
                        </section>

                        <div className="h-[16px] w-[110px] mt-2 ml-7">
                            <Skeleton height="100%" />
                        </div>
                    </div>

                    <div className="space-y-1">
                        {[1, 2, 3, 4, 5].map((el) => (
                            <p className="h-[22px]" key={el}>
                                <Skeleton height="100%" />
                            </p>
                        ))}
                    </div>

                    <div className="h-[0.1px]">
                        <Skeleton height="100%" />
                    </div>
                </div>
            </div>
        </SkeletonTheme>
    );
};

export const UserProfileLoader = () => {
    return (
        <SkeletonTheme baseColor="#c6c8cc">
            <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3 relative">
                <div className="flex flex-col gap-y-5 lg:flex-row gap-x-7">
                    {/* General Info */}
                    <div className="flex flex-col gap-x-3 gap-y-4 lg:flex-row w-full lg:w-[60%]">
                        {/* User Img */}
                        <div className="h-24 w-24 rounded-full ">
                            <Skeleton circle height="100%" />
                        </div>

                        {/* Info */}
                        <div className="flex-1 space-y-3">
                            <div className="h-[40px]">
                                <Skeleton height="100%" />
                            </div>

                            <div className="h-[60px]">
                                <Skeleton height="100%" />
                            </div>

                            <div className="h-[90px]">
                                <Skeleton height="100%" />
                            </div>
                        </div>
                    </div>

                    {/* Skills and Social Account Links */}
                    <div className="flex-1">
                        <div className="mt-4">
                            <div className="h-[40px]">
                                <Skeleton height="100%" />
                            </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-3">
                            <div className="h-[40px] w-[100px]">
                                <Skeleton height="100%" />
                            </div>
                            <div className="h-[40px] w-[100px]">
                                <Skeleton height="100%" />
                            </div>
                            <div className="h-[40px] w-[100px]">
                                <Skeleton height="100%" />
                            </div>
                            <div className="h-[40px] w-[100px]">
                                <Skeleton height="100%" />
                            </div>
                            <div className="h-[40px] w-[100px]">
                                <Skeleton height="100%" />
                            </div>
                            <div className="h-[40px] w-[100px]">
                                <Skeleton height="100%" />
                            </div>
                            <div className="h-[40px] w-[100px]">
                                <Skeleton height="100%" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="mt-8">
                    <Tabs value="Questions" className="w-[100%] hidden md:block">
                        <TabsHeader>
                            <Tab className="cursor-pointer" value="Questions">
                                <div className="flex items-center gap-2">
                                    <BsQuestionCircle className="w-6 h-6" />
                                    <span>Questions</span>
                                </div>
                            </Tab>
                            <Tab className="cursor-pointer" value="Answers">
                                <div className="flex items-center gap-2">
                                    <MdOutlineQuestionAnswer className="w-6 h-6" />
                                    <span>Answers</span>
                                </div>
                            </Tab>
                            <Tab className="cursor-pointer" value="Posts">
                                <div className="flex items-center gap-2">
                                    <MdOutlineArticle className="w-6 h-6" />
                                    <span>Posts</span>
                                </div>
                            </Tab>
                            <Tab className="cursor-pointer" value="Events">
                                <div className="flex items-center gap-2">
                                    <MdEvent className="w-6 h-6" />
                                    <span>Events</span>
                                </div>
                            </Tab>
                            <Tab className="cursor-pointer" value="Tags">
                                <div className="flex items-center gap-2">
                                    <FaTags className="w-6 h-6" />
                                    <span>Tags</span>
                                </div>
                            </Tab>
                        </TabsHeader>

                        <TabsBody>
                            <TabPanel value="Questions">
                                <div className="space-y-5 mt-5">
                                    <QSkeletonLoader />
                                    <QSkeletonLoader />
                                </div>
                            </TabPanel>
                        </TabsBody>
                    </Tabs>
                </div>
            </div>
        </SkeletonTheme>
    );
};

export const EventCardLoader = () => {
    return (
        <SkeletonTheme baseColor="#c6c8cc">
            <div className="flex flex-col lg:flex-row gap-x-10 border  border-gray-300">
                <div className="flex flex-col lg:flex-row  gap-x-10 flex-1 pb-3 pt-1 px-2">
                    {/* Image */}
                    <div className="flex items-center justify-center md:justify-start mb-4 lg:mb-0">
                        <div className="h-[200px] w-full lg:w-[200px]">
                            <Skeleton height="100%" />
                        </div>
                    </div>

                    {/* Title */}
                    <div className="w-full">
                        <div className="h-[40px]">
                            <Skeleton height="100%" />
                        </div>

                        <div className="flex flex-col md:flex-row lg:items-center gap-x-10  md:text-sm">
                            <div className="h-[30px] w-full mt-4">
                                <Skeleton height="100%" />
                            </div>

                            <div className="h-[30px] w-full mt-4">
                                <Skeleton height="100%" />
                            </div>

                            <div className="h-[30px] w-full mt-4">
                                <Skeleton height="100%" />
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row lg:items-center gap-x-10  md:text-sm">
                            <div className="h-[30px] w-full mt-4">
                                <Skeleton height="100%" />
                            </div>

                            <div className="h-[30px] w-full mt-4">
                                <Skeleton height="100%" />
                            </div>

                            <div className="h-[30px] w-full mt-4">
                                <Skeleton height="100%" />
                            </div>
                        </div>

                        <div className="w-[100px] h-[32px] mt-8">
                            <Skeleton height="100%" />
                        </div>
                    </div>
                </div>

                <div className="w-full lg:w-[28%] lg:border-l border-gray-300 pt-3 px-4 space-y-4">
                    <div className="h-[25px]">
                        <Skeleton height="100%" />
                    </div>
                    <div className="h-[25px]">
                        <Skeleton height="100%" />
                    </div>
                    <div className="h-[25px]">
                        <Skeleton height="100%" />
                    </div>
                    <div className="h-[25px]">
                        <Skeleton height="100%" />
                    </div>
                </div>
            </div>
        </SkeletonTheme>
    );
};

export const PostCardLoader = () => {
    return (
        <SkeletonTheme baseColor="#c6c8cc">
            <div className="border rounded-md py-4 px-5 space-y-5">
                <div className="flex items-center gap-x-3">
                    {/* Image */}
                    <div alt="" className="w-16 h-16 rounded-full">
                        <Skeleton height="100%" circle />
                    </div>

                    {/* Name and Post Date */}
                    <div>
                        <div alt="" className="w-[100px] lg:w-72 h-10">
                            <Skeleton height="100%" />
                        </div>
                    </div>
                </div>
                <div className="flex flex-col md:flex-row gap-x-4 justify-between">
                    <div className="space-y-3 md:w-[60%] lg:w-[70%]">
                        {/* title */}

                        <div className="h-[28px]">
                            <Skeleton height="100%" />
                        </div>

                        {/* Explanation */}
                        <div className="h-[120px]">
                            <Skeleton height="100%" />
                        </div>
                    </div>

                    {/* Cover Image */}
                    <div className="mt-4 md:mt-0 h-[170px] w-full md:w-[250px]">
                        <Skeleton height="100%" />
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-between items-center">
                    <div className="h-[25px] w-[100px]">
                        <Skeleton height="100%" />
                    </div>
                    <div className="h-[25px] w-[50px]">
                        <Skeleton height="100%" />
                    </div>
                </div>
            </div>
        </SkeletonTheme>
    );
};

export const TrendingArticlesLoader = () => {
    return (
        <SkeletonTheme baseColor="#c6c8cc">
            <div>
                <p className="h-[40px]">
                    <Skeleton height="100%" />
                </p>
            </div>
        </SkeletonTheme>
    );
};

export const PostDetailsLoader = () => {
    return (
        <SkeletonTheme baseColor="#c6c8cc">
            <div className="w-full lg:w-[75%] m-auto mt-8">
                <Skeleton height="32px" />

                <div className="flex items-center gap-x-3 mt-5">
                    {/* Image */}
                    <div className="w-16 h-16 rounded-full">
                        <Skeleton height="100%" circle />
                    </div>

                    {/* Name and Post Date */}
                    <div className="w-[200px]">
                        <Skeleton height="30px" />
                        <Skeleton height="20px" />
                    </div>
                </div>

                <div className="border-b border-t flex justify-between items-center py-3 mt-5 pb-4">
                    <div className="flex gap-x-5 items-center">
                        <div className="h-[30px] w-[60px]">
                            <Skeleton height="100%" />
                        </div>

                        <div className="h-[30px] w-[60px]">
                            <Skeleton height="100%" />
                        </div>
                    </div>

                    <div className="flex items-center justify-center">
                        <div className="h-[30px] w-[60px]">
                            <Skeleton height="100%" />
                        </div>
                    </div>
                </div>

                <div className="h-[350px] mt-8">
                    <Skeleton height="100%" />
                </div>
            </div>
        </SkeletonTheme>
    );
};

export const JobCardLoader = () => {
    return (
        <SkeletonTheme baseColor="#c6c8cc">
            <div className="border py-4 px-3">
                <div className="flex gap-x-5">
                    <div className="flex-1">
                        <div className="h-[40px]">
                            <Skeleton height="100%" />
                        </div>
                        <div className="h-[20px] mt-2 w-[100px]">
                            <Skeleton height="100%" />
                        </div>

                        <div className="h-[100px] my-5">
                            <Skeleton height="100%" />
                        </div>

                        <div className="flex md:items-center flex-col md:flex-row gap-4 justify-between mt-4 md:mt-0 ">
                            <div className="flex items-center gap-x-5 h-[40px] ">
                                <div className="w-full md:w-[35%] h-full">
                                    <Skeleton height="100%" />
                                </div>

                                <div className="w-full md:w-[35%] h-full">
                                    <Skeleton height="100%" />
                                </div>
                            </div>

                            <div className="md:w-[23%] h-[40px]">
                                <Skeleton height="100%" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </SkeletonTheme>
    );
};
