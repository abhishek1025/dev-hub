import { Input, Option, Select, Button, Breadcrumbs } from "@material-tailwind/react";
import { useState } from "react";
import { Loader, PageTitle } from "../ui";
import TextEditor from "../TextEditor";
import { postRequest, showNotification } from "../../utils";
import { Link } from "react-router-dom";

const PostAnnouncementForm = () => {
    const [userType, setUserType] = useState("");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");

    const [displayLoader, setDisplayLoader] = useState(false);

    const handlePostAnnouncement = async () => {
        if (!userType || !message || !subject) {
            showNotification({
                message: "User Type, message and subject is required",
                icon: "error",
                title: "Error",
            });
            return;
        }

        setDisplayLoader(true);

        const res = await postRequest({
            endpoint: "/announcements",
            data: { userType, message, subject },
        });

        setDisplayLoader(false);

        if (res.ok) {
            showNotification({
                message: "Announcement posted successfully",
                icon: "success",
                title: "Success",
            });
            setUserType("");
            setMessage("");
            setSubject("");

            return;
        }

        showNotification({
            message: res.message,
            icon: "error",
            title: "Error",
        });
    };

    return (
        <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3 ">
            {displayLoader && <Loader />}

            <Breadcrumbs className="bg-white mb-4 p-0">
                <Link to="../"> Announcements</Link>
                <span>New</span>
            </Breadcrumbs>

            <PageTitle title="New Announcement" />

            <div className="mt-10">
                <div className="space-y-8">
                    <Select
                        label="Select User Type"
                        onChange={(value) => setUserType(value)}
                        value={userType}
                    >
                        <Option value="all">All</Option>
                        <Option value="mentor">Mentor</Option>
                        <Option value="user">User</Option>
                    </Select>

                    <Input
                        label="Subject"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                    />

                    <TextEditor value={message} setValue={setMessage} />

                    <Button onClick={handlePostAnnouncement}>Post</Button>
                </div>
            </div>
        </div>
    );
};

export default PostAnnouncementForm;
