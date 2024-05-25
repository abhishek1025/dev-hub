import {
    Breadcrumbs,
    Button,
    Dialog,
    DialogBody,
    DialogFooter,
    DialogHeader,
    Tab,
    Tabs,
    TabsHeader,
    Typography,
} from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { AiFillGithub, AiFillLinkedin, AiOutlineTwitter } from "react-icons/ai";
import { BsQuestionCircle } from "react-icons/bs";
import {
    FaCalendarAlt,
    FaTags,
    FaTrophy,
    FaUserFriends,
    FaUserShield,
} from "react-icons/fa";
import { FaAward, FaCode, FaGraduationCap, FaLocationDot } from "react-icons/fa6";
import { MdEvent, MdOutlineArticle, MdOutlineQuestionAnswer } from "react-icons/md";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { v4 as uuid } from "uuid";
import {
    AnswersTab,
    EventsTab,
    QuestionsTab,
    TagsTab,
    UserProfileLoader,
} from "../../components";
import { REACT_QUERY_KEYS } from "../../constants";
import {
    deleteRequest,
    formatImageUrl,
    getRequest,
    postRequest,
    showNotification,
    useUserAuthContext,
} from "../../utils";
import PostsTab from "../../components/userProfileTabs/PostsTab";
import { toast } from "react-toastify";

