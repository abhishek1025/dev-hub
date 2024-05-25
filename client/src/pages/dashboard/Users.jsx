import {
    Avatar,
    Button,
    Chip,
    Input,
    Option,
    Select,
    Switch,
    Typography,
} from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { useState } from "react";
import { FaSearch } from "react-icons/fa";
import { v4 as uuid } from "uuid";
import { Loader, NoDataComponent, PageTitle, PaginationButton } from "../../components";
import {
    formatImageUrl,
    getRequest,
    patchRequest,
    showNotification,
    useDebounce,
} from "../../utils";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

const Users = () => {
    const LIMIT = 10;

    const [searchText, setSearchText] = useState("");

    const debouncedSearchTextValue = useDebounce(searchText, 1000);

    const [role, setRole] = useState("");
    const [accountStatus, setAccountStatus] = useState("");

    const [page, setPage] = useState(1);

    const {
        data: users,
        isLoading,
        refetch,
    } = useQuery({
        queryKey: [debouncedSearchTextValue, role, page, accountStatus, "Users"],
        queryFn: async ({ queryKey }) => {
            const [_searchText, _role, _page, _accountStatus] = queryKey;

            const queryString = `role=${_role}&search=${_searchText}&page=${_page}&limit=${LIMIT}&accountStatus=${_accountStatus}`;

            const res = await getRequest({
                endpoint: `/users/user-profiles?${queryString}`,
            });

            return res?.data || [];
        },
    });

    const TABLE_HEAD = [
        "User",
        "Addresses",
        "Points",
        "Role",
        "Last Active",
        "Registered Date",
        "Activate/Deactivate",
    ];

    const TABLE_ROWS = users || [];

    const manageAccountStatus = (userID) => async (e) => {
        const deactivate = e.target.checked;

        const accountStatus = deactivate ? "deactivate" : "active";

        Swal.fire({
            title: "Are you sure?",
            text: `This account will be ${
                accountStatus === "active" ? "activated" : "deactivated"
            }!!`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
        }).then(async (result) => {
            if (result.isDismissed || result.isDenied) {
                e.target.checked = !deactivate;
                return;
            }

            if (result.isConfirmed) {
                const res = await patchRequest({
                    endpoint: "/users/manage-account-status",
                    data: { accountStatus, userID },
                });

                if (res.ok) {
                    showNotification({
                        icon: "success",
                        title: "Success!!",
                        message: `Account is ${
                            accountStatus === "active" ? "activated" : "deactivated"
                        } successfully`,
                    });
                    refetch();
                    return;
                }

                 showNotification({
                     icon: "error",
                     title: "Error!!",
                     message: res.message,
                 });


            }
        });
    };

    if (isLoading) {
        return (
            <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3 h-full">
                <div className="flex flex-col md:flex-row gap-y-4 justify-between">
                    <PageTitle title="User Management" />

                    <div className="flex flex-col md:flex-row gap-y-4 gap-x-4">
                        <div className="w-72">
                            <Input
                                label="Search User"
                                icon={<FaSearch />}
                                type="text"
                                onChange={(e) => setSearchText(e.target.value)}
                                value={searchText}
                            />
                        </div>
                        <div>
                            <Select
                                label="Select User Type"
                                onChange={(value) => setRole(value)}
                            >
                                <Option value="user">Users</Option>
                                <Option value="mentor">Mentors</Option>
                                <Option value="">Both users and Mentors</Option>
                            </Select>
                        </div>

                        <div>
                            <Select
                                label="Select Account Status"
                                onChange={(value) => setAccountStatus(value)}
                            >
                                <Option value="">All</Option>
                                <Option value="active">Active Accounts</Option>
                                <Option value="deactivate">Deactivated Accounts</Option>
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
                <PageTitle title="User Management" />

                <div className="flex flex-col md:flex-row gap-y-4 gap-x-4">
                    <div className="w-72">
                        <Input
                            label="Search User"
                            icon={<FaSearch />}
                            type="text"
                            onChange={(e) => setSearchText(e.target.value)}
                            value={searchText}
                        />
                    </div>
                    <div>
                        <Select
                            label="Select User Type"
                            onChange={(value) => setRole(value)}
                        >
                            <Option value="user">Users</Option>
                            <Option value="mentor">Mentors</Option>
                            <Option value="">Both users and Mentors</Option>
                        </Select>
                    </div>

                    <div>
                        <Select
                            label="Select Account Status"
                            onChange={(value) => setAccountStatus(value)}
                        >
                            <Option value="">All</Option>
                            <Option value="active">Active Accounts</Option>
                            <Option value="deactivate">Deactivated Accounts</Option>
                        </Select>
                    </div>
                </div>
            </div>

            <div className="mt-10">
                {TABLE_ROWS.length === 0 && (
                    <NoDataComponent message="NO USERS FOUND" imgWidth="md:w-[50%]" />
                )}
                {TABLE_ROWS.length !== 0 && (
                    <>
                        <div className="px-0">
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
                                    {TABLE_ROWS.map((user, index) => {
                                        const {
                                            name,
                                            email,
                                            createdAt,
                                            address,
                                            points,
                                            role,
                                            userImg,
                                            lastLogInDate,
                                            accountStatus,
                                        } = user;

                                        const isLast = index === TABLE_ROWS.length - 1;
                                        const classes = isLast
                                            ? "p-4"
                                            : "p-4 border-b border-blue-gray-50";

                                        return (
                                            <tr key={uuid()}>
                                                <td className={classes}>
                                                    <div className="flex items-center gap-3">
                                                        <Avatar
                                                            src={formatImageUrl(userImg)}
                                                            alt={name}
                                                            size="sm"
                                                        />
                                                        <div className="flex flex-col">
                                                            <Typography
                                                                variant="small"
                                                                color="blue-gray"
                                                                className="font-normal"
                                                            >
                                                                {name}
                                                            </Typography>
                                                            <Typography
                                                                variant="small"
                                                                color="blue-gray"
                                                                className="font-normal opacity-70"
                                                            >
                                                                {email}
                                                            </Typography>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className={classes}>
                                                    <Typography
                                                        variant="small"
                                                        color="blue-gray"
                                                        className="font-normal"
                                                    >
                                                        {address}
                                                    </Typography>
                                                </td>
                                                <td className={classes}>
                                                    <div>
                                                        <Chip
                                                            size="sm"
                                                            className="text-center"
                                                            variant="ghost"
                                                            value={points}
                                                            color="blue-gray"
                                                        />
                                                    </div>
                                                </td>
                                                <td className={classes}>
                                                    <div>
                                                        <Chip
                                                            value={role}
                                                            size="sm"
                                                            className="text-center"
                                                            color={
                                                                role === "user"
                                                                    ? "light-blue"
                                                                    : "green"
                                                            }
                                                        />
                                                    </div>
                                                </td>

                                                <td className={classes}>
                                                    <Typography
                                                        variant="small"
                                                        color="blue-gray"
                                                        className="font-normal"
                                                    >
                                                        {lastLogInDate
                                                            ? format(
                                                                  new Date(lastLogInDate),
                                                                  "MMMM d, yyyy hh:mm a"
                                                              )
                                                            : "Not Active"}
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
                                                            "MMMM d, yyyy"
                                                        )}
                                                    </Typography>
                                                </td>
                                                <td className={classes}>
                                                    <Switch
                                                        color="green"
                                                        defaultChecked={
                                                            accountStatus === "deactivate"
                                                        }
                                                        onChange={manageAccountStatus(
                                                            user._id
                                                        )}
                                                    />
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <PaginationButton
                            length={users?.length}
                            limit={LIMIT}
                            page={page}
                            setPage={setPage}
                        />
                    </>
                )}
            </div>
        </div>
    );
};

export default Users;
