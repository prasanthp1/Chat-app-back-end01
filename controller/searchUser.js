import User from "../models/userModel.js";

export const searchUsers = async (req, res) => {
  try {
    const { search } = req.body;
    let users = [];
    if (search) {
      users = await User.find({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ],
      }).select("-password");
    } else {
      users = await User.find().select("-password");
    }

    return res.json({
      message: "User search data",
      error: false,
      success: true,
      data: users,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message || err,
      success: false,
      error: false,
    });
  }
};
