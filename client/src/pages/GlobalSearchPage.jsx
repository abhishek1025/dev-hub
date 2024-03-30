import { Chip, Typography } from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { GoTag } from "react-icons/go";
import { Link, useSearchParams } from "react-router-dom";
import { v4 as uuid } from "uuid";
import { getRequest, useDebounce } from "../utils";
import ThreeDotsLoaderForTabs from "../components/ui/ThreeDotsLoaderForTabs";
import NoDataComponent from "../components/ui/NoDataComponent";

const GlobalSearchPage = () => {
    const SEARCH_TYPES = {
        QUESTION: "question",
        POST: "post",
        ANSWER: "answer",
        USER: "user",
    };

    const [searchParams, setSearchParams] = useSearchParams();
    const [type, setType] = useState(searchParams.get("type") || "");

    const searchText = searchParams.get("q") || "";

    const debouncedSearchText = useDebounce(searchText);

    const handleQuerySearchType = (_type) => () => {
        if (type === _type) {
            setType("");
            return;
        }

        setType(_type);
    };

    useEffect(() => {
        if (type) {
            setSearchParams({
                q: searchText,
                type: type,
            });
        }
    }, [searchText, setSearchParams, type]);

    const { data: searchResults = {}, isLoading } = useQuery({
        queryKey: [debouncedSearchText, type, "Global Search"],
        queryFn: async ({ queryKey }) => {
            const res = await getRequest({
                endpoint: `/search?q=${queryKey[0]}&type=${queryKey[1]}`,
            });

            return res.data || {};
        },
    });

    return (
        <div className="bg-white rounded-lg py-4">
            <div className="px-5">
                <div className="p-4 flex gap-x-4">
                    <p>Type:</p>
                    <div className="flex gap-x-3">
                        <Chip
                            variant={type === SEARCH_TYPES.USER ? "filled" : "ghost"}
                            value={SEARCH_TYPES.USER}
                            className="inline-flex cursor-pointer"
                            onClick={handleQuerySearchType(SEARCH_TYPES.USER)}
                            color="blue"
                        />

                        <Chip
                            variant={type === SEARCH_TYPES.QUESTION ? "filled" : "ghost"}
                            value={SEARCH_TYPES.QUESTION}
                            className="inline-flex cursor-pointer"
                            onClick={handleQuerySearchType(SEARCH_TYPES.QUESTION)}
                            color="blue"
                        />

                        <Chip
                            variant={type === SEARCH_TYPES.ANSWER ? "filled" : "ghost"}
                            value={SEARCH_TYPES.ANSWER}
                            className="inline-flex cursor-pointer"
                            onClick={handleQuerySearchType(SEARCH_TYPES.ANSWER)}
                            color="blue"
                        />
                        <Chip
                            variant={type === SEARCH_TYPES.POST ? "filled" : "ghost"}
                            value={SEARCH_TYPES.POST}
                            className="inline-flex cursor-pointer"
                            onClick={handleQuerySearchType(SEARCH_TYPES.POST)}
                            color="blue"
                        />
                    </div>
                </div>
                <hr />
                <Typography variant="h5" className="mt-5">
                    Top Match
                </Typography>
            </div>
            {isLoading && (
                <div className="h-[400px]">
                    <ThreeDotsLoaderForTabs />
                    <p className="text-center -mt-20 font-bold text-xl">
                        Browsing the whole database..
                    </p>
                </div>
            )}

            {searchResults?.length === 0 && (
                <NoDataComponent message="No results found" />
            )}
            <div className="mt-5">
                {searchResults?.question?.map(({ _id, questionTitle }) => (
                    <SearchResultCard
                        id={_id}
                        text={questionTitle}
                        type="Question"
                        key={uuid()}
                    />
                ))}

                {searchResults?.user?.map(({ _id, name }) => (
                    <SearchResultCard id={_id} text={name} key={uuid()} type="User" />
                ))}

                {searchResults?.answer?.map(({ question }) => (
                    <SearchResultCard
                        id={question}
                        text={`Answer containing ${searchText}`}
                        type="Answer"
                        key={uuid()}
                    />
                ))}

                {searchResults?.post?.map(({ _id, title }) => (
                    <SearchResultCard id={_id} text={title} key={uuid()} type="Post" />
                ))}
            </div>
        </div>
    );
};

export default GlobalSearchPage;

const SearchResultCard = ({ id, text, type }) => {
    const path = {
        question: `/questions/${id}`,
        post: `/posts/${id}`,
        answer: `/questions/${id}`,
        user: `/profile/${id}`,
    };

    return (
        <Link to={path[type.toLowerCase()]}>
            <div className="flex gap-x-4 border-b py-3 px-5 mx-2 rounded hover:bg-gray-200">
                <GoTag size={20} className="mt-2" />

                <div>
                    <p className="line-clamp-1">{text}</p>

                    <p className="text-sm font-bold text-blue-gray-400">{type}</p>
                </div>
            </div>
        </Link>
    );
};
