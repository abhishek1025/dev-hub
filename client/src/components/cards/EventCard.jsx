/* eslint-disable react/prop-types */
import { Button, Chip, Typography } from "@material-tailwind/react";
import { differenceInDays, format } from "date-fns";
import { BsTags } from "react-icons/bs";
import { CiGlobe, CiLocationOn, CiMail } from "react-icons/ci";
import { GoOrganization } from "react-icons/go";
import { IoCalendarClearOutline, IoCallOutline, IoTrophyOutline } from "react-icons/io5";
import { TfiAnnouncement } from "react-icons/tfi";
import { getFormattedUserImageURL } from "../../utils";
import { v4 as uuid } from "uuid";

const EventCard = ({ event }) => {
    const {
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
    } = event;

    return (
        <div className="flex flex-col lg:flex-row gap-x-10 border  border-gray-300">
            <div className="flex flex-col lg:flex-row  gap-x-10 flex-1 py-3 px-2">
                {/* Image */}
                <div className="flex items-center justify-center md:justify-start mb-4 lg:mb-0">
                    <img
                        src={getFormattedUserImageURL(eventImage)}
                        className="h-[200px] w-full lg:w-[200px] object-cover"
                    />
                </div>

                {/* Title */}
                <div>
                    <Typography variant="h4">{eventName}</Typography>

                    <div className="flex flex-col md:flex-row lg:items-center gap-x-10  md:text-sm">
                        <div className="flex flex-col gap-y-5 mt-4">
                            <Chip
                                value={`${
                                    differenceInDays(
                                        new Date(registrationEndDate),
                                        new Date()
                                    ) + 1
                                } day(s) left`}
                                color="blue"
                                className="rounded-full w-28"
                            />

                            {/* Phone Number */}
                            <div className="flex gap-x-2 items-center">
                                <IoCallOutline size={20} />
                                <span>{organizerPhoneNumber}</span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-y-5 mt-4">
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

                        <div className="flex flex-col gap-y-5 mt-4">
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

                    <a href={eventURL} target="_blank" rel="noreferrer">
                        <Button className="mt-8" size="sm">
                            Register
                        </Button>
                    </a>
                </div>
            </div>
            <div className="w-full lg:w-[28%] lg:border-l border-gray-300 pl-2 lg:pl-7 pb-4 pt-5 lg:pt-7  space-y-4">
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
    );
};

export default EventCard;