const UserProfile = () => {
    const { userID } = useParams();
    const { currentUser } = useUserAuthContext();
    const isUserLoggedIn = currentUser?._id === userID;
    const [isFollowing, setIsFollowing] = useState(false);
    const [displayFollowersList, setDisplayFollowersList] = useState(false);
    const [displayFollowingList, setDisplayFollowingList] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();

    const {
        data: user,
        isLoading,
        refetch: refetchProfileDetails,
    } = useQuery({
        queryKey: [REACT_QUERY_KEYS.USER_PROFILE_KEY, userID],
        queryFn: async () => {
            const user = await getRequest({
                endpoint: `/users/${userID}`,
            });

            return user.data;
        },
    });

    const { data: connections, refetch: refetchConnection } = useQuery({
        queryKey: ["Followers and Following"],
        queryFn: async () => {
            const response = await getRequest({
                endpoint: `/users/${userID}/connections`,
            });

            return response.data;
        },
    });

    useEffect(() => {
        const checkFollowingStatus = async () => {
            if (!currentUser?._id) return;

            const response = await getRequest({
                endpoint: `/users/${currentUser._id}/following/${userID}`,
            });

            setIsFollowing(response.data.isUserFollowingMentor);
        };

        checkFollowingStatus();
    }, [currentUser?._id, userID]);

    const followMentor = async () => {
        setIsFollowing(true);

        showNotification({
            icon: "success",
            title: "Success",
            message: "You started following this mentor",
        });

        const res = await postRequest({
            endpoint: `/users/${currentUser._id}/follow/${userID}`,
        });

        setIsFollowing(res.ok);

        // Refetching user data
        refetchProfileDetails();
        refetchConnection();
    };

    const unfollowMentor = async ({ mentorID, userID, mentorName }) => {
        setIsFollowing(false);

        showNotification({
            icon: "success",
            title: "Success",
            message: `You have un-followed ${mentorName ? mentorName : "this mentor"}`,
        });

        const res = await deleteRequest({
            endpoint: `/users/${userID}/unfollow/${mentorID}`,
        });

        setIsFollowing(!res.ok);

        // Refetching user data
        refetchProfileDetails();

        refetchConnection();
    };

    const handleDisplayFollowersList = () => {
        // Only logged in users can see their followers list
        if (!isUserLoggedIn) return;

        // Don't display the dialog box if there is no followers
        if (connections?.followers?.length === 0) return;

        setDisplayFollowersList((prevValue) => !prevValue);
    };

    const handleDisplayFollowingList = () => {
        // Only logged in users can see their following list
        if (!isUserLoggedIn) return;

        // Don't display the dialog box if there is no followings
        if (connections?.following?.length === 0) return;

        setDisplayFollowingList((prevValue) => !prevValue);
    };

    const TABS_BODY = {
        QUESTIONS: <QuestionsTab />,
        ANSWERS: <AnswersTab />,
        EVENTS: <EventsTab />,
        TAGS: <TagsTab />,
        POSTS: <PostsTab />,
    };

    if (isLoading) {
        return <UserProfileLoader />;
    }

    return (
        <>
            <div
                className={`bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3 relative ${
                    user.role !== "mentor" && !isUserLoggedIn ? "h-full" : "h-auto"
                }`}
            >
                {isUserLoggedIn && (
                    <div className="absolute right-2 top-2">
                        <Link to={`/profile/${userID}/edit`}>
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
                                src={formatImageUrl(user?.userImg)}
                                alt="Avatar"
                            />
                        </div>

                        {/* Information */}
                        <div className="flex-1">
                            <div className="flex items-center gap-x-3">
                                <h1 className="text-2xl font-medium text-black">
                                    {user?.name}
                                </h1>

                                {user?.role === "mentor" && (
                                    <FaAward className="text-yellow-900" size={30} />
                                )}
                            </div>

                            <div className="space-x-3 flex items-center mt-2">
                                <FaCalendarAlt className="w-4 h-4" />
                                <span className="text-sm">
                                    Joined at{" "}
                                    {format(new Date(user?.createdAt), "MMMM dd, yyyy")}
                                </span>
                            </div>

                            <div className="flex gap-x-8 items-center flex-wrap mt-2">
                                <div className="flex items-center gap-x-3 ">
                                    <FaTrophy className="w-4 h-4" />
                                    <span className="text-sm">{user?.points} Points</span>
                                </div>

                                <div className="flex items-center gap-x-3 ">
                                    <FaUserShield className="w-4 h-4" />
                                    <span className="text-sm">
                                        {user?.role[0].toUpperCase()}
                                        {user?.role.slice(1)}
                                    </span>
                                </div>
                            </div>

                            <div className="flex gap-x-8 items-center flex-wrap">
                                <div className="space-x-3 flex items-center my-2">
                                    <FaCode className="w-4 h-4" />
                                    <span className="text-sm">{user?.profession}</span>
                                </div>

                                <div className="space-x-2 flex items-center my-2">
                                    <FaGraduationCap className="w-4 h-4" />
                                    <span className="text-sm">{user?.education}</span>
                                </div>

                                <div className="space-x-3 flex">
                                    <FaLocationDot className="w-4 h-4" />
                                    <span className="text-sm">{user?.address}</span>
                                </div>
                            </div>

                            <div className="mt-4">
                                <p className="text-gray-600">{user?.bio}</p>
                            </div>

                            <div className="flex mt-4 gap-x-4 gap-y-3 md:gap-x-7 flex-wrap">
                                {/* Followers and Following List */}
                                <div
                                    className="flex items-center gap-x-2 cursor-pointer"
                                    onClick={handleDisplayFollowersList}
                                >
                                    <FaUserFriends className="w-6 h-6" />
                                    <span>{user?.followers} Followers</span>
                                </div>

                                <div
                                    className="flex items-center gap-x-2 cursor-pointer"
                                    onClick={handleDisplayFollowingList}
                                >
                                    <FaUserFriends className="w-6 h-6" />
                                    <span>{user?.following} Following</span>
                                </div>

                                {/* Questions and Answers List */}
                                <div className="flex items-center gap-x-2">
                                    <BsQuestionCircle className="w-6 h-6" />
                                    <span>{user?.questionsCount} Questions</span>
                                </div>
                                <div className="flex items-center gap-x-2 ">
                                    <MdOutlineQuestionAnswer className="w-6 h-6" />
                                    <span>{user?.answersCount} Answers</span>
                                </div>
                            </div>

                            {/* Follow and Unfollow Buttons */}
                            {user.role === "mentor" && !isUserLoggedIn && (
                                <div className="mt-4">
                                    {isFollowing ? (
                                        <Button
                                            className="bg-red-500 rounded"
                                            size="sm"
                                            onClick={() =>
                                                unfollowMentor({
                                                    mentorID: userID,
                                                    userID: currentUser?._id,
                                                })
                                            }
                                        >
                                            unfollow
                                        </Button>
                                    ) : (
                                        <Button
                                            className="bg-blue-500 rounded"
                                            size="sm"
                                            onClick={followMentor}
                                        >
                                            follow
                                        </Button>
                                    )}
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

                {(user.role === "mentor" || isUserLoggedIn) && (
                    <>
                        {/* Tabs */}
                        <div className="mt-8">
                            {/* Web view */}
                            <Tabs
                                value={searchParams.get("tab") || "Questions"}
                                className="w-[100%] hidden md:block"
                            >
                                <TabsHeader className="flex justify-between">
                                    <Link to="">
                                        <Tab className="cursor-pointer" value="Questions">
                                            <div className="flex gap-x-2 items-center">
                                                <BsQuestionCircle className="w-6 h-6" />
                                                <span>Questions</span>
                                            </div>
                                        </Tab>
                                    </Link>

                                    <Link to="?tab=Answers">
                                        <Tab className="cursor-pointer" value="Answers">
                                            <div className="flex gap-x-2 items-center">
                                                <MdOutlineQuestionAnswer className="w-6 h-6" />
                                                <span>Answers</span>
                                            </div>
                                        </Tab>
                                    </Link>

                                    <Link to="?tab=Posts">
                                        <Tab className="cursor-pointer" value="Posts">
                                            <div className="flex gap-x-2 items-center">
                                                <MdOutlineArticle className="w-6 h-6" />
                                                <span>Posts</span>
                                            </div>
                                        </Tab>
                                    </Link>

                                    <Link to="?tab=Events">
                                        <Tab className="cursor-pointer" value="Events">
                                            <div className="flex gap-x-2 items-center">
                                                <MdEvent className="w-6 h-6" />
                                                <span>Events</span>
                                            </div>
                                        </Tab>
                                    </Link>

                                    <Link to="?tab=Tags">
                                        <Tab className="cursor-pointer" value="Tags">
                                            <div className="flex gap-x-2 items-center">
                                                <FaTags className="w-6 h-6" />
                                                <span>Tags</span>
                                            </div>
                                        </Tab>
                                    </Link>
                                </TabsHeader>
                            </Tabs>

                            {/* For mobile view */}
                            <Tabs value="Questions" className="w-[100%] block md:hidden">
                                <TabsHeader className="flex justify-between">
                                    <Link to="">
                                        <Tab className="cursor-pointer" value="Questions">
                                            <div>
                                                <BsQuestionCircle className="w-6 h-6" />
                                            </div>
                                        </Tab>
                                    </Link>

                                    <Link to="?tab=Answers">
                                        <Tab className="cursor-pointer" value="Answers">
                                            <div>
                                                <MdOutlineQuestionAnswer className="w-6 h-6" />
                                            </div>
                                        </Tab>
                                    </Link>

                                    <Link to="?tab=Posts">
                                        <Tab className="cursor-pointer" value="Posts">
                                            <div>
                                                <MdOutlineArticle className="w-6 h-6" />
                                            </div>
                                        </Tab>
                                    </Link>

                                    <Link to="?tab=Events">
                                        <Tab className="cursor-pointer" value="Events">
                                            <div>
                                                <MdEvent className="w-6 h-6" />
                                            </div>
                                        </Tab>
                                    </Link>

                                    <Link to="?tab=Tags">
                                        <Tab className="cursor-pointer" value="Tags">
                                            <div>
                                                <FaTags className="w-6 h-6" />
                                            </div>
                                        </Tab>
                                    </Link>
                                </TabsHeader>
                            </Tabs>
                        </div>

                        {/* Tabs body */}
                        <div className="mt-5">
                            {
                                TABS_BODY[
                                    searchParams.get("tab")?.toUpperCase() || "QUESTIONS"
                                ]
                            }
                        </div>
                    </>
                )}

                {/* Followers List */}
                <Dialog
                    size="sm"
                    open={displayFollowersList}
                    handler={handleDisplayFollowersList}
                >
                    <DialogHeader>Followers</DialogHeader>

                    <DialogBody className="text-black h-[400px] overflow-scroll">
                        <div className="space-y-5">
                            {connections?.followers &&
                                connections.followers
                                    .filter(({ follower }) => follower)
                                    .map(({ follower }) => (
                                        <div
                                            className="flex items-center justify-between"
                                            key={uuid()}
                                        >
                                            <div className="flex items-center gap-x-5">
                                                <div>
                                                    <img
                                                        src={formatImageUrl(
                                                            follower?.userImg
                                                        )}
                                                        alt="user"
                                                        className="w-12 h-12 rounded-full"
                                                    />
                                                </div>

                                                <p className="text-xl font-bold">
                                                    {follower?.name}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                        </div>
                    </DialogBody>

                    <DialogFooter>
                        <Button
                            variant="text"
                            color="red"
                            onClick={handleDisplayFollowersList}
                            className="mr-1"
                        >
                            <span>Close</span>
                        </Button>
                    </DialogFooter>
                </Dialog>

                {/* Following List */}
                <Dialog open={displayFollowingList} handler={handleDisplayFollowingList}>
                    <DialogHeader>Following</DialogHeader>

                    <DialogBody className="text-black h-[400px] overflow-scroll">
                        <div className="space-y-5">
                            {connections?.following &&
                                connections.following
                                    .filter(({ mentor }) => mentor)
                                    .map(({ mentor }) => (
                                        <div
                                            className="flex items-center justify-between"
                                            key={uuid()}
                                        >
                                            <div className="flex items-center gap-x-5">
                                                <div>
                                                    <img
                                                        src={formatImageUrl(
                                                            mentor?.userImg
                                                        )}
                                                        alt="user"
                                                        className="w-12 h-12 rounded-full"
                                                    />
                                                </div>

                                                <p className="text-xl font-bold">
                                                    {mentor.name}
                                                </p>
                                            </div>

                                            <Button
                                                size="sm"
                                                color="red"
                                                onClick={() => {
                                                    unfollowMentor({
                                                        mentorID: mentor?._id,
                                                        userID,
                                                        mentorName: mentor?.name,
                                                    });
                                                    handleDisplayFollowingList();
                                                }}
                                            >
                                                unfollow
                                            </Button>
                                        </div>
                                    ))}
                        </div>
                    </DialogBody>

                    <DialogFooter>
                        <Button
                            variant="text"
                            color="red"
                            onClick={handleDisplayFollowingList}
                            className="mr-1"
                        >
                            <span>Close</span>
                        </Button>
                    </DialogFooter>
                </Dialog>
            </div>
        </>
    );
};

export default UserProfile;
