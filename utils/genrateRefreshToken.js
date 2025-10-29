import jwt from "jsonwebtoken";

const generateRefreshToken = (userData) => {
  const { _id } = userData;
  const refreshToken = jwt.sign(
    {
      userId: _id,
    },
    process.env.JWT_SECRET_KEY,
    { expiresIn: "1d" }
  );
  return refreshToken;
};

export default generateRefreshToken;
