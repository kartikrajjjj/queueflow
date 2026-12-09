
import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  try {
    const token = req.cookies?.authToken;

    if (!token) {
      return res.status(401).json({
        message: "Authentication required. Please login.",
      });
    }

    const payload = jwt.verify(
      token,
      process.env.AUTH_SECRET
    );

    req.user = payload;

    next();
  } catch (err) {
    return res.status(401).json({
      message: "Invalid or expired login session",
    });
  }
};
