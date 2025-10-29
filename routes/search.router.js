import { Router } from "express";
import { searchUsers } from "../controller/searchUser.js";
import auth from "../middleWare/auth.js";

const searchRouter = Router();

searchRouter.post("/search-users", auth, searchUsers);

export default searchRouter;
