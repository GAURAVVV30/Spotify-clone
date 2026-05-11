import express from "express";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { authRequired } from "../middleware/auth.js";
import { env } from "../config/env.js";
import { Track } from "../models/Track.js";
import { Project } from "../models/Project.js";

const router = express.Router();

const s3Client = new S3Client({
  region: env.awsRegion,
  credentials: {
    accessKeyId: env.awsAccessKeyId,
    secretAccessKey: env.awsSecretAccessKey
  }
});

router.post("/upload", authRequired, async (req, res) => {
  const { projectId, fileName, contentType } = req.body;
  if (!projectId || !fileName || !contentType) {
    return res.status(400).json({ message: "projectId, fileName, and contentType are required." });
  }

  const project = await Project.findById(projectId);
  if (!project) return res.status(404).json({ message: "Project not found." });
  const allowed =
    project.owner_id.toString() === req.user.sub ||
    project.collaborator_ids.map(String).includes(req.user.sub);
  if (!allowed) return res.status(403).json({ message: "You do not have access to this project." });

  if (!env.awsBucket) {
    return res.status(500).json({ message: "AWS bucket is not configured." });
  }

  const latest = await Track.findOne({ project_id: projectId }).sort({ version_number: -1 });
  const nextVersion = latest ? latest.version_number + 1 : 1;
  const objectKey = `projects/${projectId}/v${nextVersion}-${Date.now()}-${fileName}`;

  const command = new PutObjectCommand({
    Bucket: env.awsBucket,
    Key: objectKey,
    ContentType: contentType
  });
  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 60 * 10 });
  const s3Url = `https://${env.awsBucket}.s3.${env.awsRegion}.amazonaws.com/${objectKey}`;

  const track = await Track.create({
    project_id: projectId,
    version_number: nextVersion,
    s3_url: s3Url,
    uploader_id: req.user.sub,
    file_name: fileName
  });

  return res.status(201).json({ uploadUrl, track });
});

router.get("/by-project/:projectId", authRequired, async (req, res) => {
  const { projectId } = req.params;
  const project = await Project.findById(projectId);
  if (!project) return res.status(404).json({ message: "Project not found." });

  const allowed =
    project.owner_id.toString() === req.user.sub ||
    project.collaborator_ids.map(String).includes(req.user.sub);
  if (!allowed) return res.status(403).json({ message: "You do not have access to this project." });

  const tracks = await Track.find({ project_id: projectId }).sort({ version_number: -1 });
  return res.json(tracks);
});

router.get("/:id", authRequired, async (req, res) => {
  const track = await Track.findById(req.params.id);
  if (!track) return res.status(404).json({ message: "Track not found." });
  const project = await Project.findById(track.project_id);
  if (!project) return res.status(404).json({ message: "Parent project not found." });
  const allowed =
    project.owner_id.toString() === req.user.sub ||
    project.collaborator_ids.map(String).includes(req.user.sub);
  if (!allowed) return res.status(403).json({ message: "You do not have access to this track." });
  return res.json(track);
});

export default router;
