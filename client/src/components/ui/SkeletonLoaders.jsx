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
