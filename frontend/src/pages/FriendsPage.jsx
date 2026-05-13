import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getUserFriends } from "../lib/api";
import NoFriendFound from "../components/NoFriendFound";
import { getLanguageFlag } from "../components/FriendCard";

const FriendsPage = () => {
  const [search, setSearch] = useState("");

  const {
    data: friends = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["friends"],
    queryFn: getUserFriends,
  });

  if (isLoading) return <div className="text-center py-10">Loading...</div>;
  if (isError)
    return <div className="text-center py-10">Error: {error.message}</div>;

  const filteredFriends = friends.filter(
    (f) => f.fullName && f.fullName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center">Your Friends</h1>

      {/* Search Bar */}
      <input
        type="text"
        placeholder="Search friends..."
        className="input input-bordered w-full mb-6"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Friends List */}
      {filteredFriends.length === 0 ? (
        <NoFriendFound message="You haven’t added any friends yet." />
      ) : (
        <div className="flex flex-col gap-4">
          {filteredFriends.map((friend) => (
            <div
              key={friend._id}
              className="bg-base-100 border border-base-300 rounded-xl shadow-sm hover:shadow-md transition-shadow p-4 flex items-center gap-4"
            >
              {/* Avatar */}
              <div className="avatar flex-shrink-0">
                <div className="w-16 h-16 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2 overflow-hidden">
                  <img
                    src={friend.profilePicture}
                    alt={friend.fullName}
                    className="object-cover w-full h-full"
                  />
                </div>
              </div>

              {/* Friend Info */}
              <div className="flex-1 flex flex-col justify-center gap-1">
                <h2 className="text-lg font-semibold">{friend.fullName}</h2>
                <div className="flex flex-wrap gap-2 mt-1">
                  <span className="badge badge-primary badge-outline text-xs flex items-center gap-1">
                    {getLanguageFlag(friend.nativeLanguage)}
                    {friend.nativeLanguage}
                  </span>
                  <span className="badge badge-secondary badge-outline text-xs flex items-center gap-1">
                    {getLanguageFlag(friend.learningLanguage)}
                    {friend.learningLanguage}
                  </span>
                </div>
              </div>

              {/* Message Button */}
              <div className="flex-shrink-0">
                <Link to={`/chat/${friend._id}`} className="btn btn-primary">
                  Message
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FriendsPage;
