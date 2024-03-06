import { Link } from "react-router-dom";
import {
    ButtonWithHoverEffect,
    Loader,
    PageTitle,
    PaginationButton,
    PostCard,
    PostCardLoader,
    TrendingArticlesLoader,
} from "../../components";
import { FiPlus } from "react-icons/fi";
import { useQuery } from "@tanstack/react-query";
import { getRequest, useUserAuthContext } from "../../utils";
import { Option, Select, Typography } from "@material-tailwind/react";
import { useState } from "react";

const Posts = () => {
    const { currentUser } = useUserAuthContext();
    const [page, setPage] = useState(1);
    const LIMIT = 5;

    const { data: posts, isLoading } = useQuery({
        queryKey: [page, currentUser?._id, "posts"],
        queryFn: async ({ queryKey }) => {
            if (!currentUser?._id) {
                return [];
            }

            const res = await getRequest({
                endpoint: `/posts/user/${currentUser?._id}/following-mentor?page=${queryKey[0]}&limit=${LIMIT}`,
            });

            return res?.data || [];
        },
    });

    if (isLoading) {
        return (
            <div className="flex gap-x-12">
                <div className="flex-1 px-2 md:px-5 py-5 md:p-5 bg-white space-y-7 rounded-lg">
                    <section className="flex items-center justify-between">
                        <PageTitle title="Posts" />

                        <Link to="new">
                            <ButtonWithHoverEffect
                                className="px-7 rounded-3xl gap-x-2"
                                type="button"
                            >
                                <FiPlus /> NEW
                            </ButtonWithHoverEffect>
                        </Link>
                    </section>
                    <PostCardLoader />
                    <PostCardLoader />
                </div>

                <div className="w-[30%] bg-white hidden lg:block p-6 rounded-lg">
                    <div className="flex items-center justify-between">
                        <Typography variant="h6">Trending Articles</Typography>

                        <div>
                            <select className="border border-black outline-none rounded w-32 py-1 px-2 cursor-pointer">
                                <option value="all">All</option>
                                <option value="week">This Week</option>
                                <option value="month">This Month</option>
                                <option value="year">This Year</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-5 mt-8">
                        <TrendingArticlesLoader />
                        <TrendingArticlesLoader />
                        <TrendingArticlesLoader />
                        <TrendingArticlesLoader />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex gap-x-12">
            <div className="flex-1 px-2 md:px-5 py-5 md:p-5 bg-white space-y-7 rounded-lg">
                <section className="flex items-center justify-between">
                    <PageTitle title="Posts" />

                    <Link to="new">
                        <ButtonWithHoverEffect
                            className="px-7 rounded-3xl gap-x-2"
                            type="button"
                        >
                            <FiPlus /> NEW
                        </ButtonWithHoverEffect>
                    </Link>
                </section>

                {posts?.map((post) => {
                    return <PostCard key={post._id} post={post} />;
                })}

                <PaginationButton
                    limit={LIMIT}
                    page={page}
                    setPage={setPage}
                    length={posts?.length}
                />
            </div>

            <div className="w-[30%] bg-white hidden lg:block p-6 rounded-lg">
                <div className="flex items-center justify-between">
                    <Typography variant="h6">Trending Articles</Typography>

                    <div>
                        <select className="border border-black outline-none rounded w-32 py-1 px-2 cursor-pointer">
                            <option value="all">All</option>
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                            <option value="year">This Year</option>
                        </select>
                    </div>
                </div>

                <div className="mt-8">
                    <p className="font-semibold line-clamp-2">
                        From Job Hunting Hell to Junior Software Engineer From Job Hunting
                        From Job Hunting Hell to Junior Software Engineer Hell to Junior
                        Software Engineer
                    </p>

                    <div className="mt-2 text-sm text-gray-700">
                        <span>Trecia Kat </span> <span className="mx-2">·</span>
                        <span>4.4K reads</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Posts;
