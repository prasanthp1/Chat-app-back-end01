import { Router } from "express";
import {
  getUserDetails,
  login,
  logout,
  register,
  updateUserDetails,
} from "../controller/user.controller.js";
import auth from "../middleWare/auth.js";

const userRouter = Router();

userRouter.post("/register", register);
userRouter.post("/login", login);
userRouter.get("/getUserDetail", auth, getUserDetails);
userRouter.post("/updateUserDetails", auth, updateUserDetails);
userRouter.post("/logout", auth, logout);

export default userRouter;
