import express from "express";
import { authRequired } from "../middleware/auth.js";
import { RequestIssue } from "../models/RequestIssue.js";
import { Project } from "../models/Project.js";
import { DirectMessage } from "../models/DirectMessage.js";
import { User } from "../models/User.js";

const router = express.Router();

router.get("/", authRequired, async (req, res) => {
  const requests = await RequestIssue.find({ status: "open" })
    .populate("project_id", "is_completed")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  // Defensive filter: never show an open request if project is completed/deleted.
  const visible = requests.filter((r) => r.project_id && r.project_id.is_completed !== true);
  return res.json(visible);
});

router.post("/", authRequired, async (req, res) => {
  const { project_id, instruments_used, specific_need } = req.body;
  if (!project_id || !specific_need) {
    return res.status(400).json({ message: "project_id and specific_need are required." });
  }

  const activeOwnedCount = await Project.countDocuments({
    owner_id: req.user.sub,
    is_completed: false
  });
  if (activeOwnedCount === 0) {
    return res.status(403).json({ message: "Only users with active owned projects can create requests." });
  }

  const project = await Project.findById(project_id);
  if (!project) return res.status(404).json({ message: "Project not found." });
  if (project.owner_id.toString() !== req.user.sub) {
    return res.status(403).json({ message: "Only project owner can post a request." });
  }
  if (project.is_completed) {
    return res.status(400).json({ message: "Cannot create request for a completed project." });
  }

  const requestIssue = await RequestIssue.create({
    owner_id: req.user.sub,
    project_id: project._id,
    project_title: project.title,
    genre: project.genre || "",
    instruments_used: Array.isArray(instruments_used) ? instruments_used : [],
    specific_need
  });

  return res.status(201).json(requestIssue);
});

router.post("/:id/interest", authRequired, async (req, res) => {
  const requestIssue = await RequestIssue.findById(req.params.id);
  if (!requestIssue) return res.status(404).json({ message: "Request not found." });
  if (requestIssue.owner_id.toString() === req.user.sub) {
    return res.status(400).json({ message: "You cannot send interest to your own request." });
  }

  const sender = await User.findById(req.user.sub);
  const text = `Hi from ${sender?.username || "user"}`;

  const dm = await DirectMessage.create({
    sender_id: req.user.sub,
    recipient_id: requestIssue.owner_id,
    text,
    related_request_id: requestIssue._id
  });

  return res.status(201).json({ message: "Interest sent via DM.", dm });
});

export default router;

