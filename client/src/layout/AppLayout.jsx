import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../api.js";
import BackButton from "../components/BackButton.jsx";

const instruments = ["Drums", "Bass", "Synth", "Guitar", "Vocals", "FX"];

export default function AppLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeInstrument, setActiveInstrument] = useState(instruments[0]);
  const [tracks, setTracks] = useState([]);
  const isProjectRoute = location.pathname.startsWith("/project/");
  const projectId = isProjectRoute ? location.pathname.split("/")[2] : "";
  const [selectedInstrument, setSelectedInstrument] = useState(instruments[0]);
  const [partnerQuery, setPartnerQuery] = useState("");
  const [partnerResults, setPartnerResults] = useState([]);
  const [inviteError, setInviteError] = useState("");

  const handleLogout = () => {
    localStorage.clear();
    navigate("/", { replace: true });
  };

  const handleAddTrack = (instrumentName) => {
    setActiveInstrument(instrumentName);
    setTracks((prev) => {
      const exists = prev.some((t) => t.name === instrumentName);
      if (exists) return prev;
      return [
        ...prev,
        {
          id: `track-${instrumentName.toLowerCase()}-${Date.now()}`,
          name: instrumentName,
          volume: 80
        }
      ];
    });
  };

  const handleAddSelectedTrack = () => {
    handleAddTrack(selectedInstrument);
  };

  async function searchPartners() {
    setInviteError("");
    setPartnerResults([]);
    try {
      const res = await apiRequest(`/users/search?q=${encodeURIComponent(partnerQuery)}`);
      setPartnerResults(res);
    } catch (err) {
      setInviteError(err.message);
    }
  }

  async function invitePartner(user) {
    if (!projectId) return;
    setInviteError("");
    try {
      await apiRequest(`/projects/${projectId}/invite`, {
        method: "POST",
        body: JSON.stringify({ collaboratorId: user._id, role: "editor" })
      });
      setPartnerQuery("");
      setPartnerResults([]);
    } catch (err) {
      setInviteError(err.message);
    }
  }

  const handleVolumeChange = (trackId, nextVolume) => {
    setTracks((prev) =>
      prev.map((track) =>
        track.id === trackId ? { ...track, volume: Number(nextVolume) } : track
      )
    );
  };

  const handleRemoveTrack = (trackId) => {
    setTracks((prev) => prev.filter((track) => track.id !== trackId));
  };

  return (
    <div className="appShell">
      <header className="topNav">
        <div className="brand">
          <BackButton fallback="/dashboard" />
          <span className="brandDot" />
          <span>DAW Collab</span>
        </div>

        <div className="topNavRight">
          <Link className="topNavLink" to="/dashboard">
            Home
          </Link>
          <Link className="topNavLink" to="/req-box">
            Req Box
          </Link>
          <Link className="topNavLink" to="/messages">
            DMs
          </Link>
          <button className="topNavButton" type="button" onClick={() => alert("Save is a stub for now.")}>
            Save
          </button>
          <Link className="topNavLink" to="/profile">
            Profile
          </Link>
          <button className="topNavButton topNavButtonDanger" type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <aside className="leftSidebar">
        {isProjectRoute && (
          <>
            <div className="sidebarTitle">Instruments</div>
            <div className="sidebarButtons">
              <select
                className="sidebarSelect"
                value={selectedInstrument}
                onChange={(e) => setSelectedInstrument(e.target.value)}
              >
                {instruments.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className={`sidebarButton ${selectedInstrument === activeInstrument ? "sidebarButtonActive" : ""}`}
                onClick={handleAddSelectedTrack}
              >
                Add Track
              </button>
            </div>

            <div className="sidebarInviteBox">
              <div className="sidebarTitle">Invite Collaborators</div>
              <div className="inviteRow">
                <input
                  value={partnerQuery}
                  onChange={(e) => setPartnerQuery(e.target.value)}
                  placeholder="Search username or email"
                />
                <button type="button" onClick={searchPartners}>
                  Search
                </button>
              </div>
              {inviteError && <p className="error">{inviteError}</p>}
              {partnerResults.length > 0 && (
                <div className="inviteResults">
                  {partnerResults.map((u) => (
                    <div key={u._id} className="inviteResultRow">
                      <div className="inviteUser">
                        <div className="inviteUserName">{u.username}</div>
                        <div className="inviteUserEmail">{u.email}</div>
                      </div>
                      <button type="button" className="inviteButton" onClick={() => invitePartner(u)}>
                        Invite
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </aside>

      <main className={`workspace ${isProjectRoute ? "" : "workspaceNoMixer"}`}>{children}</main>

      {isProjectRoute && (
        <footer className="mixerPanel">
          <div className="mixerTitle">Mixer</div>
          <div className="mixerGrid">
            {tracks.length === 0 ? (
              <div className="mixerEmpty">Select an instrument from the left to add its track mixer.</div>
            ) : (
              tracks.map((track) => (
                <div className="mixerCell" key={track.id}>
                  <div className="mixerTrackHeader">
                    <div className="mixerLabel">{track.name}</div>
                    <button
                      type="button"
                      className="mixerRemoveButton"
                      onClick={() => handleRemoveTrack(track.id)}
                    >
                      x
                    </button>
                  </div>
                  <input
                    className="range"
                    type="range"
                    min="0"
                    max="100"
                    value={track.volume}
                    onChange={(e) => handleVolumeChange(track.id, e.target.value)}
                  />
                  <div className="mixerValue">{track.volume}%</div>
                </div>
              ))
            )}
          </div>

        </footer>
      )}
    </div>
  );
}

