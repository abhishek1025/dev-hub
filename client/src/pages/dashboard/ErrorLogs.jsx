import {
    Button,
    Chip,
    Dialog,
    DialogBody,
    DialogFooter,
    DialogHeader,
    Input,
    Option,
    Select,
    Typography,
} from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { useRef, useState } from "react";
import { FaSearch } from "react-icons/fa";
import { v4 as uuid } from "uuid";
import { Loader, NoDataComponent, PageTitle, PaginationButton } from "../../components";
import { getRequest, useDebounce } from "../../utils";
import { toast } from "react-toastify";

const ErrorLogs = () => {
    const LIMIT = 10;

    const [searchText, setSearchText] = useState("");
    const [httpMethod, setHttpMethod] = useState("");
    const [page, setPage] = useState(1);

    const debouncedSearchTextValue = useDebounce(searchText, 1000);

    const { data: errorLogs, isLoading } = useQuery({
        queryKey: [debouncedSearchTextValue, page, httpMethod, "Users"],
        queryFn: async ({ queryKey }) => {
            const [_searchText, _page, _httpMethod] = queryKey;

            const queryString = `search=${_searchText}&page=${_page}&limit=${LIMIT}&httpMethod=${_httpMethod}`;

            const res = await getRequest({
                endpoint: `/error-logs?${queryString}`,
            });

            return res?.data || [];
        },
    });

    // Example mapping of HTTP methods to colors
    const methodColors = {
        GET: "green",
        POST: "blue",
        PUT: "orange",
        DELETE: "red",
        PATCH: "purple",
    };

    const getColorForStatusCode = (statusCode) => {
        if (statusCode >= 100 && statusCode < 200) {
            return "blue";
        } else if (statusCode >= 200 && statusCode < 300) {
            return "green";
        } else if (statusCode >= 300 && statusCode < 400) {
            return "teal";
        } else if (statusCode >= 400 && statusCode < 500) {
            return "orange";
        } else if (statusCode >= 500 && statusCode < 600) {
            return "red";
        } else {
            return "gray"; // Default/fallback color
        }
    };

    const HttpRequestChip = ({ method }) => (
        <Chip
            size="sm"
            className="inline-flex"
            variant="ghost"
            value={method}
            color={methodColors[method] || "gray"} // Use the method to determine the color
        />
    );

    const TABLE_HEAD = [
        "Endpoint",
        "Method",
        "Status Code",
        "Message",
        "Date",
        "Body",
        "Stack",
    ];

    const TABLE_ROWS = errorLogs || [];

    if (isLoading) {
        return (
            <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3 h-full">
                <div className="flex flex-col md:flex-row gap-y-4 justify-between">
                    <PageTitle title="Error Logs" />

                    <div className="flex flex-col md:flex-row gap-y-4 gap-x-4">
                        <div className="w-72">
                            <Input
                                label="Search Logs"
                                icon={<FaSearch />}
                                type="text"
                                onChange={(e) => setSearchText(e.target.value)}
                                value={searchText}
                            />
                        </div>

                        <div>
                            <Select
                                label="Select HTTP Method"
                                onChange={(value) => setHttpMethod(value)}
                            >
                                <Option value="">All</Option>
                                <Option value="GET">GET</Option>
                                <Option value="POST">POST</Option>
                                <Option value="PUT">PUT</Option>
                                <Option value="PATCH">PATCH</Option>
                                <Option value="DELETE">DELETE</Option>
                            </Select>
                        </div>
                    </div>
                </div>

                <Loader />
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3">
            <div className="flex flex-col md:flex-row gap-y-4 justify-between">
                <PageTitle title="Error Logs" />

                <div className="flex flex-col md:flex-row gap-y-4 gap-x-4">
                    <div className="w-72">
                        <Input
                            label="Search Logs"
                            icon={<FaSearch />}
                            type="text"
                            onChange={(e) => setSearchText(e.target.value)}
                            value={searchText}
                        />
                    </div>

                    <div>
                        <Select
                            label="Select HTTP Method"
                            onChange={(value) => setHttpMethod(value)}
                        >
                            <Option value="">All</Option>
                            <Option value="GET">GET</Option>
                            <Option value="POST">POST</Option>
                            <Option value="PUT">PUT</Option>
                            <Option value="PATCH">PATCH</Option>
                            <Option value="DELETE">DELETE</Option>
                        </Select>
                    </div>
                </div>
            </div>

            <div className="mt-10">
                {TABLE_ROWS.length === 0 && (
                    <NoDataComponent
                        message="NO ERROR LOGS FOUND"
                        imgWidth="md:w-[50%]"
                    />
                )}
                {TABLE_ROWS.length !== 0 && (
                    <>
                        <div className="overflow-scroll px-0">
                            <table className="w-full table-auto text-left">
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
                                    {TABLE_ROWS.map((errorLog, index) => {
                                        const {
                                            method,
                                            path,
                                            message,
                                            createdAt,
                                            statusCode,
                                            stack,
                                            body,
                                        } = errorLog;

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
                                                        {path}
                                                    </Typography>
                                                </td>
                                                <td className={classes}>
                                                    <div>
                                                        {
                                                            <HttpRequestChip
                                                                method={method}
                                                            />
                                                        }
                                                    </div>
                                                </td>

                                                <td className={classes}>
                                                    <Chip
                                                        size="sm"
                                                        className="inline-flex"
                                                        variant="filled"
                                                        value={statusCode}
                                                        color={getColorForStatusCode(
                                                            parseInt(statusCode)
                                                        )}
                                                    />
                                                </td>

                                                <td className={classes}>
                                                    <Typography
                                                        variant="small"
                                                        color="blue-gray"
                                                        className="font-normal"
                                                    >
                                                        {message}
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

                                                {/* Body */}
                                                <td className={classes}>
                                                    <div>
                                                        {body ? (
                                                            <BodyContentDialog
                                                                body={body}
                                                            />
                                                        ) : (
                                                            <Button
                                                                size="sm"
                                                                color="blue"
                                                                disabled
                                                            >
                                                                View
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Error Stack */}
                                                <td className={classes}>
                                                    <div>
                                                        {stack ? (
                                                            <ErrorStackDialog
                                                                stack={stack}
                                                            />
                                                        ) : (
                                                            <Button
                                                                size="sm"
                                                                color="green"
                                                                disabled
                                                            >
                                                                View
                                                            </Button>
                                                        )}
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
                    length={errorLogs?.length}
                    limit={LIMIT}
                    page={page}
                    setPage={setPage}
                />
            </div>
        </div>
    );
};

export default ErrorLogs;

const BodyContentDialog = ({ body }) => {
    const [isOpen, setIsOpen] = useState(false);

    const handleOpen = () => {
        setIsOpen(!isOpen);
    };

    return (
        <>
            <Button size="sm" color="blue" onClick={() => setIsOpen(true)}>
                View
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
                        Request Body
                    </Typography>
                </DialogHeader>
                <DialogBody className="overflow-auto">
                    <div>
                        <pre>{JSON.stringify(body, null, 2)}</pre>
                    </div>
                </DialogBody>
            </Dialog>
        </>
    );
};

const ErrorStackDialog = ({ stack }) => {
    const contentRef = useRef(null);

    const [isOpen, setIsOpen] = useState(false);

    const handleOpen = () => {
        setIsOpen(!isOpen);
    };

    const handleCopy = () => {
        navigator.clipboard
            .writeText(contentRef.current.innerText)
            .then(() => {
                handleOpen();
                toast.success("Content copied to clipboard");
            })
            .catch((err) => {
                console.error("Failed to copy:", err); // Error handling
            });
    };

    return (
        <>
            <Button size="sm" color="green" onClick={() => setIsOpen(true)}>
                View
            </Button>

            <Dialog
                open={isOpen}
                onClose={handleOpen}
                title="Request Body"
                handler={handleOpen}
                size="xl"
            >
                <DialogHeader>
                    <Typography variant="h5" color="blue-gray">
                        Error Stack
                    </Typography>
                </DialogHeader>
                <DialogBody>
                    <div className="overflow-scroll text-black pb-7">
                        <pre className="text-sm" ref={contentRef} id="dialogContent">
                            {stack}
                        </pre>
                    </div>
                </DialogBody>

                <DialogFooter>
                    <div className="space-x-4">
                        <Button color="red" variant="text" size="sm" onClick={handleOpen}>
                            Close
                        </Button>
                        <Button color="green" size="sm" onClick={handleCopy}>
                            Copy
                        </Button>
                    </div>
                </DialogFooter>
            </Dialog>
        </>
    );
};
