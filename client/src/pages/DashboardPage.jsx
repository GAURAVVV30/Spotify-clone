import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api.js";

const GENRES = [
  "Hip-Hop",
  "R&B",
  "Pop",
  "Rock",
  "EDM",
  "Lo-fi",
  "Jazz",
  "Classical",
  "Afrobeats",
  "Other"
];

export default function DashboardPage() {
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState(GENRES[0]);
  const [error, setError] = useState("");

  async function loadProjects() {
    try {
      const data = await apiRequest("/projects");
      setProjects(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

  async function createProject(e) {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/projects", {
        method: "POST",
        body: JSON.stringify({ title, genre })
      });
      setTitle("");
      setGenre(GENRES[0]);
      await loadProjects();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteProject(projectId) {
    setError("");
    try {
      await apiRequest(`/projects/${projectId}`, { method: "DELETE" });
      await loadProjects();
    } catch (err) {
      setError(err.message);
    }
  }

  async function markCompleted(projectId) {
    setError("");
    try {
      await apiRequest(`/projects/${projectId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ is_completed: true })
      });
      await loadProjects();
    } catch (err) {
      setError(err.message);
    }
  }

  const activeProjects = projects.filter((p) => !p.is_completed);

  return (
    <main className="container">
      <header className="row">
        <h2>Dashboard</h2>
      </header>

      <form onSubmit={createProject} className="card">
        <h3>Create Project</h3>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Project title" />
        <select value={genre} onChange={(e) => setGenre(e.target.value)}>
          {GENRES.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <button type="submit">Create</button>
      </form>

      {error && <p className="error">{error}</p>}
      <section>
        <h3>Active Projects</h3>
        {activeProjects.length === 0 ? (
          <p>No projects yet.</p>
        ) : (
          activeProjects.map((p) => (
            <article key={p._id} className="card">
              <h4>{p.title}</h4>
              <p>Genre: {p.genre || "N/A"}</p>
              <div className="row">
                <Link to={`/project/${p._id}`}>Open Workstation</Link>
                <div className="row">
                  <button type="button" onClick={() => markCompleted(p._id)}>
                    Mark Completed
                  </button>
                  <button type="button" className="topNavButtonDanger" onClick={() => deleteProject(p._id)}>
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
