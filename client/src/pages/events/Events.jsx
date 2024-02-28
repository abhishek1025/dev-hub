import { Link } from "react-router-dom";
import {
    ButtonWithHoverEffect,
    EventCard,
    EventCardLoader,
    Loader,
    PageTitle,
} from "../../components";
import { useState } from "react";
import { getRequest, useDebounce } from "../../utils";
import { Button, Input, Typography } from "@material-tailwind/react";
import { FaSearch } from "react-icons/fa";
import { useQuery } from "@tanstack/react-query";
import NoDataImage from "../../assets/images/NoDataImage.png";

const Events = () => {
    const [searchText, setSearchText] = useState("");
    const debouncedSearchTextValue = useDebounce(searchText, 1000);
    const [page, setPage] = useState(1);
    const LIMIT = 5;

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
            {((page === 1 && events?.length === LIMIT) || page !== 1) && (
                <div className="flex items-center justify-between py-8">
                    <Typography
                        variant="paragraph"
                        color="blue-gray"
                        className="font-semibold"
                    >
                        Page {page}
                    </Typography>
                    <div className="flex gap-2">
                        <div className="flex gap-2">
                            <Button
                                variant="outlined"
                                type="button"
                                size="sm"
                                onClick={() =>
                                    page !== 1 && setPage((prevPage) => prevPage - 1)
                                }
                                disabled={page === 1}
                            >
                                Previous
                            </Button>

                            <Button
                                type="button"
                                variant="outlined"
                                size="sm"
                                onClick={() =>
                                    events?.length === LIMIT &&
                                    setPage((prevPage) => prevPage + 1)
                                }
                                disabled={events?.length !== LIMIT}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Events;
