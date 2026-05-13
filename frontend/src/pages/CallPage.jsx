import { useNavigate, useParams } from "react-router-dom";
import useAuthUser from "../hooks/useAuthUser";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getStreamToken } from "../lib/api";
import PageLoader from "../components/PageLoder.jsx";
import {
  CallingState,
  StreamCall,
  StreamTheme,
  StreamVideo,
  StreamVideoClient,
  ToggleAudioPublishingButton,
  ParticipantView,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import "@stream-io/video-react-sdk/dist/css/styles.css";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

const CallPage = () => {
  const { id: callId } = useParams();
  const [client, setClient] = useState(null);
  const [call, setCall] = useState(null);
  const { authUser, isLoading } = useAuthUser();
  const navigate = useNavigate();

  const { data: tokenData } = useQuery({
    queryKey: ["streamToken"],
    queryFn: getStreamToken,
    enabled: !!authUser,
  });

  useEffect(() => {
    if (!authUser || !callId || !tokenData?.token) return;

    let isMounted = true;

    const streamClient = new StreamVideoClient({
      apiKey: STREAM_API_KEY,
      user: {
        id: authUser._id,
        name: authUser.fullName,
        image: authUser.profilePicture,
      },
      token: tokenData.token,
    });

    const callInstance = streamClient.call("default", callId);

    const init = async () => {
      try {
        console.log("Joining call with ID:", callId);
        console.log("User info:", { id: authUser._id, name: authUser.fullName });

        // Join call with audio enabled, no video
        await callInstance.join({ 
          create: true, 
          audio: true, 
          video: false 
        });
        console.log("✅ Joined call successfully");

        // Explicitly disable video to prevent any permission requests
        try {
          const cameraBefore = callInstance.camera.state.status;
          console.log("Camera status before disable:", cameraBefore);
          await callInstance.camera.disable();
          console.log("✅ Camera disabled");
        } catch (err) {
          console.debug("Camera already disabled or not available:", err.message);
        }

        // Explicitly enable microphone to start audio publishing
        try {
          const micStatusBefore = callInstance.microphone.state.status;
          console.log("Microphone status before enable:", micStatusBefore);
          
          await callInstance.microphone.enable();
          
          const micStatusAfter = callInstance.microphone.state.status;
          console.log("✅ Microphone enabled. Status after:", micStatusAfter);
        } catch (err) {
          console.error("❌ Failed to enable microphone:", err.message);
          console.error("Microphone error details:", err);
        }

        if (isMounted) {
          setClient(streamClient);
          setCall(callInstance);
          console.log("✅ Call state set successfully");
        }
      } catch (error) {
        console.error("❌ Failed to join call:", error);
        console.error("Error details:", error.message);
      }
    };

    init();

    return () => {
      isMounted = false;
      callInstance.leave().catch(() => {});
      streamClient.disconnectUser().catch(() => {});
    };
  }, [authUser, callId, tokenData?.token]);

  const handleLeave = async () => {
    try {
      await call?.leave();
    } catch {
      // ignore
    }

    try {
      await client?.disconnectUser();
    } catch {
      // ignore
    }

    navigate("/");
  };

  if (isLoading || !client || !call) return <PageLoader />;

  return (
    <div className="h-screen w-screen bg-base-300">
      <StreamVideo client={client}>
        <StreamCall call={call}>
          <StreamTheme>
            <AudioOnlyCallContent authUser={authUser} onLeave={handleLeave} />
          </StreamTheme>
        </StreamCall>
      </StreamVideo>
    </div>
  );
};

const AudioOnlyCallContent = ({ authUser, onLeave }) => {
  const { useCallCallingState, useParticipants } = useCallStateHooks();
  const callingState = useCallCallingState();
  const participants = useParticipants();
  const navigate = useNavigate();

  useEffect(() => {
    if (callingState === CallingState.LEFT) {
      navigate("/");
    }
  }, [callingState, navigate]);

  const remoteParticipants = useMemo(() => {
    if (!participants?.length) return [];
    return participants.filter(
      (participant) => participant.userId !== authUser?._id
    );
  }, [participants, authUser?._id]);

  const primaryParticipant =
    remoteParticipants[0] || participants?.[0] || authUser;
  const secondaryParticipant =
    primaryParticipant?.userId === authUser?._id ? remoteParticipants[0] : authUser;

  return (
    <div className="flex h-screen items-center justify-center bg-base-300 px-4 py-8 text-base-content">
      <div className="w-full max-w-2xl rounded-3xl border border-base-200 bg-base-100 shadow-2xl">
        <div className="flex flex-col items-center gap-8 px-6 py-10 sm:px-10">
          <div className="relative flex h-64 w-64 items-center justify-center">
            <div className="absolute -left-6 -top-4 h-28 w-28 overflow-hidden rounded-full border-4 border-base-100 bg-base-200 shadow-lg sm:h-32 sm:w-32">
              <img
                src={
                  secondaryParticipant?.image ||
                  secondaryParticipant?.profilePicture ||
                  "/default-avatar.jpg"
                }
                alt={secondaryParticipant?.name || "Participant"}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex h-64 w-64 items-center justify-center overflow-hidden rounded-full border-4 border-primary bg-base-200 shadow-2xl">
              <img
                src={
                  primaryParticipant?.image ||
                  primaryParticipant?.profilePicture ||
                  "/default-avatar.jpg"
                }
                alt={primaryParticipant?.name || "Participant"}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="text-center">
            <p className="text-xs uppercase tracking-[0.35em] opacity-60">
              Audio call
            </p>
            <h2 className="mt-2 text-3xl font-semibold">
              {primaryParticipant?.name || "Calling..."}
            </h2>
            <p className="mt-1 text-sm opacity-70">
              {callingState === CallingState.JOINED ? "Connected" : "Connecting..."}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 rounded-full border border-base-300 bg-base-200/80 px-4 py-3">
            <ToggleAudioPublishingButton />
            <button type="button" className="btn btn-error" onClick={onLeave}>
              Leave call
            </button>
          </div>
        </div>
      </div>

      {/* Render remote participants hidden to ensure audio is attached and played */}
      <div className="hidden">
        {remoteParticipants.map((participant) => (
          <ParticipantView
            key={participant.sessionId}
            participant={participant}
          />
        ))}
      </div>
    </div>
  );
};

export default CallPage;

