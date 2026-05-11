import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api.js";

export default function UploadPortalPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function upload(e) {
    e.preventDefault();
    if (!file) return setError("Please choose an audio file.");
    setError("");
    setStatus("Requesting upload URL...");
    try {
      const data = await apiRequest("/tracks/upload", {
        method: "POST",
        body: JSON.stringify({
          projectId,
          fileName: file.name,
          contentType: file.type || "audio/mpeg"
        })
      });

      setStatus("Uploading file to S3...");
      await fetch(data.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type || "audio/mpeg" },
        body: file
      });

      setStatus("Upload complete. Returning to project...");
      navigate(`/project/${projectId}`);
    } catch (err) {
      setError(err.message);
      setStatus("");
    }
  }

  return (
    <main className="container narrow">
      <h2>Upload Portal</h2>
      <p>Drag-and-drop or choose a stem to upload as a new track version.</p>
      <form onSubmit={upload}>
        <input type="file" accept="audio/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <button type="submit">Upload</button>
      </form>
      {status && <p>{status}</p>}
      {error && <p className="error">{error}</p>}
    </main>
  );
}
