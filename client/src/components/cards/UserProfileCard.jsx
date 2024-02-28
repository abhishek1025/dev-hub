/* eslint-disable react/prop-types */
import { Card, CardBody } from "@material-tailwind/react";
import { format } from "date-fns";
import { FaAward, FaCalendarAlt, FaCode, FaUserShield } from "react-icons/fa";
import { getFormattedUserImageURL } from "../../utils";

const UserProfileCard = ({ user }) => {
    const { name, createdAt, role, userProfile } = user;
    const { profession, skills, userImg } = userProfile;

    return (
        <Card className="w-full md:h-[360px] lg:h-[240px] border rounded">
            <CardBody>
                <div className="flex flex-col justify-between lg:items-center lg:flex-row space-y-4 md:space-y-0">
                    {/* User Image */}
                    <div>
                        <img
                            className="h-24 w-24 rounded-full object-cover"
                            src={getFormattedUserImageURL(userImg)}
                        />
                    </div>

                    {/* Information */}
                    <div>
                        {/* <div className="text-xl font-medium text-black flex items-center gap-x-3"> */}

                        <div className="text-xl font-medium text-black flex items-center gap-x-3">
                            <h1 className="text-2xl font-medium text-black">
                                {user.name}
                            </h1>

                            {user.role === "mentor" && (
                                <FaAward className="text-yellow-900" size={20} />
                            )}
                        </div>

                        <div className="space-x-3 flex items-center mt-2">
                            <FaCalendarAlt className="w-4 h-4" />
                            <span className="text-sm">
                                Joined at {format(new Date(createdAt), "MMMM dd, yyyy")}
                            </span>
                        </div>

                        <div className="space-x-3 flex items-center my-2">
                            <FaUserShield className="w-4 h-4" />
                            <span className="text-sm">
                                {role[0].toUpperCase()}
                                {role.slice(1)}
                            </span>
                        </div>

                        <div className="space-x-3 flex items-center my-2">
                            <FaCode className="w-4 h-4" />
                            <span className="text-sm">{profession}</span>
                        </div>
                    </div>
                </div>

                <div className="flex gap-x-3 gap-y-4 flex-wrap mt-5">
                    {skills.slice(0, 4).map((skill) => (
                        <span
                            className="px-3 py-1 border rounded text-sm text-gray-700 border-gray-300"
                            key={skill}
                        >
                            {skill}
                        </span>
                    ))}
                </div>
            </CardBody>
        </Card>
    );
};

export default UserProfileCard;
