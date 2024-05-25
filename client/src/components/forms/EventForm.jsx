import { Breadcrumbs, Button, Input, Option, Select } from "@material-tailwind/react";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { MdOutlineCloudUpload } from "react-icons/md";
import { RxCross2 } from "react-icons/rx";
import { Link, useNavigate, useParams } from "react-router-dom";
import validator from "validator";
import {
    formatImageUrl,
    getRequest,
    patchRequest,
    postRequest,
    showNotification,
    useUserAuthContext,
} from "../../utils";
import { Loader, PageTitle } from "../ui";

const EventForm = () => {
    const EVENT_TYPES = [
        "Tech Conference",
        "Seminar",
        "Hackathon",
        "Developer Meetup",
        "Workshop",
        "Tech Talk",
        "Career Fair",
        "Innovation Challenge",
    ];

    const { eventID } = useParams();

    const defaultEventDetails = {
        eventName: "",
        registrationEndDate: "",
        startDate: "",
        endDate: "",
        tags: [],
        organizer: "",
        organizerEmail: "",
        organizerPhoneNumber: "",
        eventFormat: "",
        price: 0,
        eventURL: "",
        location: "",
        eventType: "",
    };

    const [eventDetails, setEventDetails] = useState(defaultEventDetails);
    const [eventImgFile, setEventImgFile] = useState();
    const [eventImgUrl, setEventImgUrl] = useState("");
    const [tag, setTag] = useState("");
    const [displayLoader, setDisplayLoader] = useState(false);
    const { currentUser } = useUserAuthContext();
    const navigate = useNavigate();

    useEffect(() => {
        if (eventID) {
            const fetchEventDetails = async () => {
                const res = await getRequest({ endpoint: `/events/${eventID}` });

                if (res.ok) {
                    const eventDetailByID = res.data;

                    setEventDetails({
                        ...eventDetailByID,
                        startDate: format(
                            new Date(eventDetailByID.startDate),
                            "yyyy-MM-dd"
                        ),
                        endDate: format(new Date(eventDetailByID.endDate), "yyyy-MM-dd"),
                        registrationEndDate: format(
                            new Date(eventDetailByID.registrationEndDate),
                            "yyyy-MM-dd"
                        ),
                    });

                    setEventImgUrl(formatImageUrl(res.data.eventImage));
                }
            };

            fetchEventDetails();
        }
    }, [eventID]);

    const {
        eventName,
        startDate,
        endDate,
        registrationEndDate,
        tags,
        organizer,
        organizerEmail,
        organizerPhoneNumber,
        eventURL,
        location,
        eventFormat,
        price,
        eventType,
    } = eventDetails;

    const handleFileChange = (e) => {
        const imgFile = e.target.files[0];

        if (imgFile) {
            setEventImgFile(imgFile);
            setEventImgUrl(URL.createObjectURL(imgFile));
            e.target.value = "";
        }
    };

    const addTag = (e) => {
        e.preventDefault();
        setEventDetails({ ...eventDetails, tags: [...tags, tag] });
        setTag("");
    };

    const removeTag = (tagName) => () => {
        setEventDetails((prevEventDetails) => {
            const newTags = prevEventDetails.tags.filter((_tag) => _tag !== tagName);
            return { ...prevEventDetails, tags: newTags };
        });
    };

    //Func to handle change and update values in state
    const handleChange = (e) => {
        const { name, value } = e.target;

        setEventDetails({ ...eventDetails, [name]: value });
    };

    // Function to post and edit event
    const submitHandler = async (e) => {
        e.preventDefault();

        if (!eventID && !eventImgFile) {
            showNotification({
                icon: "error",
                title: "Error",
                message: "Event image is required",
            });
            return;
        }

        if (tags.length < 3) {
            showNotification({
                icon: "error",
                title: "Error",
                message: "At least 3 tags should be added",
            });
            return;
        }

        if (!eventType) {
            showNotification({
                icon: "error",
                title: "Error",
                message: "Please select event type",
            });
            return;
        }

        const _currentDate = new Date();
        const _startDate = new Date(startDate);
        const _endDate = new Date(endDate);
        const _registrationEndDate = new Date(registrationEndDate);

        if (
            _startDate <= _currentDate ||
            _endDate <= _currentDate ||
            _registrationEndDate <= _currentDate
        ) {
            showNotification({
                icon: "error",
                title: "Error",
                message:
                    "Please check your dates. Start, end, and registration deadline dates must be future dates. Update these to continue.",
            });
            return;
        }

        if (_startDate > _endDate) {
            showNotification({
                icon: "error",
                title: "Error",
                message:
                    "The end date cannot be earlier than the start date. Please enter a valid end date to proceed.",
            });
            return;
        }

        if (_registrationEndDate >= _startDate || _registrationEndDate >= _endDate) {
            showNotification({
                icon: "error",
                title: "Error",
                message: "Registration Deadline should be before Start Date and End Date",
            });
            return;
        }

        if (
            !validator.isURL(eventURL, {
                protocols: ["https"],
                require_protocol: true,
            })
        ) {
            showNotification({
                icon: "error",
                title: "Error",
                message:
                    "Invalid event URL. URL must starts with 'https://', Please enter valid URL.",
            });
            return;
        }

        const formData = new FormData();
        formData.append(
            "eventDetails",
            JSON.stringify({ ...eventDetails, userID: currentUser?._id })
        );
        formData.append("eventImg", eventImgFile);

        setDisplayLoader(true);

        let res;

        if (eventID) {
            res = await patchRequest({
                endpoint: `/events/${eventID}`,
                data: formData,
            });
        } else {
            res = await postRequest({
                endpoint: "/events",
                data: formData,
            });
        }

        setDisplayLoader(false);

        if (res.ok) {
            showNotification({
                icon: "success",
                title: "Success",
                message: res.message,
            });

            if (!eventID) {
                setEventDetails(defaultEventDetails);
                setEventImgUrl("");
            }

            return;
        }

        showNotification({
            icon: "error",
            title: "Error",
            message: res.message,
        });
    };

    return (
        <>
            {displayLoader && <Loader />}
            <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3">
                <div>
                    {eventID ? (
                        <Breadcrumbs className="bg-white mb-4">
                            <Link to={`/profile/${currentUser?._id}`}> Profile</Link>
                            <Link to={`/profile/${currentUser?._id}?tab=Events`}>
                                Events
                            </Link>
                            <span>Edit</span>
                        </Breadcrumbs>
                    ) : (
                        <Breadcrumbs className="bg-white mb-4">
                            <Link to="/events">Events</Link>
                            <span>New</span>
                        </Breadcrumbs>
                    )}

                    {eventID ? (
                        <PageTitle title="Edit Event" />
                    ) : (
                        <PageTitle title="Post new Event" />
                    )}
                </div>

                <form
                    className="mt-8 space-y-7"
                    onSubmit={submitHandler}
                    id="postEventForm"
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-7 gap-x-12">
                        <Input
                            label="Event Name"
                            value={eventName}
                            name="eventName"
                            type="text"
                            onChange={handleChange}
                            required
                        />

                        <Select
                            label="Event Format"
                            onChange={(value) =>
                                setEventDetails((prevEventDetails) => ({
                                    ...prevEventDetails,
                                    eventFormat: value,
                                }))
                            }
                            value={eventFormat}
                            name="eventFormat"
                            required
                        >
                            <Option value="Online">Online</Option>
                            <Option value="Offline">Offline</Option>
                        </Select>

                        <Select
                            label="Event Type"
                            onChange={(value) =>
                                setEventDetails((prevEventDetails) => ({
                                    ...prevEventDetails,
                                    eventType: value,
                                }))
                            }
                            name="eventType"
                            value={eventType}
                            required
                        >
                            {EVENT_TYPES.map((_eventType) => (
                                <Option value={_eventType} key={_eventType}>
                                    {_eventType}{" "}
                                </Option>
                            ))}
                        </Select>

                        <Input
                            label="Location"
                            value={eventFormat === "Online" ? "" : location}
                            name="location"
                            type="text"
                            onChange={handleChange}
                            disabled={eventFormat === "Online"}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-7 gap-x-12">
                        <Input
                            label="Start Date"
                            value={startDate}
                            name="startDate"
                            type="date"
                            onChange={handleChange}
                            required
                        />

                        <Input
                            label="End Date"
                            value={endDate}
                            name="endDate"
                            type="date"
                            onChange={handleChange}
                            required
                        />
                        <Input
                            label="Registration Deadline"
                            value={registrationEndDate}
                            name="registrationEndDate"
                            type="date"
                            onChange={handleChange}
                            required
                        />
                        <Input
                            label="Event URL"
                            value={eventURL}
                            name="eventURL"
                            type="text"
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-7 gap-x-12">
                        <Input
                            label="Organizer"
                            value={organizer}
                            name="organizer"
                            type="text"
                            onChange={handleChange}
                            required
                        />
                        <Input
                            label="Organizer Email"
                            value={organizerEmail}
                            name="organizerEmail"
                            type="email"
                            onChange={handleChange}
                            required
                        />
                        <Input
                            label="Organizer Phone Number"
                            value={organizerPhoneNumber}
                            name="organizerPhoneNumber"
                            type="text"
                            onChange={handleChange}
                            required
                        />

                        <Input
                            label="Event Price"
                            value={price}
                            name="price"
                            type="number"
                            step={0.001}
                            onChange={handleChange}
                        />
                    </div>
                </form>

                {/* Image and Tags */}
                <div className="flex flex-col lg:flex-row gap-y-7 gap-x-20 mt-7">
                    <div className="space-y-4 items-center gap-x-3 w-full lg:w-[30%]">
                        <div
                            className="border border-black border-dotted h-[200px] flex flex-col items-center justify-center rounded"
                            onClick={() =>
                                document.querySelector("#eventImgInputEl").click()
                            }
                        >
                            <input
                                type="file"
                                accept="image/*"
                                hidden
                                id="eventImgInputEl"
                                onChange={handleFileChange}
                            />

                            {eventImgUrl ? (
                                <img
                                    src={eventImgUrl}
                                    className="w-full h-full object-cover rounded"
                                />
                            ) : (
                                <>
                                    <MdOutlineCloudUpload size={70} />

                                    <Button className="flex items-center gap-3" size="sm">
                                        Upload Event Image
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>

                    <form className="flex-1" onSubmit={addTag}>
                        <div>
                            <Input
                                label="Tags"
                                value={tag}
                                name="tags"
                                type="text"
                                onChange={(e) => setTag(e.target.value)}
                                required
                            />
                            <span className="text-xs text-gray-500">
                                {" "}
                                Press Enter to add tags
                            </span>
                        </div>

                        <div className="flex-1 flex gap-x-3 gap-y-4 flex-wrap mt-8">
                            {tags.map((tag) => (
                                <p
                                    className="px-3 py-2 border rounded text-sm text-gray-700 border-gray-300 flex items-center gap-x-4"
                                    key={tag}
                                >
                                    {tag}

                                    <RxCross2
                                        className="cursor-pointer text-black"
                                        size="20px"
                                        onClick={removeTag(tag)}
                                    />
                                </p>
                            ))}
                        </div>
                    </form>
                </div>

                <div className="mt-5">
                    <Button color="blue" size="lg" form="postEventForm" type="submit">
                        {eventID ? "Update" : "POST Event"}
                    </Button>
                </div>
            </div>
        </>
    );
};

export default EventForm;
