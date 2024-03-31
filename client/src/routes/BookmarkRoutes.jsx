import { Route, Routes } from "react-router-dom";
import { Bookmarks, PostDetails, QuestionSummary } from "../pages";

const BookmarkRoutes = () => {
    return (
        <Routes>
            <Route index element={<Bookmarks />} />
            <Route path="questions/:questionID" element={<QuestionSummary />} />
            <Route path="posts/:postID" element={<PostDetails />} />
        </Routes>
    );
};

export default BookmarkRoutes;
