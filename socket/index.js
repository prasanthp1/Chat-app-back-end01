import express from "express";
import { Server } from "socket.io";
import { createServer } from "node:http";
import {
  allConversation,
  createConversation,
  getUserById,
  getUserForServer,
  isConversationAlreadyExist,
} from "../controller/common.controller.js";
import { Conversation } from "../models/conversationModel.js";
import mongoose from "mongoose";
const app = express();
const server = createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});
const onLineUsers = new Set();
io.on("connection", async (socket) => {
  const token = socket.handshake.auth.token;
  const userDetail = await getUserForServer(token);
  onLineUsers.add(userDetail?._id?.toString());
  socket.join(userDetail?._id?.toString());
  io.emit("onlineUsers", Array.from(onLineUsers));
  socket.emit("user-data", userDetail);

  socket.on("message", async (payload) => {
    console.log("---", payload);
    const conversation = await isConversationAlreadyExist(
      new mongoose.Types.ObjectId(payload.sender),
      new mongoose.Types.ObjectId(payload.receiver)
    );
    console.log(conversation);
    const input = {
      text: payload?.text || "",
      image_url: payload?.image_url || "",
      video_url: payload?.video_url || "",
      sendBy: new mongoose.Types.ObjectId(payload.sender),
    };
    const message = await createConversation(input);
    console.log("message", message);
    let conversationId;
    if (conversation) {
      conversation.message.push(message?._id);
      await conversation.save();
      conversationId = conversation?._id;
      console.log("old-conversation", conversation);
    } else {
      const newConversation = await Conversation.create({
        sender: new mongoose.Types.ObjectId(payload.sender),
        receiver: new mongoose.Types.ObjectId(payload.receiver),
        message: [message?._id],
      });
      conversationId = newConversation?._id;
      console.log("mew-conversation", newConversation);
    }

    const conn = await Conversation.findById(conversationId)
      .populate({
        path: "message",
      })
      .populate("sender receiver", "name email");

    console.log("conn", conn, userDetail?._id.toString(), payload?.receiver);
    io.to(userDetail._id.toString()).emit("newMessage", conn);
    io.to(payload.receiver).emit("newMessage", conn);
  });

  socket.on("messagePage", async (payload) => {
    const user = await getUserById(payload);
    const userDetail = {
      name: user.name,
      email: user.email,
      profile_pic: user.profile_pic,
      id: user._id,
      isOnline: onLineUsers.has(user?._id.toString()),
    };
    socket.emit("userDetail", userDetail);
  });

  socket.on("disconnect", () => {
    onLineUsers.delete(userDetail?._id);
    console.log("user disconnected");
  });
  socket.on("priviesMessage", async (payload) => {
    const conversation = await isConversationAlreadyExist(
      new mongoose.Types.ObjectId(payload.sender),
      new mongoose.Types.ObjectId(payload.receiver)
    );
    socket.emit("allPreviousMessages", conversation);
  });
  socket.on("sideBar", async (payload) => {
    console.log("inside");
    const allConv = await allConversation(payload);
    socket.emit("allConversation", allConv);
  });
});

export { app, server };
