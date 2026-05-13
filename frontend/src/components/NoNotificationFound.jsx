import React from "react";
import { BellOff } from "lucide-react";
import { Link } from "react-router-dom";

const NoNotificationFound = () => {
  return (
    <div className="flex flex-col items-center justify-center h-[70vh] text-center px-4">
      {/* Icon */}
      <div className="bg-base-200 p-6 rounded-full shadow-md mb-6">
        <BellOff className="w-12 h-12 text-base-content/70" />
      </div>

      {/* Heading */}
      <h2 className="text-2xl font-semibold mb-2">
        No Notifications Yet 🎉
      </h2>

      {/* Subtext */}
      <p className="text-base-content/70 max-w-md mb-6">
        You're all caught up! Once you receive a new friend request, message, or activity, 
        it will appear here.
      </p>

      {/* Action Button */}
      <Link 
        to="/" 
        className="btn btn-primary btn-wide"
      >
        Go Back Home
      </Link>
    </div>
  );
};

export default NoNotificationFound;
