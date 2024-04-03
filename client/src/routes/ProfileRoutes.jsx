import { Route, Routes } from "react-router-dom";

import {
    EditAnswer,
    EditProfilePage,
    EditQuestionForm,
    PostDetails,
    PostForm,
    QuestionSummary,
    UserProfile,
} from "../pages";

const ProfileRoutes = () => {
    return (
        <Routes>
            <Route path=":userID" element={<UserProfile />} />

            <Route path=":userID/edit" element={<EditProfilePage />} />

            <Route
                path=":userID/questions/edit/:questionID"
                element={<EditQuestionForm />}
            />

            <Route path="questions/edit-answer/:answerID" element={<EditAnswer />} />

            <Route path=":userID/questions/:questionID" element={<QuestionSummary />} />

            <Route path=":userID/posts/edit/:postID" element={<PostForm />} />

            <Route path=":userID/posts/:postID" element={<PostDetails />} />
        </Routes>
    );
};

export default ProfileRoutes;
