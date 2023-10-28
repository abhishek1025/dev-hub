import { PropTypes } from "prop-types";
import { twMerge } from "tailwind-merge";

export const ButtonWithHoverEffect = ({
    type,
    onClick,
    children,
    className,
}) => {
    return (
        <button
            type={type}
            onClick={onClick}
            className={twMerge(
                "w-full bg-black text-white h-[50px] my-3 flex items-center justify-center rounded-lg cursor-pointer relative overflow-hidden transition-all duration-500 ease-in-out shadow-md hover:scale-105 hover:shadow-lg before:absolute before:top-0 before:-left-full before:w-full before:h-full before:bg-gradient-to-r before:from-[#3c84ef] before:to-[rgb(104,166,237)] before:transition-all before:duration-500 before:ease-in-out before:z-[-1] before:rounded-lg hover:before:left-0",
                className
            )}
        >
            {children}
        </button>
    );
};

ButtonWithHoverEffect.propTypes = {
    type: PropTypes.string.isRequired,
    onClick: PropTypes.func,
    children: PropTypes.string.isRequired,
    className: PropTypes.string,
};

export const NormalButton = ({ type, className, onClick, children }) => {
    return (
        <button
            type={type}
            className={twMerge(
                "bg-blue-400 hover:bg-blue-600 text-white py-3 rounded-lg w-full",
                className
            )}
            onClick={onClick}
        >
            {children}
        </button>
    );
};

NormalButton.propTypes = {
    type: PropTypes.string.isRequired,
    className: PropTypes.string,
    onClick: PropTypes.func,
    children: PropTypes.string.isRequired,
};
