import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
const generateAccessToken = (userData) => {
  const { _id } = userData;
  const accessToken = jwt.sign(
    {
      userId: _id,
    },
    process.env.JWT_SECRET_KEY,
    { expiresIn: "1d" }
  );
  return accessToken;
};

export default generateAccessToken;
