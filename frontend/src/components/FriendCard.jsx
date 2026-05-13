import React from "react";
import { LANGUAGE_TO_FLAG } from "../constants";
import { Link } from "react-router-dom";

export const getLanguageFlag = (language) => {
  if (!language) return null;
  const langLower = language.toLowerCase();
  const countryCode = LANGUAGE_TO_FLAG[langLower];
  if (!countryCode) return null;
  return (
    <img
      src={`https://flagcdn.com/24x18/${countryCode}.png`}
      alt={`${language} flag`}
      className="inline-block w-4 h-4 mr-1 rounded-sm shadow-sm"
    />
  );
};

const FriendCard = ({ friend }) => {
  return (
    <div className="card bg-base-200 border border-base-300 hover:shadow-lg hover:border-primary transition-all duration-300 rounded-2xl">
      <div className="card-body p-5 space-y-4">
        
        {/* Avatar + Name */}
        <div className="flex items-center gap-3">
          <div className="avatar">
            <div className="w-14 h-14 rounded-full ring ring-primary/30 ring-offset-base-100 ring-offset-2 overflow-hidden">
              <img
                src={friend.profilePicture}
                alt={friend.fullName}
                className="object-cover w-full h-full"
              />
            </div>
          </div>
          <h3 className="text-lg font-semibold truncate">{friend.fullName}</h3>
        </div>

        {/* Languages */}
        <div className="flex flex-wrap gap-2">
          <span className="badge badge-primary badge-outline text-xs flex items-center gap-1">
            {getLanguageFlag(friend.nativeLanguage)}
            Native: {friend.nativeLanguage}
          </span>
          <span className="badge badge-secondary badge-outline text-xs flex items-center gap-1">
            {getLanguageFlag(friend.learningLanguage)}
            Learning: {friend.learningLanguage}
          </span>
        </div>

        {/* Bio Section */}
        {friend.bio && (
          <p className="text-sm opacity-70 line-clamp-3">{friend.bio}</p>
        )}

        {/* Button */}
        <Link
          to={`/chat/${friend._id}`}
          className="btn btn-sm btn-primary w-full mt-2"
        >
          Message
        </Link>
      </div>
    </div>
  );
};

export default FriendCard;
