import { UserProfileLoader } from "@components";
import {
    Breadcrumbs,
    Button,
    Tab,
    Tabs,
    TabsHeader,
    Tooltip,
    Typography,
} from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { getFormattedUserImageURL, getRequest } from "@utils";
import { format } from "date-fns";
import { AiFillGithub, AiFillLinkedin, AiOutlineTwitter } from "react-icons/ai";
import { BsQuestionCircle } from "react-icons/bs";
import { FaCalendarAlt, FaTags, FaUserFriends } from "react-icons/fa";
import { FaCode, FaGraduationCap, FaLocationDot } from "react-icons/fa6";
import { MdEvent, MdOutlineArticle, MdOutlineQuestionAnswer } from "react-icons/md";
import { Link, useParams } from "react-router-dom";
import { REACT_QUERY_KEYS } from "@constants";
import { useUserAuthContext } from "@utils";
import { FaTrophy } from "react-icons/fa";

const UserProfile = () => {
    const { userID } = useParams();
    const { currentUser } = useUserAuthContext();
    const isUserLoggedIn = currentUser?._id === userID;

    const { data: user, isLoading } = useQuery({
        queryKey: [REACT_QUERY_KEYS.USER_PROFILE_KEY, userID],
        queryFn: async () => {
            const user = await getRequest({
                endpoint: `/users/${userID}`,
            });

            return user.data;
        },
    });

    if (isLoading) {
        return <UserProfileLoader />;
    }

    return (
        <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3 relative">
            {isUserLoggedIn && (
                <div className="absolute right-2 top-2">
                    <Link to={`/edit-profile/${userID}`}>
                        <Button color="green" size="sm">
                            Edit Profile
                        </Button>
                    </Link>
                </div>
            )}

            {/* Breadcrumbs */}
            {!isUserLoggedIn && (
                <Breadcrumbs className="bg-white mb-4">
                    <Link to="/community"> Developer&apos;s Directory</Link>
                    <span>Profile</span>
                </Breadcrumbs>
            )}

            <div className="flex flex-col gap-y-5 lg:flex-row gap-x-7">
                {/* General Info */}

                <div className="flex flex-col gap-x-3 gap-y-4 lg:flex-row w-full lg:w-[60%]">
                    {/* User Image */}
                    <div className="h-24 w-24 overflow-hidden">
                        <img
                            className="w-full h-full rounded-full object-cover"
                            src={getFormattedUserImageURL(user.userImg)}
                            alt="Avatar"
                        />
                    </div>

                    {/* Information */}
                    <div className="flex-1">
                        <h1 className="text-2xl font-medium text-black">{user.name}</h1>

                        <div className="space-x-3 flex items-center mt-2">
                            <FaCalendarAlt className="w-4 h-4" />
                            <span className="text-sm">
                                Joined at{" "}
                                {format(new Date(user.createdAt), "MMMM dd, yyyy")}
                            </span>
                        </div>

                        <div className="space-x-3 flex items-center mt-2">
                            <FaTrophy className="w-4 h-4" />
                            <span className="text-sm">
                                {user?.points} Points
                            </span>
                        </div>

                        <div className="flex gap-x-8 items-center flex-wrap">
                            <div className="space-x-3 flex items-center my-2">
                                <FaCode className="w-4 h-4" />
                                <span className="text-sm">{user.profession}</span>
                            </div>

                            <div className="space-x-2 flex items-center my-2">
                                <FaGraduationCap className="w-4 h-4" />
                                <span className="text-sm">{user.education}</span>
                            </div>

                            <div className="space-x-3 flex">
                                <FaLocationDot className="w-4 h-4" />
                                <span className="text-sm">{user.address}</span>
                            </div>
                        </div>

                        <div className="mt-4">
                            <p className="text-gray-600">{user.bio}</p>
                        </div>

                        <div className="flex mt-4 gap-x-4 gap-y-3 md:gap-x-7 flex-wrap">
                            {user.role === "mentor" && (
                                <div className="flex items-center gap-x-2">
                                    <FaUserFriends className="w-6 h-6" />
                                    <span>14 Followers</span>
                                </div>
                            )}
                            <div className="flex items-center gap-x-2 ">
                                <MdOutlineQuestionAnswer className="w-6 h-6" />
                                <span>{user?.questionsCount} Answers</span>
                            </div>
                            <div className="flex items-center gap-x-2">
                                <BsQuestionCircle className="w-6 h-6" />
                                <span>{user?.answersCount} Questions</span>
                            </div>
                        </div>
                        {user.role === "mentor" && (
                            <div className="mt-4">
                                <Button className="bg-blue-500 rounded" size="sm">
                                    Follow
                                </Button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Skills and Social Media Links */}
                <div className="flex-1">
                    <div className="mt-4 flex gap-x-5">
                        {user.socialAccounts?.github && (
                            <a
                                href={user.socialAccounts.github}
                                target="_blank"
                                rel="noreferrer"
                                className="cursor-pointer hover:text-blue-700"
                            >
                                <AiFillGithub className="w-7 h-7" />
                            </a>
                        )}
                        {user.socialAccounts?.linkedin && (
                            <a
                                href={user.socialAccounts.linkedin}
                                target="_blank"
                                rel="noreferrer"
                                className="cursor-pointer"
                            >
                                <AiFillLinkedin className="w-7 h-7" />
                            </a>
                        )}
                        {user.socialAccounts?.twitter && (
                            <a
                                href={user.socialAccounts.twitter}
                                target="_blank"
                                rel="noreferrer"
                                className="cursor-pointer"
                            >
                                <AiOutlineTwitter className="w-7 h-7" />
                            </a>
                        )}
                    </div>

                    <div className="mt-4">
                        <Typography variant="h6">Skills</Typography>
                        <div className="flex gap-x-3 gap-y-4 flex-wrap mt-4">
                            {user.skills.map((skill) => (
                                <span
                                    className="px-3 py-1 border rounded text-sm text-gray-700 border-gray-300"
                                    key={skill}
                                >
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="mt-8">
                <Tabs value="Questions" className="w-[100%] hidden md:block">
                    <TabsHeader>
                        <Tab className="cursor-pointer" value="Questions">
                            <div className="flex items-center gap-2">
                                <BsQuestionCircle className="w-6 h-6" />
                                <span>Questions</span>
                            </div>
                        </Tab>
                        <Tab className="cursor-pointer" value="Answers">
                            <div className="flex items-center gap-2">
                                <MdOutlineQuestionAnswer className="w-6 h-6" />
                                <span>Answers</span>
                            </div>
                        </Tab>
                        <Tab className="cursor-pointer" value="Posts">
                            <div className="flex items-center gap-2">
                                <MdOutlineArticle className="w-6 h-6" />
                                <span>Posts</span>
                            </div>
                        </Tab>
                        <Tab className="cursor-pointer" value="Events">
                            <div className="flex items-center gap-2">
                                <MdEvent className="w-6 h-6" />
                                <span>Events</span>
                            </div>
                        </Tab>
                        <Tab className="cursor-pointer" value="Tags">
                            <div className="flex items-center gap-2">
                                <FaTags className="w-6 h-6" />
                                <span>Tags</span>
                            </div>
                        </Tab>
                    </TabsHeader>
                </Tabs>

                <Tabs value="Questions" className="w-[100%] block md:hidden">
                    <TabsHeader>
                        <Tooltip content="Question">
                            <Tab className="cursor-pointer" value="Questions">
                                <BsQuestionCircle className="w-6 h-6" />
                            </Tab>
                        </Tooltip>
                        <Tab className="cursor-pointer" value="Answers">
                            <Tooltip content="Answers">
                                <MdOutlineQuestionAnswer className="w-6 h-6" />
                            </Tooltip>
                        </Tab>
                        <Tab className="cursor-pointer" value="Posts">
                            <Tooltip content="Posts">
                                <MdOutlineArticle className="w-6 h-6" />
                            </Tooltip>
                        </Tab>
                        <Tab className="cursor-pointer" value="Events">
                            <Tooltip content="Events">
                                <MdEvent className="w-6 h-6" />
                            </Tooltip>
                        </Tab>
                        <Tab className="cursor-pointer" value="Tags">
                            <Tooltip content="Tags">
                                <FaTags className="w-6 h-6" />
                            </Tooltip>
                        </Tab>
                    </TabsHeader>
                </Tabs>
            </div>
        </div>
    );
};

export default UserProfile;
