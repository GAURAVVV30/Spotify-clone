import express from "express";
import { authRequired } from "../middleware/auth.js";
import { User } from "../models/User.js";

const router = express.Router();

function sanitizeUser(userDoc) {
  if (!userDoc) return null;
  const obj = userDoc.toObject ? userDoc.toObject() : userDoc;
  delete obj.passwordHash;
  return obj;
}

router.get("/me", authRequired, async (req, res) => {
  const user = await User.findById(req.user.sub);
  if (!user) return res.status(404).json({ message: "User not found." });
  return res.json(sanitizeUser(user));
});

router.patch("/me", authRequired, async (req, res) => {
  const { bio, portfolio_links } = req.body;

  const update = {};
  if (typeof bio === "string") update.bio = bio;
  if (Array.isArray(portfolio_links)) update.portfolio_links = portfolio_links;

  const user = await User.findByIdAndUpdate(req.user.sub, update, { new: true });
  if (!user) return res.status(404).json({ message: "User not found." });
  return res.json(sanitizeUser(user));
});

router.get("/search", authRequired, async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (!q) return res.status(400).json({ message: "Query parameter `q` is required." });

  const users = await User.find(
    {
      $or: [
        { username: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } }
      ]
    },
    { username: 1, email: 1 }
  )
    .limit(10)
    .lean();

  return res.json(users);
});

export default router;

