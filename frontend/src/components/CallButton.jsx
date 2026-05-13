import { PhoneCall } from "lucide-react";

const CallButton = ({ handleAudioCall }) => {
  return (
    <div className="p-3 border-b flex items-center justify-end max-w-7xl mx-auto w-full absolute top-0">
      <button
        onClick={handleAudioCall}
        className="btn btn-success btn-sm text-white"
        aria-label="Start audio call"
      >
        <PhoneCall className="size-6" />
      </button>
    </div>
  );
};

export default CallButton;
