import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import useAuthUser from "../hooks/useAuthUser";
import { useQuery } from "@tanstack/react-query";
import { getStreamToken } from "../lib/api";
import { toast } from "react-hot-toast";

import {
  Channel,
  ChannelHeader,
  Chat,
  MessageInput,
  MessageList,
  Thread,
  Window,
} from "stream-chat-react";
import { StreamChat } from "stream-chat";
import ChartLoader from "../components/ChartLoader";
import CallButton from "../components/CallButton";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

const ChatPage = () => {
  const { id: targetUserId } = useParams();
  const [chartClient, setChartClient] = useState(null);
  const [channel, setChannel] = useState(null);
  const [loading, setLoading] = useState(false);
  const { authUser } = useAuthUser();
  const { data: tokenData } = useQuery({
    queryKey: ["streamToken"],
    queryFn: getStreamToken,
    enabled: !!authUser,
  });
  useEffect(() => {
    const initChat = async () => {
      if (!tokenData?.token || !authUser) return;
      try {
        console.log("Initializing chat client with token:", tokenData.token);
        const client = StreamChat.getInstance(STREAM_API_KEY);
        await client.connectUser(
          {
            id: authUser._id,
            name: authUser.fullName,
            image: authUser.profilePicture,
          },
          tokenData.token
        );
        const channelId = [authUser._id, targetUserId].sort().join("-");
        const currChannel = client.channel("messaging", channelId, {
          members: [authUser._id, targetUserId],
        });
        await currChannel.watch();
        setChartClient(client);
        setChannel(currChannel);
      } catch (error) {
        console.error("Error initializing chat client:", error);
        toast.error("Failed to initialize chat");
      } finally {
        setLoading(false);
      }
    };
    initChat();
  }, [tokenData, authUser, targetUserId]);

  const handleAudioCall = () => {
    if (channel) {
      const envPublicUrl = import.meta.env.VITE_PUBLIC_URL;
      const runtimeOrigin = window.location.origin;
      const runtimeHost = window.location.hostname;
      const isLocalhost = runtimeHost === "localhost" || runtimeHost === "127.0.0.1";

      let baseUrl = isLocalhost
        ? runtimeOrigin
        : (envPublicUrl && envPublicUrl.trim()) || runtimeOrigin;

      if (!isLocalhost && baseUrl && !/^https?:\/\//i.test(baseUrl)) {
        baseUrl = `https://${baseUrl}`;
      }
      const callUrl = `${baseUrl.replace(/\/$/, "")}/call/${channel.id}`;
      channel.sendMessage({
        text: `I've started an audio call. join me here:- ${callUrl}`,
      });
      toast.success("Audio call link sent in chat!");
    }
  };

  if (loading || !chartClient || !channel) {
    return <ChartLoader />;
  }

  return (
    <div className="h-[90vh]">
      <Chat client={chartClient}>
        <Channel channel={channel}>
          <div className="w-full relative">
            <CallButton handleAudioCall={handleAudioCall} />
            <Window>
              <ChannelHeader />
              <MessageList />
              <MessageInput focus />
            </Window>
          </div>
          <Thread />
        </Channel>
      </Chat>
    </div>
  );
};

export default ChatPage;
