import { useRef, useState } from "react";
import "./authenticationPage.scss";
import FeelingProudImg from "assets/FeelingProudImg.svg";
import WebDevImg from "assets/WebDevImg.svg";
import SignUpForm from "components/SignUpForm";
import SignInForm from "components/SignInForm";
import Loader from "components/Loader";

const AuthenticationPage = () => {
    const authPageContainerRef = useRef(null);

    const [displayLoader, setDisplayLoader] = useState(false);

    return (
        <>
            {displayLoader && <Loader />}
            <div className="auth-page-container" ref={authPageContainerRef}>
                {/*  */}
                <div className="forms-container">
                    <div className="signin-signup">
                        {/* Sign in form */}
                        <SignInForm
                            authPageContainerRef={authPageContainerRef}
                            setDisplayLoader={setDisplayLoader}
                        />

                        {/* Sign up form */}
                        <SignUpForm
                            authPageContainerRef={authPageContainerRef}
                            setDisplayLoader={setDisplayLoader}
                        />
                    </div>
                </div>

                <div className="panels-container">
                    <div className="panel left-panel">
                        <div className="content">
                            <h3 className="text-lg">Developer&apos;s Hub</h3>
                            <p className="pt-2">
                                Empowering Nepali developers to build the future
                            </p>
                        </div>
                        <img src={WebDevImg} className="image" alt="" />
                    </div>

                    <div className="panel right-panel">
                        <div className="content">
                            <div className="content">
                                <h3 className="text-lg">
                                    Developer&apos;s Hub
                                </h3>
                                <p className="pt-2">
                                    Empowering Nepali developers to build the
                                    future
                                </p>
                            </div>
                        </div>
                        <img src={FeelingProudImg} className="image" alt="" />
                    </div>
                </div>
            </div>
        </>
    );
};

export default AuthenticationPage;
