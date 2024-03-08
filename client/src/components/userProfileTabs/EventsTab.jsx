import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { v4 as uuid } from "uuid";
import { getRequest } from "../../utils";
import { EventCard } from "../cards";
import { NoDataComponent, PaginationButton, ThreeDotsLoaderForTabs } from "../ui";

const EventsTab = () => {
    const { userID } = useParams();
    const [page, setPage] = useState(1);
    const LIMIT = 4;

    const {
        data: events,
        isLoading,
        refetch,
    } = useQuery({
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
                    <EventCard event={event} key={uuid()} refetch={refetch} />
                ))}
            </div>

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

export default EventsTab;
