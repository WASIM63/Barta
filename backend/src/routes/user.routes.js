import express from "express";
import protectRoute from "../middlewares/auth.middleware.js";
import { acceptFriendRequest, getFriendRequest, getFriends, getOutgoingFriendRequest, getRecommendedUsers, sendFriendRequest, uploadProfilePicture } from "../controllers/user.controller.js";
import upload from "../lib/multer.js";

const router = express.Router();

router.use(protectRoute);

router.get("/", getRecommendedUsers);
router.get("/friends", getFriends);

router.post("/friend-request/:id", sendFriendRequest);
router.put("/friend-request/:id/accept", acceptFriendRequest);

router.get("/friend-requests", getFriendRequest);
router.get("/outgoing-friend-requests", getOutgoingFriendRequest);

router.post("/upload-profile-picture", upload.single("profilePicture"), uploadProfilePicture);

export default router;