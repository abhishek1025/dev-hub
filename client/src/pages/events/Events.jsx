import { Link } from "react-router-dom";
import { ButtonWithHoverEffect, PageTitle } from "../../components";

const Events = () => {
    return (
        <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3 relative">
            <div>
                <PageTitle title="Events" />

                <Link to="/post-event">
                    <ButtonWithHoverEffect
                        className="hidden md:block px-7 rounded-3xl text-sm w-40"
                        type="button"
                    >
                        Ask a Question
                    </ButtonWithHoverEffect>
                </Link>
            </div>
        </div>
    );
};

export default Events;
