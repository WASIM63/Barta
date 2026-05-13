import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { acceptFriendRequest, getFriendRequests } from "../lib/api";
import {
  Loader2,
  UserCheckIcon,
  BellIcon,
  ClockIcon,
  MessageSquareIcon,
} from "lucide-react";
import NoNotificationFound from "../components/NoNotificationFound";

const NotificationPage = () => {
  const queryClient = useQueryClient();

  const { data: friendRequests, isLoading } = useQuery({
    queryKey: ["friendRequests"],
    queryFn: getFriendRequests,
  });

  const { mutate: acceptRequestMutation, isPending } = useMutation({
    mutationFn: acceptFriendRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friendRequests"] });
      queryClient.invalidateQueries({ queryKey: ["friends"] });
    },
  });

  const incomingRequests = friendRequests?.incomingReqs || [];
  const acceptedRequests = friendRequests?.acceptedReqs || [];

  return (
    <div className="p-6 lg:p-10">
      <div className="container mx-auto max-w-4xl space-y-10">
        {/* Page Title */}
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <BellIcon className="w-7 h-7 text-primary" />
          Notifications
        </h1>

        {/* Loader */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin size-8 text-primary" />
          </div>
        ) : (
          <>
            {/* Incoming Requests */}
            {incomingRequests.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <UserCheckIcon className="w-5 h-5 text-primary" />
                  Friend Requests
                  <span className="ml-2 px-2 py-0.5 text-sm rounded-full bg-primary/10 text-primary font-medium">
                    {incomingRequests.length}
                  </span>
                </h2>

                <div className="space-y-4">
                  {incomingRequests.map((request) => (
                    <div
                      key={request._id}
                      className="rounded-2xl border border-base-300 bg-base-100 shadow-sm hover:shadow-md transition-all p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="avatar w-14 h-14 rounded-full overflow-hidden border border-base-300">
                            <img
                              src={request.sender.profilePicture}
                              alt={request.sender.fullName}
                              className="object-cover w-full h-full"
                            />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold">
                              {request.sender.fullName}
                            </h3>
                            <div className="flex flex-wrap gap-2 mt-1">
                              <span className="px-2 py-0.5 text-xs rounded bg-secondary/10 text-secondary">
                                Native: {request.sender.nativeLanguage}
                              </span>
                              <span className="px-2 py-0.5 text-xs rounded border border-base-300">
                                Learning: {request.sender.learningLanguage}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button
                          className={`btn btn-sm btn-primary rounded-full px-5 ${
                            isPending ? "loading" : ""
                          }`}
                          onClick={() => acceptRequestMutation(request._id)}
                          disabled={isPending}
                        >
                          Accept
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Accepted Friends */}
            {acceptedRequests.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <BellIcon className="w-5 h-5 text-success" />
                  Accepted Friends
                </h2>
                <div className="space-y-4">
                  {acceptedRequests.map((req) => (
                    <div
                      key={req._id}
                      className="rounded-2xl border border-base-300 bg-base-100 shadow-sm hover:shadow-md transition-all p-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className="avatar w-14 h-14 rounded-full overflow-hidden border border-base-300">
                          <img
                            src={req.recipient.profilePicture}
                            alt={req.recipient.fullName}
                            className="object-cover w-full h-full"
                          />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold">
                            {req.recipient.fullName}
                          </h3>
                          <p className="text-sm text-muted-foreground mt-1">
                            {req.recipient.fullName} accepted your friend
                            request
                          </p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                            <ClockIcon className="w-4 h-4" />
                            Recently
                          </p>
                        </div>
                        <div className="px-3 py-1 rounded-full bg-success/10 text-success flex items-center gap-1 text-sm font-medium">
                          <MessageSquareIcon className="w-4 h-4" />
                          New Friend
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {incomingRequests.length === 0 && acceptedRequests.length === 0 && (
              <NoNotificationFound />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default NotificationPage;
