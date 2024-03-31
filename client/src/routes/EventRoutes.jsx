import { Route, Routes } from "react-router-dom";
import { AuthorizeRoute } from "../components";
import { Events } from "../pages";
import { EventForm } from "../components";

const EventRoutes = ({ currentUser }) => {
    return (
        <Routes>
            <Route index element={<Events />} />
            <Route
                path="new"
                element={
                    <AuthorizeRoute
                        pathToNavigateIfNotAuthorized="/events"
                        notAllowedRoles={["user"]}
                    >
                        <EventForm />
                    </AuthorizeRoute>
                }
            />
            <Route
                path="edit/:eventID"
                element={
                    <AuthorizeRoute
                        pathToNavigateIfNotAuthorized={`/profile/${currentUser?._id}?tab=Events`}
                        notAllowedRoles={["user"]}
                    >
                        <EventForm />
                    </AuthorizeRoute>
                }
            />
        </Routes>
    );
};

export default EventRoutes;
