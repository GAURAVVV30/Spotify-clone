import express from "express";
import { authRequired } from "../middleware/auth.js";
import { Project } from "../models/Project.js";
import { User } from "../models/User.js";
import { RequestIssue } from "../models/RequestIssue.js";

const router = express.Router();

router.get("/", authRequired, async (req, res) => {
  const userId = req.user.sub;
  const projects = await Project.find({
    $or: [{ owner_id: userId }, { collaborator_ids: userId }]
  }).sort({ updatedAt: -1 });

  return res.json(projects);
});

router.post("/", authRequired, async (req, res) => {
  const { title, genre } = req.body;
  if (!title) return res.status(400).json({ message: "title is required." });

  const ownerId = req.user.sub;
  const project = await Project.create({
    title,
    genre: genre || "",
    owner_id: ownerId,
    collaborator_ids: [],
    permissions: [{ user_id: ownerId, role: "owner" }]
  });

  return res.status(201).json(project);
});

router.get("/:id", authRequired, async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found." });

  const userId = req.user.sub;
  const allowed =
    project.owner_id.toString() === userId || project.collaborator_ids.map(String).includes(userId);
  if (!allowed) return res.status(403).json({ message: "You do not have access to this project." });

  return res.json(project);
});

router.patch("/:id/lyrics", authRequired, async (req, res) => {
  const { lyrics_note, lyric_instruments } = req.body;
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found." });

  const userId = req.user.sub;
  const allowed =
    project.owner_id.toString() === userId || project.collaborator_ids.map(String).includes(userId);
  if (!allowed) return res.status(403).json({ message: "You do not have access to this project." });

  if (typeof lyrics_note === "string") project.lyrics_note = lyrics_note;
  if (Array.isArray(lyric_instruments)) {
    project.lyric_instruments = lyric_instruments.filter((x) => typeof x === "string");
  }

  await project.save();
  return res.json(project);
});

router.post("/:id/invite", authRequired, async (req, res) => {
  const { collaboratorId, collaboratorEmail, collaboratorUsername, role = "editor" } = req.body;
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found." });
  if (project.owner_id.toString() !== req.user.sub) {
    return res.status(403).json({ message: "Only owner can invite collaborators." });
  }

  let collaborator = null;
  if (collaboratorId) collaborator = await User.findById(collaboratorId);
  if (!collaborator && collaboratorEmail) collaborator = await User.findOne({ email: collaboratorEmail });
  if (!collaborator && collaboratorUsername) collaborator = await User.findOne({ username: collaboratorUsername });
  if (!collaborator) return res.status(404).json({ message: "Collaborator user not found." });
  const collaboratorIdResolved = collaborator._id.toString();

  if (!project.collaborator_ids.map(String).includes(collaboratorIdResolved)) {
    project.collaborator_ids.push(collaboratorIdResolved);
  }

  const existing = project.permissions.find((p) => p.user_id.toString() === collaboratorIdResolved);
  if (existing) existing.role = role;
  else project.permissions.push({ user_id: collaboratorIdResolved, role });

  await project.save();
  return res.json(project);
});

router.patch("/:id/permissions/:userId", authRequired, async (req, res) => {
  const { role } = req.body;
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found." });
  if (project.owner_id.toString() !== req.user.sub) {
    return res.status(403).json({ message: "Only owner can update permissions." });
  }

  const target = project.permissions.find((p) => p.user_id.toString() === req.params.userId);
  if (!target) return res.status(404).json({ message: "Permission entry not found." });

  target.role = role || target.role;
  await project.save();
  return res.json(project);
});

router.patch("/:id/status", authRequired, async (req, res) => {
  const { is_completed } = req.body;
  if (typeof is_completed !== "boolean") {
    return res.status(400).json({ message: "is_completed must be a boolean." });
  }

  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found." });
  if (project.owner_id.toString() !== req.user.sub) {
    return res.status(403).json({ message: "Only owner can update project status." });
  }

  project.is_completed = is_completed;
  await project.save();

  // When a project is completed, automatically close all open public requests.
  if (is_completed) {
    await RequestIssue.updateMany(
      { project_id: project._id, status: "open" },
      { $set: { status: "closed" } }
    );
  }

  return res.json(project);
});

router.delete("/:id", authRequired, async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found." });
  if (project.owner_id.toString() !== req.user.sub) {
    return res.status(403).json({ message: "Only owner can delete this project." });
  }

  await project.deleteOne();
  return res.json({ message: "Project deleted." });
});

export default router;
