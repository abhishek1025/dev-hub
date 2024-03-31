import "./InitialAppLoader.scss";

const InitialAppLoader = () => {
    return (
        <div className="wrapper">
            <div className="box-wrap">
                <div className="box one"></div>
                <div className="box two"></div>
                <div className="box three"></div>
                <div className="box four"></div>
                <div className="box five"></div>
                <div className="box six"></div>
            </div>
            <p className="text-center font-semibold">Hold On, Loading.......🚀</p>
        </div>
    );
};

export default InitialAppLoader;
