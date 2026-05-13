import { generateStreamToken } from "../lib/stream.js";

export const getStreamToken = async (req, res) => {
  try {
    const userId = req.user.id;
    const token = generateStreamToken(userId);
    return res.status(200).json({ token });
  } catch (error) {
    console.error("Error generating stream token:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
