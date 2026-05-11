import { useEffect, useState } from "react";
import { apiRequest } from "../api.js";

export default function ProfilePage() {
  const [profile, setProfile] = useState({ username: "", email: "", bio: "", portfolio_links: [] });
  const [projects, setProjects] = useState([]);
  const [portfolioInput, setPortfolioInput] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    setError("");
    try {
      const data = await apiRequest("/users/me");
      setProfile({
        username: data.username || "",
        email: data.email || "",
        bio: data.bio || "",
        portfolio_links: data.portfolio_links || []
      });
      setPortfolioInput((data.portfolio_links || []).join("\n"));
      const projectData = await apiRequest("/projects");
      setProjects(projectData);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function onSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const links = portfolioInput
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const updated = await apiRequest("/users/me", {
        method: "PATCH",
        body: JSON.stringify({ bio: profile.bio, portfolio_links: links })
      });
      setProfile({
        username: updated.username || "",
        email: updated.email || "",
        bio: updated.bio || "",
        portfolio_links: updated.portfolio_links || []
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const activeProjects = projects.filter((p) => !p.is_completed);
  const completedProjects = projects.filter((p) => p.is_completed);

  return (
    <div>
      <h2>Profile</h2>
      <section className="card">
        <div className="profileStatsGrid">
          <div className="profileStatsBlock">
            <h3>Project Stats</h3>
            <p>Active Projects: {activeProjects.length}</p>
            <p>Completed Projects: {completedProjects.length}</p>
          </div>

          <div className="profileStatsBlock">
            <h4>Active</h4>
            {activeProjects.length === 0 ? (
              <p className="muted">No active projects.</p>
            ) : (
              activeProjects.map((p) => (
                <p key={p._id}>
                  {p.title} ({p.genre || "N/A"})
                </p>
              ))
            )}
          </div>

          <div className="profileStatsBlock">
            <h4>Completed</h4>
            {completedProjects.length === 0 ? (
              <p className="muted">No completed projects.</p>
            ) : (
              completedProjects.map((p) => (
                <p key={p._id}>
                  {p.title} ({p.genre || "N/A"})
                </p>
              ))
            )}
          </div>
        </div>
      </section>

      <form onSubmit={onSave} className="card">
        <div className="field">
          <label>Username</label>
          <input value={profile.username} disabled />
        </div>
        <div className="field">
          <label>Email</label>
          <input value={profile.email} disabled />
        </div>
        <div className="field">
          <label>Bio</label>
          <textarea value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
        </div>
        <div className="field">
          <label>Portfolio links (one per line)</label>
          <textarea value={portfolioInput} onChange={(e) => setPortfolioInput(e.target.value)} />
        </div>
        <button disabled={saving} type="submit">
          {saving ? "Saving..." : "Save"}
        </button>
        {error && <p className="error">{error}</p>}
      </form>
    </div>
  );
}

