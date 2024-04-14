import {
    Button,
    Chip,
    Dialog,
    DialogBody,
    DialogHeader,
    Option,
    Select,
    Typography,
} from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { useState } from "react";
import { v4 as uuid } from "uuid";
import { Loader, NoDataComponent, PageTitle, PaginationButton } from "../../components";
import { getRequest } from "../../utils";
import { Link } from "react-router-dom";

const Announcements = () => {
    const TABLE_HEAD = ["SN", "Subject", "Announced Date", "Use Type", "View Body"];

    const LIMIT = 10;

    const [page, setPage] = useState(1);
    const [userType, setUserType] = useState("");

    const { data: announcements, isLoading } = useQuery({
        queryKey: [page, userType, "announcements"],
        queryFn: async ({ queryKey }) => {
            const res = await getRequest({
                endpoint: `/announcements?page=${queryKey[0]}&userType=${queryKey[1]}`,
            });
            return res?.data || [];
        },
    });

    const TABLE_ROWS = announcements || [];

    return (
        <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3 h-full">
            {isLoading && <Loader />}

            <div className="flex flex-col md:flex-row gap-y-4 justify-between">
                <PageTitle title="Announcements" />

                <div className="flex flex-col md:flex-row gap-y-4 gap-x-4">
                    <div>
                        <Select
                            label="Select User Type"
                            onChange={(value) => setUserType(value)}
                        >
                            <Option value="">All</Option>
                            <Option value="mentor">Mentor</Option>
                            <Option value="user">User</Option>
                        </Select>
                    </div>

                    <div>
                        <Link to="new">
                            <Button color="black">New</Button>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="mt-10">
                {!isLoading && TABLE_ROWS.length === 0 && (
                    <NoDataComponent
                        message="NO ANNOUNCEMENTS FOUND"
                        imgWidth="md:w-[50%]"
                    />
                )}

                {TABLE_ROWS.length !== 0 && (
                    <>
                        <div className="overflow-scroll px-0">
                            <table className="w-full min-w-max table-auto text-left">
                                <thead>
                                    <tr>
                                        {TABLE_HEAD.map((head) => (
                                            <th
                                                key={uuid()}
                                                className="border-y border-blue-gray-100 bg-blue-gray-50/50 p-4"
                                            >
                                                <Typography
                                                    variant="small"
                                                    color="blue-gray"
                                                    className="font-normal leading-none opacity-70"
                                                >
                                                    {head}
                                                </Typography>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody>
                                    {TABLE_ROWS.map((announcement, index) => {
                                        const { subject, message, createdAt, userType } =
                                            announcement;

                                        const isLast = index === TABLE_ROWS.length - 1;
                                        const classes = isLast
                                            ? "p-4"
                                            : "p-4 border-b border-blue-gray-50";

                                        return (
                                            <tr key={uuid()}>
                                                <td className={classes}>
                                                    <Typography
                                                        variant="small"
                                                        color="blue-gray"
                                                        className="font-normal"
                                                    >
                                                        {index + 1}
                                                    </Typography>
                                                </td>

                                                <td className={classes}>
                                                    <Typography
                                                        variant="small"
                                                        color="blue-gray"
                                                        className="font-normal"
                                                    >
                                                        {subject}
                                                    </Typography>
                                                </td>

                                                <td className={classes}>
                                                    <Typography
                                                        variant="small"
                                                        color="blue-gray"
                                                        className="font-normal"
                                                    >
                                                        {format(
                                                            new Date(createdAt),
                                                            "MMMM d, yyyy hh:mm a"
                                                        )}
                                                    </Typography>
                                                </td>

                                                <td className={classes}>
                                                    <Chip
                                                        size="sm"
                                                        className="inline-flex"
                                                        variant="filled"
                                                        value={userType}
                                                        color={
                                                            userType === "user"
                                                                ? "green"
                                                                : userType === "mentor"
                                                                ? "blue"
                                                                : "amber"
                                                        }
                                                    />
                                                </td>

                                                {/* Body */}
                                                <td className={classes}>
                                                    <div>
                                                        <BodyContentDialog
                                                            body={message}
                                                        />
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                <PaginationButton
                    length={announcements?.length}
                    limit={LIMIT}
                    page={page}
                    setPage={setPage}
                />
            </div>
        </div>
    );
};

const BodyContentDialog = ({ body }) => {
    const [isOpen, setIsOpen] = useState(false);

    const handleOpen = () => {
        setIsOpen(!isOpen);
    };

    return (
        <>
            <Button size="sm" color="blue" onClick={() => setIsOpen(true)}>
                View Message
            </Button>

            <Dialog
                open={isOpen}
                onClose={handleOpen}
                title="Request Body"
                handler={handleOpen}
                size="lg"
            >
                <DialogHeader>
                    <Typography variant="h5" color="blue-gray">
                        Announcement Message
                    </Typography>
                </DialogHeader>
                <DialogBody>
                    <div
                        dangerouslySetInnerHTML={{ __html: body }}
                        className="unreset text-black"
                    ></div>
                </DialogBody>
            </Dialog>
        </>
    );
};

export default Announcements;
