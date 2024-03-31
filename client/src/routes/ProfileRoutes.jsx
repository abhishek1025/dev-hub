import { Route, Routes } from "react-router-dom";

import { EditProfilePage, PostDetails, QuestionSummary, UserProfile } from "../pages";

const ProfileRoutes = () => {
    return (
        <Routes>
            <Route path=":userID" element={<UserProfile />} />

            <Route path=":userID/edit" element={<EditProfilePage />} />

            <Route path=":userID/questions/:questionID" element={<QuestionSummary />} />
            <Route path=":userID/posts/:postID" element={<PostDetails />} />
        </Routes>
    );
};

export default ProfileRoutes;
