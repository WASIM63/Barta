import React from 'react';
import { UsersIcon, PlusCircleIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const NoFriendFound = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full p-6 text-center bg-base-200 rounded-lg shadow-inner">
      {/* Icon */}
      <div className="p-6 bg-base-300 rounded-full shadow-lg">
        <UsersIcon className="w-12 h-12 text-primary" />
      </div>

      {/* Title */}
      <h2 className="mt-4 text-2xl font-bold text-base-content">
        No Friends Yet
      </h2>

      {/* Description */}
      <p className="mt-2 text-base text-base-content/70 max-w-md">
        Looks like your friend list is empty. Start connecting with people to make your journey more fun!
      </p>

      {/* Action button */}
      <Link
        to="/find-friends"
        className="mt-6 btn btn-primary gap-2 shadow-md hover:shadow-lg transition-all"
      >
        <PlusCircleIcon className="w-5 h-5" />
        Find Friends
      </Link>
    </div>
  );
};

export default NoFriendFound;
