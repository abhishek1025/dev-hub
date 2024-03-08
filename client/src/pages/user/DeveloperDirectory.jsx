import { Button, Input, Option, Select, Typography } from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FaSearch } from "react-icons/fa";
import { Link } from "react-router-dom";
import { v4 as uuid } from "uuid";
import DeveloperImage from "../../assets/images/Developer.jpeg";
import { Loader, PageTitle, UserProfileCard } from "../../components";
import { getRequest, useDebounce, useUserAuthContext } from "../../utils";

const DeveloperDirectory = () => {
    const [searchText, setSearchText] = useState("");

    const debouncedSearchTextValue = useDebounce(searchText, 1000);

    const [role, setRole] = useState("");

    const [page, setPage] = useState(1);

    const { currentUser } = useUserAuthContext();

    const { data: users, isLoading } = useQuery({
        queryKey: [debouncedSearchTextValue, role, "Users"],
        queryFn: async ({ queryKey }) => {
            const [_searchText, _role] = queryKey;

            const queryString = `role=${_role}&search=${_searchText}&page=${page}`;

            const res = await getRequest({
                endpoint: `/users/user-profiles?${queryString}`,
            });

            return res?.data || [];
        },
    });

    if (isLoading) {
        return (
            <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3 h-full">
                <div className="flex flex-col md:flex-row gap-y-4 justify-between">
                    <PageTitle title="Developers" />

                    <div className="flex flex-col md:flex-row gap-y-4 gap-x-4">
                        <div>
                            <Input
                                label="Search Developer"
                                icon={<FaSearch />}
                                type="text"
                            />
                        </div>
                        <Select
                            label="Select User Type"
                            onChange={(value) => setRole(value)}
                        >
                            <Option value="user">Users</Option>
                            <Option value="mentor">Mentors</Option>
                            <Option value="">Both users and Mentors</Option>
                        </Select>
                    </div>
                </div>

                <Loader />
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3 relative">
            {/* Title */}
            <div className="flex flex-col md:flex-row gap-y-4 justify-between">
                <PageTitle title="Developers" />

                <div className="flex flex-col md:flex-row gap-y-4 gap-x-4">
                    <Input
                        label="Search Developer"
                        onChange={(e) => setSearchText(e.target.value)}
                        icon={<FaSearch />}
                        type="text"
                        value={searchText}
                    />
                    <Select label="Select User Type" onChange={(value) => setRole(value)}>
                        <Option value="user">Users</Option>
                        <Option value="mentor">Mentors</Option>
                        <Option value="">Both users and Mentors</Option>
                    </Select>
                </div>
            </div>

            {/* Display the div when there are no users */}
            {users?.length === 0 && (
                <div className="flex justify-center flex-col items-center">
                    <img
                        src={DeveloperImage}
                        alt="No USER"
                        className="w-full md:w-[40%]"
                    />
                    <div className="text-center space-y-1 mt-4">
                        <h2 className="text-lg font-bold">
                            NO DEVELOPERS FOUND AT THE MOMENT
                        </h2>
                    </div>
                </div>
            )}

            <div className="mt-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {users?.map((user) => (
                        <Link to={`/profile/${user._id}`} key={uuid()}>
                            <UserProfileCard key={user._id} user={user} />
                        </Link>
                    ))}
                </div>
            </div>

            {/* Pagination buttons */}
            {((page === 1 && users?.length === 10) || page !== 1) && (
                <div className="flex items-center justify-between pt-14">
                    <Typography
                        variant="paragraph"
                        color="blue-gray"
                        className="font-semibold"
                    >
                        Page {page}
                    </Typography>

                    <div className="flex gap-2">
                        <Button
                            variant="outlined"
                            type="button"
                            size="sm"
                            onClick={() =>
                                page !== 1 && setPage((prevPage) => prevPage - 1)
                            }
                            disabled={page === 1}
                        >
                            Previous
                        </Button>

                        <Button
                            type="button"
                            variant="outlined"
                            size="sm"
                            onClick={() =>
                                users?.length === 10 &&
                                setPage((prevPage) => prevPage + 1)
                            }
                            disabled={users?.length !== 10}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DeveloperDirectory;
