import { useParams, useNavigate } from "react-router-dom";
import useAuthUser from "../hooks/useAuthUser";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getStreamToken } from "../lib/api";
import PageLoader from "../components/PageLoder.jsx";
import {
  StreamVideo,
  StreamVideoClient,
  StreamCall,
  StreamTheme,
  SpeakerLayout,
  CallControls,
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
    const videoClient = new StreamVideoClient({
      apiKey: STREAM_API_KEY,
      user: {
        id: authUser._id,
        name: authUser.fullName,
        image: authUser.profilePicture,
      },
      token: tokenData.token,
    });
    
    const callInstance = videoClient.call("default", callId);

    const init = async () => {
      try {
        await callInstance.join({ create: true, audio: false, video: false });
        if (isMounted) {
          setClient(videoClient);
          setCall(callInstance);
        }
      } catch (err) {
        console.error("Failed to join call", err);
      }
    };
    init();

    return () => {
      isMounted = false;
      callInstance.leave().catch(() => {});
      videoClient.disconnectUser().catch(() => {});
    };
  }, [authUser, callId, tokenData?.token]);

  if (isLoading || !client || !call) return <PageLoader />;

  return (
    <div className="h-screen w-screen bg-base-300">
      <StreamVideo client={client}>
        <StreamCall call={call}>
          <StreamTheme>
            <SpeakerLayout />
            <CallControls onLeave={() => navigate("/")} />
          </StreamTheme>
        </StreamCall>
      </StreamVideo>
    </div>
  );
};

export default CallPage;

