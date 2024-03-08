import { Input } from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FaSearch } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import NoDataImage from "../../assets/images/NoDataImage.png";
import {
    ButtonWithHoverEffect,
    EventCard,
    EventCardLoader,
    PageTitle,
    PaginationButton,
} from "../../components";
import {
    getRequest,
    showUnauthorizedAccessToast,
    useDebounce,
    useUserAuthContext,
} from "../../utils";

const Events = () => {
    const [searchText, setSearchText] = useState("");
    const debouncedSearchTextValue = useDebounce(searchText, 1000);
    const [page, setPage] = useState(1);
    const LIMIT = 5;
    const { currentUser } = useUserAuthContext();
    const navigate = useNavigate();

    const { data: events, isLoading } = useQuery({
        queryKey: [debouncedSearchTextValue, page, "events"],
        queryFn: async ({ queryKey }) => {
            const res = await getRequest({
                endpoint: `/events?search=${queryKey[0]}&page=${queryKey[1]}&limit=${LIMIT}`,
            });

            return res?.data || [];
        },
    });

    if (isLoading) {
        return (
            <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3">
                <div className="flex flex-col md:flex-row items-center justify-between gap-y-4 md:gap-y-0">
                    <div>
                        <PageTitle title="Events" />
                    </div>

                    <div className="flex flex-col md:flex-row items-center gap-x-4 gap-y-4 md:gap-y-0 w-full md:w-auto">
                        {/* SearchBox */}
                        <div className="w-full lg:w-[300px]">
                            <Input
                                type="text"
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                icon={<FaSearch />}
                                label="Search Events"
                                className="w-full"
                            />
                        </div>

                        {/* Button */}
                        <div className="w-full md:w-auto">
                            <Link to="/events/new">
                                <ButtonWithHoverEffect
                                    className="px-7 rounded-3xl text-sm w-full md:w-40"
                                    type="button"
                                >
                                    Post an event
                                </ButtonWithHoverEffect>
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="py-6 space-y-7">
                    <EventCardLoader />
                    <EventCardLoader />
                    <EventCardLoader />
                    <EventCardLoader />
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3">
            <div className="flex flex-col md:flex-row items-center justify-between gap-y-4 md:gap-y-0">
                <div>
                    <PageTitle title="Events" />
                </div>

                <div className="flex flex-col md:flex-row items-center gap-x-4 gap-y-4 md:gap-y-0 w-full md:w-auto">
                    {/* SearchBox */}
                    <div className="w-full lg:w-[300px]">
                        <Input
                            type="text"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            icon={<FaSearch />}
                            label="Search Events"
                            className="w-full"
                        />
                    </div>

                    {/* Button */}
                    <div className="w-full md:w-auto">
                        <ButtonWithHoverEffect
                            className="px-7 rounded-3xl text-sm w-full md:w-40"
                            type="button"
                            onClick={showUnauthorizedAccessToast({
                                navigate,
                                currentUser,
                                path: "new",
                            })}
                        >
                            Post an event
                        </ButtonWithHoverEffect>
                    </div>
                </div>
            </div>

            <div className="py-6 space-y-7">
                {/* Event Cards */}
                {events &&
                    events.map((event) => <EventCard event={event} key={event._id} />)}
            </div>

            {events.length === 0 && (
                <div className="flex flex-col items-center gap-y-6 pb-14">
                    <img src={NoDataImage} alt="Image" className="w-[35%]" />

                    <h2 className="text-lg font-bold text-center">NO EVENTS FOUND</h2>
                </div>
            )}

            {/* Pagination buttons */}
            <PaginationButton
                length={events?.length}
                limit={LIMIT}
                page={page}
                setPage={setPage}
            />
        </div>
    );
};

export default Events;
