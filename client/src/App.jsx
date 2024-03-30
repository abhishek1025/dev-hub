import { Route, Routes } from "react-router-dom";
import "./App.scss";

import {
    Announcements,
    AskQuestion,
    AuthenticationPage,
    Bookmarks,
    ChangePasswordPage,
    Dashboard,
    DeveloperDirectory,
    EditProfilePage,
    EmailVerificationPage,
    ErrorLogs,
    Events,
    ForgotPasswordPage,
    GlobalSearchPage,
    HomePage,
    Jobs,
    PageNotFound,
    PostDetails,
    PostForm,
    Posts,
    QuestionSummary,
    UserOnboarding,
    UserProfile,
    Users,
} from "./pages";

import {
    AppLayout,
    AuthorizeRoute,
    DashboardLayout,
    EventForm,
    ProtectedRoutes,
} from "./components";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useUserAuthContext } from "./utils";
import AdminProfile from "./pages/dashboard/AdminProfile";

function App() {
    const { currentUser } = useUserAuthContext();

    return (
        <>
            <ToastContainer position="bottom-right" />
            <Routes>
                <Route path="authentication" element={<AuthenticationPage />} />
                <Route path="verification" element={<EmailVerificationPage />} />
                <Route path="forgot-password" element={<ForgotPasswordPage />} />

                <Route path="/" element={<AppLayout />}>
                    {/* Public routes */}
                    <Route index element={<HomePage />} />
                    <Route path="questions/:questionID" element={<QuestionSummary />} />
                    <Route path="jobs" element={<Jobs />} />

                    <Route path="community" element={<DeveloperDirectory />} />

                    {/* Private Routes */}
                    <Route element={<ProtectedRoutes />}>

                        <Route path="/search" element={<GlobalSearchPage />} />

                        <Route path="change-password" element={<ChangePasswordPage />} />

                        <Route path="onboarding" element={<UserOnboarding />} />

                        <Route
                            path="edit-profile/:userID"
                            element={<EditProfilePage />}
                        />

                        <Route path="/profile">
                            <Route path=":userID" element={<UserProfile />} />

                            <Route path=":userID/edit" element={<EditProfilePage />} />

                            <Route
                                path=":userID/questions/:questionID"
                                element={<QuestionSummary />}
                            />
                            <Route
                                path=":userID/posts/:postID"
                                element={<PostDetails />}
                            />
                        </Route>

                        <Route path="events">
                            <Route index element={<Events />} />
                            <Route
                                path="new"
                                element={
                                    <AuthorizeRoute pathToNavigateIfNotAuthorized="/events">
                                        <EventForm />
                                    </AuthorizeRoute>
                                }
                            />
                            <Route
                                path="edit/:eventID"
                                element={
                                    <AuthorizeRoute
                                        pathToNavigateIfNotAuthorized={`/profile/${currentUser?._id}?tab=Events`}
                                    >
                                        <EventForm />
                                    </AuthorizeRoute>
                                }
                            />
                        </Route>

                        <Route path="ask-question" element={<AskQuestion />} />

                        <Route path="bookmarks">
                            <Route index element={<Bookmarks />} />
                            <Route
                                path="questions/:questionID"
                                element={<QuestionSummary />}
                            />
                            <Route path="posts/:postID" element={<PostDetails />} />
                        </Route>

                        <Route path="/posts">
                            <Route index element={<Posts />} />
                            <Route path=":postID" element={<PostDetails />} />
                            <Route
                                path="new"
                                element={
                                    <AuthorizeRoute pathToNavigateIfNotAuthorized="/posts">
                                        <PostForm />
                                    </AuthorizeRoute>
                                }
                            />
                        </Route>
                    </Route>
                </Route>

                <Route path="/dashboard" element={<DashboardLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="change-password" element={<ChangePasswordPage />} />
                    <Route path="users" element={<Users />} />
                    <Route path="error-logs" element={<ErrorLogs />} />
                    <Route path="announcements" element={<Announcements />} />
                    <Route path="profile" element={<AdminProfile />} />
                </Route>

                <Route path="/*" element={<PageNotFound />} />
            </Routes>
        </>
    );
}

export default App;
