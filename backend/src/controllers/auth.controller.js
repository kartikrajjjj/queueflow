
import UserModel from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const createToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      fullname: user.fullname,
      email: user.email,
      role: user.role,
    },
    process.env.AUTH_SECRET,
    { expiresIn: "1d" }
  );
};

const cookieOptions = {
  httpOnly: true,
  secure: process.env.ENVIRONMENT !== "DEV",
  sameSite: process.env.ENVIRONMENT === "DEV" ? "lax" : "none",
  path: "/",
  maxAge: 24 * 60 * 60 * 1000,
};

export const signUp = async (req, res) => {
  try {
    const { fullname, email, mobile, password } = req.body;

    if (!fullname || !email || !mobile || !password) {
      return res.status(400).json({
        message: "Please provide fullname, email, mobile and password",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const existingUser = await UserModel.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    const user = new UserModel({
      fullname,
      email,
      mobile,
      password,
      role: "owner",
    });

    await user.save();

    const userObject = user.toObject();
    delete userObject.password;

    return res.status(201).json({
      message: "Account created successfully",
      user: userObject,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    return res.status(500).json({
      message: err.message,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await UserModel.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user) {
      return res.status(404).json({
        message: "User does not exist",
      });
    }

    const passwordMatched = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatched) {
      return res.status(401).json({
        message: "Incorrect password",
      });
    }

    const token = createToken(user);

    res.cookie("authToken", token, cookieOptions);

    return res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

export const logout = async (req, res) => {
  res.clearCookie("authToken", cookieOptions);
  res.clearCookie("ownerAuthToken", cookieOptions);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

export const sendEmail = async (req, res) => {
  return res.status(501).json({
    message: "Email OTP signup is disabled. Please use direct signup.",
  });
};

export const forgotPassword = async (req, res) => {
  return res.status(501).json({
    message: "Forgot password email is not enabled yet.",
  });
};

export const verifyTokenController = async (req, res) => {
  return res.status(200).json({
    message: "Verification successful",
  });
};

export const changePassword = async (req, res) => {
  try {
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const user = await UserModel.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.password = password;
    await user.save();

    return res.status(200).json({
      message: "Password updated successfully",
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};
