import { Button, Input } from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { FaSearch } from "react-icons/fa";
import { useNavigate, useSearchParams } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import NO_QUESTIONS_IMG from "../assets/images/No_Questions.png";
import {
    PageTitle,
    PaginationButton,
    PostCard,
    PostCardLoader,
    QSkeletonLoader,
    QuestionCard,
} from "../components";
import { getRequest, useDebounce, useUserAuthContext } from "../utils";

const Bookmarks = () => {
    const tabValues = {
        questions: "Question",
        posts: "Post",
    };

    const [page, setPage] = useState(1);
    const [searchText, setSearchText] = useState("");
    const debouncedSearchTextValue = useDebounce(searchText, 1000);
    const [searchParams, setSearchParams] = useSearchParams("");
    const tab = tabValues[searchParams.get("tab")] || tabValues.questions;

    const navigate = useNavigate();

    const { currentUser } = useUserAuthContext();
    const LIMIT = 10;

    const {
        data: bookmarks,
        isLoading,
        refetch: refetchBookmarks,
    } = useQuery({
        queryKey: [currentUser?._id, page, debouncedSearchTextValue, tab, "Bookmarks"],

        queryFn: async ({ queryKey }) => {
            const [userID, _page, searchText, _tab] = queryKey;
            const res = await getRequest({
                endpoint: `/bookmarks/user/${userID}?page=${_page}&search=${searchText}&bookmarkType=${_tab}`,
            });

            return res.data || [];
        },
        enabled: !!currentUser,
    });

    useEffect(() => {
        setPage(1);
    }, [debouncedSearchTextValue]);

    const handleSearchParams = (params) => () => {
        if (tab && tab === params) {
            navigate("/bookmarks");
        } else {
            navigate(`?tab=${params}`);
        }
        setPage(1);
    };

    if (isLoading || !currentUser) {
        return (
            <div className="px-2 md:px-5 py-5 md:py-3 bg-white">
                <div className="flex items-center justify-between pb-4">
                    {/* <h1 className="text-center md:text-left text-3xl font-bold mb-5 mt-3"></h1> */}

                    <PageTitle
                        title="Bookmarks"
                        className="text-center md:text-left mb-5 mt-3"
                    />

                    {/* SearchBox */}
                    <div className="w-[30%]">
                        <Input
                            type="text"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            icon={<FaSearch />}
                            label="Search Questions"
                        />
                    </div>
                </div>

                <div className="mb-6 space-x-5">
                    <Button
                        color="black"
                        variant={`${tab === tabValues.questions ? "filled" : "outlined"}`}
                        className="border border-black"
                        size="sm"
                        onClick={handleSearchParams(tabValues.questions)}
                    >
                        Questions
                    </Button>
                    <Button
                        color="black"
                        variant={`${tab === tabValues.posts ? "filled" : "outlined"}`}
                        className="border border-black"
                        size="sm"
                        onClick={handleSearchParams(tabValues.posts)}
                    >
                        Posts
                    </Button>
                </div>

                <div className="space-y-7">
                    {tab === tabValues.posts ? (
                        <>
                            <PostCardLoader />
                            <PostCardLoader />
                            <PostCardLoader />
                        </>
                    ) : (
                        <>
                            <QSkeletonLoader />
                            <QSkeletonLoader />
                            <QSkeletonLoader />
                        </>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="px-2 md:px-5 py-5 md:py-3 bg-white">
            <div className="flex flex-col md:flex-row items-center justify-between pb-8 md:pb-5">
                <PageTitle
                    title="Bookmarks"
                    className="text-center md:text-left mb-5 mt-3"
                />

                {/* SearchBox */}
                <div className="w-full md:w-[30%]">
                    <Input
                        type="text"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        icon={<FaSearch />}
                        label="Search Questions"
                    />
                </div>
            </div>

            <div className="mb-6 space-x-5">
                <Button
                    color="black"
                    variant={`${tab === tabValues.questions ? "filled" : "outlined"}`}
                    className="border border-black"
                    size="sm"
                    onClick={handleSearchParams("questions")}
                >
                    Questions
                </Button>
                <Button
                    color="black"
                    variant={`${tab === tabValues.posts ? "filled" : "outlined"}`}
                    className="border border-black"
                    size="sm"
                    onClick={handleSearchParams("posts")}
                >
                    Posts
                </Button>
            </div>

            <div className="space-y-7">
                {tab === tabValues.questions &&
                    bookmarks?.map((bookmark) => (
                        <QuestionCard
                            question={bookmark.doc}
                            key={uuidv4()}
                            refetchBookmarks={refetchBookmarks}
                        />
                    ))}

                {tab === tabValues.posts &&
                    bookmarks?.map((bookmark) => (
                        <PostCard
                            post={bookmark.doc}
                            key={uuidv4()}
                            refetchBookmarks={refetchBookmarks}
                        />
                    ))}
            </div>

            {bookmarks.length === 0 && (
                <div className="flex flex-col items-center gap-y-6 pb-14">
                    <img src={NO_QUESTIONS_IMG} alt="Image" className="w-[35%]" />

                    <h2 className="text-lg font-bold text-center">
                        NO ITEMS FOUND IN YOUR COLLECTIONS
                    </h2>
                </div>
            )}

            {/* Pagination buttons */}
            <PaginationButton
                length={bookmarks?.length}
                limit={LIMIT}
                page={page}
                setPage={setPage}
            />
        </div>
    );
};

export default Bookmarks;
