import React, { useState } from "react";
import { getRequest } from "../../utils";
import { NoDataComponent, ThreeDotsLoaderForTabs } from "../ui";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { EventCard } from "../cards";
import { v4 as uuid } from "uuid";
import { Button, Typography } from "@material-tailwind/react";

const EventsTab = () => {
    const { userID } = useParams();
    const [page, setPage] = useState(1);
    const LIMIT = 4;

    const { data: events, isLoading } = useQuery({
        queryKey: [page, "events", userID],
        queryFn: async ({ queryKey }) => {
            const res = await getRequest({
                endpoint: `/events/user/${userID}?limit=${LIMIT}&page=${queryKey[0]}`,
            });

            return res?.data || [];
        },
    });

    return (
        <div>
            {/* Loader */}
            {isLoading && <ThreeDotsLoaderForTabs />}

            {/* Display Image if there is no events posted by user */}
            {events?.length === 0 && (
                <NoDataComponent message="No Events found" imgWidth="md:w-[25%]" />
            )}

            {/* Answers Printing */}
            <div className="space-y-8">
                {events?.map((event) => (
                    <EventCard event={event} key={uuid()} />
                ))}
            </div>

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
            )}
        </div>
    );
};

export default EventsTab;
