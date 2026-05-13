import FriendRequest from "../models/FriendRequest.model.js";
import User from "../models/User.model.js";
import { upsertStreamUser } from "../lib/stream.js";

export const getRecommendedUsers = async (req, res) => {
  try {
    const currUserId = req.user.id;
    const currUser = req.user;
    const recomendedUser = await User.find({
      $and: [
        { _id: { $ne: currUserId } },
        { _id: { $nin: currUser.friends } },
        { isOnboarded: true },
      ],
    });
    return res.status(200).send(recomendedUser);
  } catch (error) {
    console.error("Error fetching recommended users:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getFriends = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("friends")
      .populate(
        "friends",
        "fullName profilePicture nativeLanguage learningLanguage"
      );
    return res.status(200).send(user.friends);
  } catch (error) {
    console.error("Error fetching friends:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const sendFriendRequest = async (req, res) => {
  try {
    const myId = req.user.id;
    console.log("Sending friend request from:", myId);
    const { id: recipientId } = req.params;
    if (myId == recipientId) {
      return res
        .status(400)
        .json({ message: "You cannot send a friend request to yourself." });
    }
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ message: "Recipient not found." });
    }
    if (recipient.friends.includes(myId)) {
      return res
        .status(400)
        .json({ message: "You are already friends with this user." });
    }
    const existingRequest = await FriendRequest.findOne({
      $or: [
        { sender: myId, recipient: recipientId },
        { sender: recipientId, recipient: myId },
      ],
    });
    if (existingRequest) {
      return res.status(400).json({ message: "Friend request already sent." });
    }
    const friendRequest = await FriendRequest.create({
      sender: myId,
      recipient: recipientId,
    });
    return res.status(200).json(friendRequest);
  } catch (error) {
    console.error("Error sending friend request:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const acceptFriendRequest = async (req, res) => {
  try {
    const { id: requestId } = req.params;
    const friendRequest = await FriendRequest.findById(requestId);

    if (!friendRequest) {
      return res.status(404).json({ message: "Friend request not found." });
    }
    if (friendRequest.recipient.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to accept this friend request.",
      });
    }

    friendRequest.status = "accepted";
    await friendRequest.save();

    await User.findByIdAndUpdate(friendRequest.sender, {
      $addToSet: { friends: friendRequest.recipient },
    });

    await User.findByIdAndUpdate(friendRequest.recipient, {
      $addToSet: { friends: friendRequest.sender },
    });

    return res.status(200).json({ message: "Friend request accepted." });
  } catch (error) {
    console.error("Error accepting friend request: controller", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};


export const getFriendRequest = async (req, res) => {
  try {
    const incomingReqs = await FriendRequest.find({
      recipient: req.user.id,
      status: "pending",
    }).populate(
      "sender",
      "fullName profilePicture nativeLanguage learningLanguage"
    );

    const acceptedReqs = await FriendRequest.find({
      sender: req.user.id,
      status: "accepted",
    }).populate("recipient", "fullName profilePicture");

    return res.status(200).json({ incomingReqs, acceptedReqs });
  } catch (error) {
    console.error(
      "Error fetching friend requests: getFriendRequest controller",
      error
    );
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getOutgoingFriendRequest = async (req, res) => {
  try {
    const outgoingRequest = await FriendRequest.find({
      sender: req.user.id,
      status: "pending",
    }).populate(
      "recipient",
      "fullName profilePicture nativeLanguage learningLanguage"
    );

    return res.status(200).json(outgoingRequest );
  } catch (error) {
    console.error(
      "Error fetching outgoing friend requests: getOutgoingFriendRequest controller",
      error.message
    );
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const userId = req.user.id;
    const protocol = req.protocol;
    const host = req.get('host');
    const fileUrl = `${protocol}://${host}/uploads/${req.file.filename}`;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { profilePicture: fileUrl },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Update Stream user as well
    try {
      await upsertStreamUser({
        id: updatedUser._id.toString(),
        name: updatedUser.fullName,
        image: updatedUser.profilePicture || "",
      });
    } catch (error) {
      console.error("Error updating stream user:", error);
    }

    return res.status(200).json({
      message: "Profile picture uploaded successfully",
      success: true,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error uploading profile picture:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
