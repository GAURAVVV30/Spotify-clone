import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { env } from "../config/env.js";

const router = express.Router();

router.post("/register", async (req, res) => {
  const { username, email, password, bio, portfolio_links } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ message: "username, email, and password are required." });
  }

  const exists = await User.findOne({ $or: [{ email }, { username }] });
  if (exists) return res.status(409).json({ message: "User already exists." });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    username,
    email,
    passwordHash,
    bio: bio || "",
    portfolio_links: Array.isArray(portfolio_links) ? portfolio_links : []
  });

  const token = jwt.sign({ sub: user._id.toString(), username: user.username }, env.jwtSecret, {
    expiresIn: "7d"
  });

  return res.status(201).json({ token, user });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "email and password are required." });
  }

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credentials." });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials." });

  const token = jwt.sign({ sub: user._id.toString(), username: user.username }, env.jwtSecret, {
    expiresIn: "7d"
  });

  return res.json({ token, user });
});

export default router;
