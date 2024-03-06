import { Route, Routes } from "react-router-dom";
import "./App.scss";

import {
    AskQuestion,
    AuthenticationPage,
    DeveloperDirectory,
    EditProfilePage,
    EmailVerificationPage,
    Events,
    ForgotPasswordPage,
    HomePage,
    Jobs,
    PageNotFound,
    PostDetails,
    PostForm,
    Posts,
    QuestionSummary,
    SavedQsCollection,
    UserOnboarding,
    UserProfile,
} from "./pages";

import { AppLayout, EventForm } from "./components";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
    return (
        <>
            <ToastContainer position="bottom-right" />
            <Routes>
                <Route path="authentication" element={<AuthenticationPage />} />
                <Route path="verification" element={<EmailVerificationPage />} />
                <Route path="forgot-password" element={<ForgotPasswordPage />} />
                <Route path="onboarding" element={<UserOnboarding />} />

                <Route path="/" element={<AppLayout />}>
                    <Route path="questions/:questionID" element={<QuestionSummary />} />
                    <Route index element={<HomePage />} />
                    <Route path="jobs" element={<Jobs />} />
                    <Route path="saved-questions" element={<SavedQsCollection />} />
                    <Route
                        path="saved-questions/:questionID"
                        element={<QuestionSummary />}
                    />
                    <Route path="ask-question" element={<AskQuestion />} />
                    <Route path="profile/:userID" element={<UserProfile />} />
                    <Route
                        path="profile/:userID/question/:questionID"
                        element={<QuestionSummary />}
                    />
                    <Route path="edit-profile/:userID" element={<EditProfilePage />} />
                    <Route path="community" element={<DeveloperDirectory />} />

                    <Route path="events">
                        <Route index element={<Events />} />
                        <Route path="new" element={<EventForm />} />
                        <Route path="edit/:eventID" element={<EventForm />} />
                    </Route>

                    <Route path="/posts">
                        <Route index element={<Posts />} />
                        <Route path="new" element={<PostForm />} />
                        <Route path=":postID" element={<PostDetails />} />
                    </Route>
                </Route>

                <Route path="/*" element={<PageNotFound />} />
            </Routes>
        </>
    );
}

export default App;
