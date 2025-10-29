import User from "../models/userModel.js";
import jwt from "jsonwebtoken";
import { Message } from "../models/conversationModel.js";
import { Conversation } from "../models/conversationModel.js";
import mongoose from "mongoose";
export const checkEmail = async (email) => {
  try {
    const user = await User.findOne({
      email,
    });
    console.log("user", user);
    return user;
  } catch (err) {
    throw new Error(err.message || "Error checking email");
  }
};
export const getUserForServer = async (token) => {
  try {
    if (!token) {
      throw new Error("Unauthorized");
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const userId = decoded?.userId;
    const userDate = await User.findOne({ _id: userId }).select("-password");
    return userDate;
  } catch (err) {
    return err.message || err;
  }
};
export const getUserById = async (payload) => {
  try {
    const user = await User.findOne({ _id: payload }).select("-password");
    return user;
  } catch (err) {
    console.log(err);
  }
};

export const isConversationAlreadyExist = async (senderId, receiverId) => {
  try {
    console.log("ids", senderId, receiverId);
    const result = await Conversation.findOne({
      $or: [
        {
          sender: senderId,
          receiver: receiverId,
        },
        {
          sender: receiverId,
          receiver: senderId,
        },
      ],
    }).populate("message");
    return result;
  } catch (err) {
    console.log(err);
    return err;
  }
};
export const createConversation = async (payload) => {
  try {
    const message = new Message(payload);
    const savedMessage = message.save();
    return savedMessage;
  } catch (err) {
    console.log(err);
    return err;
  }
};
export const allConversation = async (userId) => {
  try {
    console.log("Fetching conversations for user:", userId);

    const conversations = await Conversation.find({
      $or: [
        { sender: new mongoose.Types.ObjectId(userId) },
        { receiver: new mongoose.Types.ObjectId(userId) },
      ],
    })
      .sort({ createdAt: -1 })
      .populate("message")
      .populate("sender")
      .populate("receiver");

    if (!conversations) return [];

    const conv = conversations.map((ele) => {
      // Count unseen messages
      const unseenCount = ele?.message?.reduce((acc, cur) => {
        return acc + (cur.seen ? 0 : 1);
      }, 0);

      // Get the last message safely
      const lastMessage =
        ele?.message?.length > 0 ? ele.message[ele.message.length - 1] : null;

      return {
        _id: ele._id,
        unseenMsgCount: unseenCount,
        lastMessage,
        sender: ele.sender,
        receiver: ele.receiver,
      };
    });

    return conv;
  } catch (err) {
    console.error("Error fetching conversations:", err);
    throw err;
  }
};
