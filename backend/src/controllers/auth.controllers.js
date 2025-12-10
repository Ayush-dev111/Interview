import bcrypt from "bcrypt";
import User from "../models/user.model.js";
import { generateToken } from "../lib/generateToken.js";

export const signup = async (req, res) => {
  try {
    const { fullName, email, password, city } = req.body;

    if (!fullName || !email || !password || !city) {
      return res.status(400).json({
        msg: "All fields are required",
      });
    }

    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(email)) {
      return res.status(400).json({ msg: "Invalid email format" });
    }

    const user = await User.findOne({ email });

    if (user) {
      return res.status(400).json({ msg: "User already exists." });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ msg: "password must be at least 6 characters long" });
    }

    const salt = 10;
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      fullName,
      email,
      password: hashedPassword,
      city,
    });

    await newUser.save();
    await generateToken(newUser._id, res);

    res.status(201).json({
      msg: "User Signed up successfully.",
      fullName,
      email,
      city,
    });
  } catch (error) {
    console.log("Error in signup controller", error.message);
    res.status(500).json("Internal server error.");
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: "All the fields are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    generateToken(user._id, res);

    res.status(200).json({
      msg: "Login Successful",
      fullName: user.fullName,
      email: user.email,
    });
  } catch (error) {
    console.log("Error in login controller:", error.message);
    res.status(500).json({ msg: "Internal server error" });
  }
};

export const logout = async (req, res) => {
  try {
    res.cookie("jwt", "", { maxAge: 0 });
    res.status(200).json({ msg: "Logout successful" });
  } catch (error) {
    console.log("Error in logout controller:", error.message);
    res.status(500).json({ msg: "Internal server error" });
  }
};

export const filter = async () => {};

export const allUsers = async (req, res) => {
  try {
    const allUser = await User.find();

    if (allUser.length === 0) {
      return res.status(404).json({ msg: "No users found" });
    }

    return res.status(200).json({ user: allUser });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Server error" });
  }
};

export const checkAuth = (req, res) => {
  try {
    res.status(200).json(req.user);
  } catch (error) {
    console.log("Error in check auth controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
