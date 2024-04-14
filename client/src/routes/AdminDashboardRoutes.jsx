import { Route, Routes } from "react-router-dom";
import { AuthorizeRoute, DashboardLayout, PostAnnouncementForm } from "../components";
import { Announcements, ChangePasswordPage, Dashboard, ErrorLogs, Users } from "../pages";
import AdminProfile from "../pages/dashboard/AdminProfile";

const AdminDashboardRoutes = () => {
    return (
        <Routes>
            <Route
                element={
                    <AuthorizeRoute
                        notAllowedRoles={["user", "mentor"]}
                        pathToNavigateIfNotAuthorized="/"
                    >
                        <DashboardLayout />
                    </AuthorizeRoute>
                }
            >
                <Route index element={<Dashboard />} />
                <Route path="change-password" element={<ChangePasswordPage />} />
                <Route path="users" element={<Users />} />
                <Route path="error-logs" element={<ErrorLogs />} />

                <Route path="announcements">
                    <Route index element={<Announcements />} />
                    <Route path="new" element={<PostAnnouncementForm />} />
                </Route>

                <Route path="profile" element={<AdminProfile />} />
            </Route>
        </Routes>
    );
};

export default AdminDashboardRoutes;
