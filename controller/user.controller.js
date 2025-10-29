import User from "../models/userModel.js";
import generateAccessToken from "../utils/genarateAccessToken.js";
import generateRefreshToken from "../utils/genrateRefreshToken.js";
import { checkEmail } from "./common.controller.js";
import bcrypt from "bcryptjs";
export const register = async (req, res) => {
  try {
    const { name, email, password, profile_pic } = req.body;
    console.log(name, email, password, profile_pic);

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please provide name, email,  password",
        error: true,
        success: false,
      });
    }
    const userData = await checkEmail(email);
    if (userData) {
      return res.status(400).json({
        message: "Email already exist",
        error: true,
        success: false,
      });
    }
    const salt = bcrypt.genSaltSync(10);
    const hashPassword = bcrypt.hashSync(password, salt);
    const user = new User({
      name,
      email,
      profile_pic,
      password: hashPassword,
    });
    await user.save();
    return res.status(201).json({
      message: "Registered Successfully",
      error: false,
      success: true,
      data: user,
    });
  } catch (err) {
    return res.status(500).json({
      Message: err.message || err,
      error: true,
      success: false,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide all data",
        error: true,
        success: false,
      });
    }
    const userData = await checkEmail(email);
    if (!userData) {
      return res.status(400).json({
        message: "User Not Found",
        error: true,
        success: false,
      });
    }
    const checkPassword = await bcrypt.compare(password, userData?.password);
    if (!checkPassword) {
      return res.status(400).json({
        message: "Please check the password",
        error: true,
        success: false,
      });
    }
    const token = generateAccessToken(userData);
    const refreshToken = generateRefreshToken(userData);
    res.cookie("accessToken", token, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 1 * 60 * 60 * 1000,
    });
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.json({
      message: "User login successfully",
      error: false,
      success: true,
      accessToken: token,
      refreshToken,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message || err,
      success: false,
      error: false,
    });
  }
};

export const getUserDetails = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(400).json({
        message: "user not found",
        error: true,
        success: false,
      });
    }
    const userDate = await User.findOne({ _id: userId }).select("-password");

    return res.json({
      message: "User details",
      success: true,
      error: false,
      data: userDate,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message || err,
      success: false,
      error: false,
    });
  }
};


export const updateUserDetails = async (req, res) => {
  try {
    const { name, profile_pic } = req.body;
    const userId = req.userId;
    if (!name) {
      return res.status(400).json({
        message: "Please provide name",
        error: true,
        success: false,
      });
    }
    await User.updateOne(
      { _id: userId },
      {
        name,
        profile_pic,
      }
    );
    return res.json({
      message: "User Details Updated",
      success: true,
      error: false,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message || err,
      success: false,
      error: false,
    });
  }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    return res.json({
      message: "logout successfully",
      error: false,
      success: true,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message || err,
      success: false,
      error: false,
    });
  }
};
