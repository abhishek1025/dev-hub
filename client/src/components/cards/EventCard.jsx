/* eslint-disable react/prop-types */
import { Button, Chip, Typography } from "@material-tailwind/react";
import { differenceInDays, format } from "date-fns";
import { useState } from "react";
import { BsTags } from "react-icons/bs";
import { CiGlobe, CiLocationOn, CiMail } from "react-icons/ci";
import { GoOrganization } from "react-icons/go";
import { IoCalendarClearOutline, IoCallOutline, IoTrophyOutline } from "react-icons/io5";
import { MdDelete, MdEdit } from "react-icons/md";
import { TfiAnnouncement } from "react-icons/tfi";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";
import { v4 as uuid } from "uuid";
import { deleteRequest, formatImageUrl, useUserAuthContext } from "../../utils";
import { Loader } from "../ui";
import { LiaUserSolid } from "react-icons/lia";

const EventCard = ({ event, refetch }) => {
    const [searchParams, setSearchParams] = useSearchParams();
    const { userID } = useParams();
    const { currentUser } = useUserAuthContext();
    const navigate = useNavigate();

    const {
        _id,
        eventName,
        startDate,
        endDate,
        registrationEndDate,
        eventType,
        eventFormat,
        location,
        eventURL,
        eventImage,
        organizer,
        organizerEmail,
        organizerPhoneNumber,
        price,
        tags,
        user,
    } = event;

    const diffInDays = differenceInDays(new Date(registrationEndDate), new Date());

    const deleteEvent = () => {
        Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        }).then(async (result) => {
            if (result.isConfirmed) {
                const res = await deleteRequest({
                    endpoint: `/events/${_id}`,
                });

                if (res.ok) {
                    Swal.fire({
                        title: "Deleted!",
                        text: res.message,
                        icon: "success",
                    });

                    refetch();

                    return;
                }

                Swal.fire({
                    title: "Error!",
                    text: res.message,
                    icon: "error",
                });
            }
        });
    };

    return (
        <>
            <div className="flex flex-col lg:flex-row gap-x-10 border  border-gray-300 relative">
                {searchParams.get("tab") === "Events" && userID === currentUser?._id && (
                    <div className=" lg:absolute lg:right-2 lg:top-2 flex justify-end gap-x-3  mt-2 mr-2">
                        <button className="cursor-pointer" onClick={deleteEvent}>
                            <MdDelete
                                size={25}
                                className="text-red-600 hover:text-red-800"
                            />
                        </button>

                        <button
                            className="cursor-pointer"
                            onClick={() => navigate(`/events/edit/${_id}`)}
                        >
                            <MdEdit
                                size={25}
                                className="text-green-600 hover:text-green-800"
                            />
                        </button>
                    </div>
                )}

                <div className="flex flex-col lg:flex-row  gap-x-10 flex-1 py-3 px-2">
                    {/* Image */}
                    <div className="flex items-center justify-center md:justify-start mb-4 lg:mb-0">
                        <img
                            src={formatImageUrl(eventImage)}
                            className="h-[150px] w-full lg:w-[150px] object-cover"
                        />
                    </div>

                    <div>
                        {/* Title */}
                        <Typography variant="h5">{eventName}</Typography>

                        <div className="flex flex-col md:flex-row lg:items-center gap-x-10  md:text-sm my-4">
                            <div className="flex flex-col gap-y-3 mt-3 lg:mt-0">
                                {diffInDays < 0 ? (
                                    <Chip
                                        value="Registration Closed"
                                        color="red"
                                        className="rounded w-40"
                                        size="sm"
                                    />
                                ) : (
                                    <Chip
                                        value={`${diffInDays} day(s) left`}
                                        color="blue"
                                        size="sm"
                                        className="rounded w-32 text-xs"
                                    />
                                )}

                                {/* Phone Number */}
                                <div className="flex gap-x-2 items-center">
                                    <IoCallOutline size={20} />
                                    <span>{organizerPhoneNumber}</span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-y-3 mt-3 lg:mt-0">
                                {/* Location */}
                                <div className="flex gap-x-2 items-center">
                                    <CiGlobe size={20} />
                                    <span>{eventFormat}</span>
                                </div>

                                {/* Organizer Email */}
                                <div className="flex gap-x-2 items-center">
                                    <CiMail size={20} />
                                    <span>{organizerEmail}</span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-y-3 mt-3 lg:mt-0">
                                {/* Location */}
                                <div className="flex gap-x-2 items-center">
                                    <CiLocationOn size={20} />
                                    <span>{location ? location : "NA"}</span>
                                </div>

                                {/* Location */}
                                <div className="flex gap-x-2 items-center">
                                    <TfiAnnouncement size={20} />
                                    <span>{eventType}</span>
                                </div>
                            </div>
                        </div>

                        {diffInDays < 0 ? (
                            <Button size="sm" disabled>
                                Register
                            </Button>
                        ) : (
                            <a href={eventURL} target="_blank" rel="noreferrer">
                                <Button size="sm" disabled={diffInDays < 0}>
                                    Register
                                </Button>
                            </a>
                        )}
                    </div>
                </div>
                <div className="w-full lg:w-[30%] lg:border-l border-gray-300 pl-2 lg:pl-7 pb-4 pt-3  space-y-4">
                    <div className="flex gap-x-2 items-center">
                        <GoOrganization size={20} />
                        <Chip
                            value={organizer}
                            variant="outlined"
                            color="blue"
                            size="sm"
                            className="rounded-full"
                        />
                    </div>

                    <div className="flex gap-x-2 items-center">
                        <LiaUserSolid size={20} />
                        <Link to={`/profile/${user._id}`}>
                            <p className="text-sm text-gray-700">Posted By {user.name}</p>
                        </Link>
                    </div>

                    <div className="flex gap-x-2 items-center">
                        <IoCalendarClearOutline size={20} />
                        <p className="text-sm text-gray-700">
                            {format(new Date(startDate), "MMM dd, yyyy")} -{" "}
                            {format(new Date(endDate), "MMM dd, yyyy")}
                        </p>
                    </div>

                    <div className="flex gap-x-2 items-center">
                        <IoTrophyOutline size={20} />
                        <p className="text-sm text-gray-700">
                            {" "}
                            {price ? `NPR ${price}` : "NA"}
                        </p>
                    </div>

                    <div className="flex gap-x-2">
                        <BsTags size={20} />
                        <div className="text-xs flex gap-x-2 gap-y-3 flex-wrap flex-1">
                            {tags.map((tag) => (
                                <span
                                    className="px-2 py-1 rounded bg-blue-100 text-blue-700"
                                    key={uuid()}
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default EventCard;
