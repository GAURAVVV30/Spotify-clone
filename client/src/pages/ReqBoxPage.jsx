import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api.js";

const INSTRUMENT_OPTIONS = ["Drums", "Bass", "Synth", "Guitar", "Vocals", "FX", "Piano", "Strings"];

export default function ReqBoxPage() {
  const [me, setMe] = useState(null);
  const [projects, setProjects] = useState([]);
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [form, setForm] = useState({
    project_id: "",
    specific_need: "",
    instruments_used: []
  });

  async function load() {
    setError("");
    try {
      const [meData, projectData, reqData] = await Promise.all([
        apiRequest("/users/me"),
        apiRequest("/projects"),
        apiRequest("/requests")
      ]);
      setMe(meData);
      setProjects(projectData);
      setRequests(reqData);
      if (!form.project_id && projectData[0]?._id) {
        setForm((prev) => ({ ...prev, project_id: projectData[0]._id }));
      }
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const ownedProjects = useMemo(
    () => projects.filter((p) => me && String(p.owner_id) === String(me._id) && !p.is_completed),
    [projects, me]
  );

  function toggleInstrument(name) {
    setForm((prev) => ({
      ...prev,
      instruments_used: prev.instruments_used.includes(name)
        ? prev.instruments_used.filter((x) => x !== name)
        : [...prev.instruments_used, name]
    }));
  }

  async function createRequest(e) {
    e.preventDefault();
    setStatus("");
    setError("");
    try {
      await apiRequest("/requests", {
        method: "POST",
        body: JSON.stringify(form)
      });
      setForm((prev) => ({ ...prev, specific_need: "", instruments_used: [] }));
      setStatus("Request posted to global Req Box.");
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function sendInterest(requestId) {
    setError("");
    setStatus("");
    try {
      await apiRequest(`/requests/${requestId}/interest`, { method: "POST" });
      setStatus("Interest sent via DM to project owner.");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h2 className="pageTitle">Global Req Box</h2>
      <p className="muted">
        Post collaboration issues publicly and connect via DMs when someone is interested.
      </p>

      <section className="card">
        <h3>Create Request</h3>
        {ownedProjects.length === 0 ? (
          <p className="muted">You need at least one active project that you own to post a request.</p>
        ) : (
          <form onSubmit={createRequest}>
            <select
              value={form.project_id}
              onChange={(e) => setForm((prev) => ({ ...prev, project_id: e.target.value }))}
            >
              {ownedProjects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title} ({p.genre || "N/A"})
                </option>
              ))}
            </select>
            <textarea
              placeholder="Specific need (e.g. Help needed to complete lyrics)"
              value={form.specific_need}
              onChange={(e) => setForm((prev) => ({ ...prev, specific_need: e.target.value }))}
            />
            <div className="lyricInstrumentWrap">
              {INSTRUMENT_OPTIONS.map((name) => (
                <label key={name} className="lyricInstrumentChip">
                  <input
                    type="checkbox"
                    checked={form.instruments_used.includes(name)}
                    onChange={() => toggleInstrument(name)}
                  />
                  <span>{name}</span>
                </label>
              ))}
            </div>
            <button type="submit">Post Request</button>
          </form>
        )}
      </section>

      <section className="card">
        <h3>Open Requests</h3>
        {requests.length === 0 ? (
          <p className="muted">No open requests yet.</p>
        ) : (
          requests.map((r) => {
            const isMine = me && String(r.owner_id) === String(me._id);
            return (
              <article key={r._id} className="requestCard">
                <h4>{r.project_title}</h4>
                <p>Genre: {r.genre || "N/A"}</p>
                <p>Instruments: {(r.instruments_used || []).join(", ") || "N/A"}</p>
                <p>Need: {r.specific_need}</p>
                {!isMine && (
                  <button type="button" onClick={() => sendInterest(r._id)}>
                    Send Interest
                  </button>
                )}
              </article>
            );
          })
        )}
      </section>

      {status && <p className="accentText">{status}</p>}
      {error && <p className="error">{error}</p>}
    </div>
  );
}

