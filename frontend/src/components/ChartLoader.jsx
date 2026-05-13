import React from "react";

const ChatLoader = () => {
  return (
    <div className="flex items-center justify-center h-[70vh]">
      <div className="flex space-x-2 bg-base-200 px-6 py-3 rounded-full shadow-md">
        <span className="w-3 h-3 bg-primary rounded-full animate-bounce"></span>
        <span className="w-3 h-3 bg-primary rounded-full animate-bounce delay-150"></span>
        <span className="w-3 h-3 bg-primary rounded-full animate-bounce delay-300"></span>
      </div>
    </div>
  );
};

export default ChatLoader;
