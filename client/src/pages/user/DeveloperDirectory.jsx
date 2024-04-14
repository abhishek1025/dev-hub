import { Input, Option, Select } from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FaSearch } from "react-icons/fa";
import { Link } from "react-router-dom";
import { v4 as uuid } from "uuid";
import DeveloperImage from "../../assets/images/Developer.jpeg";
import { Loader, PageTitle, PaginationButton, UserProfileCard } from "../../components";
import { getRequest, useDebounce } from "../../utils";

const DeveloperDirectory = () => {
    const LIMIT = 6;

    const [searchText, setSearchText] = useState("");

    const debouncedSearchTextValue = useDebounce(searchText, 1000);

    const [role, setRole] = useState("");

    const [page, setPage] = useState(1);

    const { data: users, isLoading } = useQuery({
        queryKey: [debouncedSearchTextValue, role, page, LIMIT, "Users"],
        queryFn: async ({ queryKey }) => {
            const [_searchText, _role, _page, _limit] = queryKey;

            const queryString = `role=${_role}&search=${_searchText}&page=${_page}&limit=${_limit}`;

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

            <PaginationButton
                length={users?.length}
                limit={LIMIT}
                page={page}
                setPage={setPage}
            />
        </div>
    );
};

export default DeveloperDirectory;
