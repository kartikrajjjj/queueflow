
import { Router } from "express";

import {
  signUp,
  login,
  sendEmail,
  logout,
  forgotPassword,
  verifyTokenController,
  changePassword,
} from "../controllers/auth.controller.js";

import { verifyToken } from "../middleware/auth.middleware.js";
import { verifyTokenGuard } from "../middleware/resetToken.middleware.js";

const userRouter = Router();

userRouter.post("/signup", signUp);
userRouter.post("/login", login);
userRouter.post("/logout", logout);

userRouter.post("/send-mail", sendEmail);
userRouter.post("/forgot-password", forgotPassword);

userRouter.post(
  "/verify-token",
  verifyTokenGuard,
  verifyTokenController
);

userRouter.put(
  "/change-password",
  verifyTokenGuard,
  changePassword
);

userRouter.get("/test", verifyToken, (req, res) => {
  res.status(200).json({
    message: "Middleware passed",
    user: req.user,
  });
});

export default userRouter;
