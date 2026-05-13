import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  MapPinIcon,
  UserIcon,
  UserPlusIcon,
  Loader2,
  CheckCircleIcon,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getOutgoingFriendReqs,
  getRecomendedUsers,
  getUserFriends,
  sendFriendRequest,
} from "../lib/api";
import { getLanguageFlag } from "../components/FriendCard";
import NoFriendFound from "../components/NoFriendFound";
import FriendCard from "../components/FriendCard";

const HomePage = () => {
  const queryClient = useQueryClient();
  const [outgoingRequestsIds, setOutgoingRequestsIds] = useState(new Set());

  const { data: friends = [], isLoading: loadingFriends } = useQuery({
    queryKey: ["friends"],
    queryFn: getUserFriends,
  });

  const { data: recomendedUsers = [], isLoading: loadingUsers } = useQuery({
    queryKey: ["users"],
    queryFn: getRecomendedUsers,
  });

  const { data: outgoingFriendReqs } = useQuery({
    queryKey: ["outgoingFriendReqs"],
    queryFn: getOutgoingFriendReqs,
  });

  const { mutate: sendRequestMutation, isPending } = useMutation({
    mutationFn: sendFriendRequest,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["outgoingFriendReqs"] }),
  });

  useEffect(() => {
    const ids = new Set();
    if (outgoingFriendReqs && outgoingFriendReqs.length > 0) {
      outgoingFriendReqs.forEach((req) => {
        ids.add(req.recipient._id);
      });
    }
    setOutgoingRequestsIds(ids);
  }, [outgoingFriendReqs]);

  return (
    <div className="p-6 lg:p-10">
      <div className="container mx-auto max-w-6xl space-y-16">
        {/* Friends Section */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <h2 className="text-3xl font-bold tracking-tight">Your Friends</h2>
          <Link
            to="/notifications"
            className="btn btn-outline btn-sm rounded-full flex items-center gap-2"
          >
            <UserIcon className="w-4 h-4" />
            Friend Requests
          </Link>
        </div>

        {loadingFriends ? (
          <div className="flex justify-center py-10">
            <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        ) : friends.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {friends.map((friend) => (
              <FriendCard key={friend._id} friend={friend} />
            ))}
          </div>
        ) : (
          <div className="text-center">
            <NoFriendFound message="You haven’t added any friends yet." />
          </div>
        )}

        {/* Meet New Learners Section */}
        <section>
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">
                  Meet new Learners
                </h2>
                <p className="opacity-70">
                  Discover perfect language exchange partners based on your
                  profile.
                </p>
              </div>
            </div>
          </div>

          {loadingUsers ? (
            <div className="flex justify-center py-10">
              <Loader2 className="animate-spin w-8 h-8 text-primary" />
            </div>
          ) : recomendedUsers.length === 0 ? (
            <div className="text-center">
              <NoFriendFound message="No recommended users available." />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {recomendedUsers.map((user) => {
                const hasRequestBeenSent = outgoingRequestsIds.has(user._id);
                return (
                  <div
                    key={user._id}
                    className="rounded-2xl border border-base-300 bg-base-100 shadow-sm hover:shadow-md transition-all duration-300"
                  >
                    <div className="p-5 space-y-4">
                      {/* User Info */}
                      <div className="flex items-center gap-3">
                        <div className="avatar w-16 h-16 rounded-full overflow-hidden border border-base-300">
                          <img
                            src={user.profilePicture}
                            alt={user.fullName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">
                            {user.fullName}
                          </h3>
                          {user.location && (
                            <div className="flex items-center text-sm text-muted-foreground mt-1">
                              <MapPinIcon className="w-4 h-4 mr-1" />
                              {user.location}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Languages */}
                      <div className="flex flex-wrap gap-2">
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-secondary/10 text-secondary flex items-center gap-1">
                          {getLanguageFlag(user.nativeLanguage)}
                          Native: {Capitalized(user.nativeLanguage)}
                        </span>
                        <span className="px-2 py-1 rounded-full text-xs font-medium border border-base-300 flex items-center gap-1">
                          {getLanguageFlag(user.learningLanguage)}
                          Learning: {Capitalized(user.learningLanguage)}
                        </span>
                      </div>

                      {/* Bio */}
                      {user.bio && (
                        <div className="mt-2">
                          <h4 className="font-semibold text-sm">About</h4>
                          <p className="text-sm text-muted-foreground line-clamp-3">
                            {user.bio}
                          </p>
                        </div>
                      )}

                      {/* Friend Request Button */}
                      <button
                        className={`w-full btn rounded-full mt-2 ${
                          hasRequestBeenSent || isPending
                            ? "btn-disabled"
                            : "btn-primary"
                        }`}
                        onClick={() => sendRequestMutation(user._id)}
                        disabled={hasRequestBeenSent || isPending}
                      >
                        {hasRequestBeenSent ? (
                          <>
                            <CheckCircleIcon className="w-4 h-4 mr-1" />
                            Request Sent
                          </>
                        ) : (
                          <>
                            <UserPlusIcon className="w-4 h-4 mr-1" />
                            Send Friend Request
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default HomePage;

const Capitalized = (str) =>
  str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
