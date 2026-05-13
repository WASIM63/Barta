import { useNavigate, useParams } from "react-router-dom";
import useAuthUser from "../hooks/useAuthUser";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getStreamToken } from "../lib/api";
import PageLoader from "../components/PageLoder.jsx";
import {
  StreamVideo,
  StreamVideoClient,
  StreamCall,
  ToggleAudioPublishingButton,
  CancelCallButton,
  StreamTheme,
  ParticipantsAudio,
  CallingState,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import "@stream-io/video-react-sdk/dist/css/styles.css";

import { toast } from "react-hot-toast";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

const CallPage = () => {
  const { id: callId } = useParams();
  const [client, setClient] = useState(null);
  const [call, setCall] = useState(null);
  const [isConnecting, setIsConnecting] = useState(true);

  const { authUser, isLoading } = useAuthUser();

  const { data: tokenData } = useQuery({
    queryKey: ["streamToken"],
    queryFn: getStreamToken,
    enabled: !!authUser, // Run only when authUser is available
  });

  useEffect(() => {
    if (isLoading) return;

    if (!authUser || !callId || !tokenData?.token) {
      setIsConnecting(false);
      return;
    }

    const initCall = async () => {
      try {
        console.log("Initializing call with token:", tokenData.token);

        const user = {
          id: authUser._id,
          name: authUser.fullName,
          image: authUser.profilePicture,
        };

        const videoClient = new StreamVideoClient({
          apiKey: STREAM_API_KEY,
          user,
          token: tokenData.token,
        });
        const callInstance = videoClient.call("default", callId);
        // Ensure camera never requests permission
        await callInstance.camera.disable();
        await callInstance.join({ create: true, video: false, audio: true });
        await callInstance.microphone.enable();
        console.log("Joined Call successfully ✅");
        setClient(videoClient);
        setCall(callInstance);
      } catch (error) {
        console.error("Error initializing call:", error);
        toast.error("Could not join the call. Please try again later.");
      } finally {
        setIsConnecting(false);
      }
    };

    initCall();
  }, [tokenData, authUser, callId, isLoading]);

  if (isConnecting || isLoading) {
    return <PageLoader />;
  }

  return (
    <div className="h-screen flex flex-col items-center justify-center">
      {client && call ? (
        <StreamVideo client={client}>
          <StreamCall call={call}>
            <ParticipantsAudio />
            <CallContent authUser={authUser} />
          </StreamCall>
        </StreamVideo>
      ) : (
        <div className="flex items-center justify-center h-full">
          <p className="text-lg">
            Could not connect to the call. Please try again later.
          </p>
        </div>
      )}
    </div>
  );
};

const CallContent = ({ authUser }) => {
  const { useCallCallingState, useParticipants, useMicrophoneState } =
    useCallStateHooks();
  const callingState = useCallCallingState();
  const participants = useParticipants();
  const { microphone, optimisticIsMute } = useMicrophoneState();
  const [isOnHold, setIsOnHold] = useState(false);
  const navigate = useNavigate();

  if (callingState === CallingState.LEFT) return navigate("/");

  const otherParticipants = useMemo(() => {
    if (!participants?.length) return [];
    return participants.filter(
      (participant) => participant.userId !== authUser?._id
    );
  }, [participants, authUser?._id]);

  const primaryParticipant = otherParticipants[0];

  const handleHoldToggle = async () => {
    if (!microphone) return;
    try {
      if (!isOnHold) {
        if (microphone.mute) {
          await microphone.mute();
        } else {
          await microphone.toggle();
        }
      } else {
        if (microphone.unmute) {
          await microphone.unmute();
        } else {
          await microphone.toggle();
        }
      }
      setIsOnHold((prev) => !prev);
    } catch (error) {
      console.error("Error toggling hold:", error);
      toast.error("Unable to toggle hold.");
    }
  };

  return (
    <StreamTheme>
      <div className="min-h-screen flex items-center justify-center px-6 py-10 bg-base-200">
        <div className="w-full max-w-2xl rounded-2xl bg-base-100 shadow-xl border border-base-300 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="avatar">
              <div className="w-28 rounded-full ring ring-primary ring-offset-base-100 ring-offset-4">
                <img
                  src={primaryParticipant?.image || "/default-avatar.jpg"}
                  alt={primaryParticipant?.name || "Call participant"}
                  className="object-cover"
                />
              </div>
            </div>
            <div className="text-center sm:text-left">
              <p className="text-sm uppercase tracking-wide opacity-70">Audio call</p>
              <h2 className="text-2xl font-semibold">
                {primaryParticipant?.name || "Calling..."}
              </h2>
              <p className="text-sm opacity-70">
                {primaryParticipant?.userId || "Waiting for participant"}
              </p>
              <div className="mt-3 flex items-center justify-center sm:justify-start gap-2 text-xs">
                <span className="px-2 py-1 rounded-full bg-success/10 text-success">
                  Connected
                </span>
                <span className="px-2 py-1 rounded-full bg-base-200">
                  Camera disabled
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl border border-base-300 p-4">
              <p className="text-xs uppercase tracking-wide opacity-70">Your status</p>
              <p className="mt-2 font-medium">
                {optimisticIsMute || isOnHold ? "Muted" : "Live"}
              </p>
              <p className="text-xs opacity-70">
                {isOnHold ? "On hold" : "Microphone active"}
              </p>
            </div>
            <div className="rounded-xl border border-base-300 p-4">
              <p className="text-xs uppercase tracking-wide opacity-70">Participants</p>
              <p className="mt-2 font-medium">{participants?.length || 0}</p>
              <p className="text-xs opacity-70">In this call</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <ToggleAudioPublishingButton />
            <button
              type="button"
              onClick={handleHoldToggle}
              className={`btn btn-outline ${isOnHold ? "btn-warning" : "btn-ghost"}`}
            >
              {isOnHold ? "Resume" : "Hold"}
            </button>
            <CancelCallButton />
          </div>
        </div>
      </div>
    </StreamTheme>
  );
};

export default CallPage;
