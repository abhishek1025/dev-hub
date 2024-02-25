import { Route, Routes } from "react-router-dom";
import "./App.scss";

import {
    AskQuestion,
    AuthenticationPage,
    EmailVerificationPage,
    ForgotPasswordPage,
    HomePage,
    Jobs,
    PageNotFound,
    QuestionSummary,
    SavedQsCollection,
    UserOnboarding,
    UserProfile,
    EditProfilePage,
    DeveloperDirectory,
    Events,
} from "./pages";

import { AppLayout } from "./components";

function App() {
    return (
        <>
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
                    <Route path="edit-profile/:userID" element={<EditProfilePage />} />
                    <Route path="community" element={<DeveloperDirectory />} />
                    <Route path="events" element={<Events />} />
                </Route>

                <Route path="/*" element={<PageNotFound />} />
            </Routes>
        </>
    );
}

export default App;
