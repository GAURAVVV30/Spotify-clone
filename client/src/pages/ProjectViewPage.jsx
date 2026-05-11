import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AudioPlayer from "../components/AudioPlayer.jsx";
import { apiRequest } from "../api.js";

const LYRIC_INSTRUMENTS = ["Drums", "Bass", "Synth", "Guitar", "Vocals", "FX", "Piano", "Strings"];

export default function ProjectViewPage() {
  const { id } = useParams();
  const [tracks, setTracks] = useState([]);
  const [activeTrackId, setActiveTrackId] = useState("");
  const [activeTrack, setActiveTrack] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [shouldPlay, setShouldPlay] = useState(false);

  const [lyricsNote, setLyricsNote] = useState("");
  const [lyricInstruments, setLyricInstruments] = useState([]);
  const [lyricsStatus, setLyricsStatus] = useState("");

  async function loadTracks() {
    setError("");
    try {
      const loadedTracks = await apiRequest(`/tracks/by-project/${id}`);
      setTracks(loadedTracks);
      const first = loadedTracks[0]?._id || "";
      setActiveTrackId(first);
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadProjectNotes() {
    try {
      const project = await apiRequest(`/projects/${id}`);
      setLyricsNote(project.lyrics_note || "");
      setLyricInstruments(Array.isArray(project.lyric_instruments) ? project.lyric_instruments : []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadActiveTrackAndComments(selectedTrackId) {
    setError("");
    try {
      const loadedTrack = await apiRequest(`/tracks/${selectedTrackId}`);
      setActiveTrack(loadedTrack);
      const loadedComments = await apiRequest(`/comments/${selectedTrackId}`);
      setComments(loadedComments);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadTracks();
    loadProjectNotes();
  }, [id]);

  useEffect(() => {
    if (activeTrackId) {
      loadActiveTrackAndComments(activeTrackId);
    } else {
      setActiveTrack(null);
      setComments([]);
    }
  }, [activeTrackId]);

  async function postComment(e) {
    e.preventDefault();
    if (!activeTrackId) return setError("Select a track version first.");
    try {
      await apiRequest("/comments", {
        method: "POST",
        body: JSON.stringify({
          track_id: activeTrackId,
          timestamp_in_track: Number(seconds),
          text: commentText
        })
      });
      setCommentText("");
      await loadActiveTrackAndComments(activeTrackId);
    } catch (err) {
      setError(err.message);
    }
  }

  function toggleLyricInstrument(name) {
    setLyricInstruments((prev) => (prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]));
  }

  async function saveLyrics() {
    setLyricsStatus("Saving...");
    try {
      await apiRequest(`/projects/${id}/lyrics`, {
        method: "PATCH",
        body: JSON.stringify({
          lyrics_note: lyricsNote,
          lyric_instruments: lyricInstruments
        })
      });
      setLyricsStatus("Saved.");
    } catch (err) {
      setLyricsStatus("");
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="projectHeader">
        <div>
          <h2 className="pageTitle">Project Workstation</h2>
          <p className="muted">Versions, playback, and timestamp comments.</p>
        </div>
        <Link className="button" to={`/upload/${id}`}>
          Upload Stem
        </Link>
      </div>

      {tracks.length === 0 ? (
        <div className="card">
          <p>No tracks uploaded yet for this project.</p>
        </div>
      ) : (
        <div className="projectGrid">
          <section className="card projectTrackColumn">
            <h3 className="surfaceTitle">Track Versions</h3>
            <div className="trackList">
              {tracks.map((t) => {
                const isActive = t._id === activeTrackId;
                return (
                  <button
                    key={t._id}
                    type="button"
                    className={`trackRow ${isActive ? "trackRowActive" : ""}`}
                    onClick={() => {
                      setActiveTrackId(t._id);
                      setShouldPlay(true);
                    }}
                  >
                    <div className="trackRowLeft">
                      <div className="trackVersion">v{t.version_number}</div>
                      <div className="trackSub">uploader: {String(t.uploader_id).slice(-6)}</div>
                    </div>
                    <div className={`trackPlayIndicator ${isActive ? "trackPlayIndicatorActive" : ""}`}>
                      {isActive ? "●" : "○"}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="playerWrap">
              <AudioPlayer
                src={activeTrack?.s3_url}
                shouldPlay={shouldPlay}
                label={`v${activeTrack?.version_number}`}
              />
            </div>
          </section>

          <section className="card projectCommentsColumn">
            <h3 className="surfaceTitle">Timestamp Comments</h3>

            <form onSubmit={postComment} className="commentForm">
              <input
                type="number"
                value={seconds}
                onChange={(e) => setSeconds(e.target.value)}
                placeholder="Timestamp in seconds"
              />
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Share feedback"
              />
              <button type="submit">Post Comment</button>
            </form>

            <div className="commentList">
              {comments.length === 0 ? (
                <p className="muted">No comments yet.</p>
              ) : (
                comments.map((c) => (
                  <div key={c._id} className="commentItem">
                    <div className="commentTime">[{c.timestamp_in_track}s]</div>
                    <div className="commentText">{c.text}</div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      <section className="card projectLyricsCard">
        <h3 className="surfaceTitle">Lyrics Notepad</h3>
        <p className="muted">Write song lyrics collaboratively and tag instruments you want to use.</p>
        <textarea
          className="lyricsInput"
          value={lyricsNote}
          onChange={(e) => setLyricsNote(e.target.value)}
          placeholder="Verse 1...

Chorus...

Bridge..."
        />
        <div className="lyricInstrumentWrap">
          {LYRIC_INSTRUMENTS.map((name) => (
            <label key={name} className="lyricInstrumentChip">
              <input
                type="checkbox"
                checked={lyricInstruments.includes(name)}
                onChange={() => toggleLyricInstrument(name)}
              />
              <span>{name}</span>
            </label>
          ))}
        </div>
        <div className="row">
          <button type="button" onClick={saveLyrics}>
            Save Lyrics Notes
          </button>
          {lyricsStatus && <p className="muted">{lyricsStatus}</p>}
        </div>
      </section>

      {error && <p className="error">{error}</p>}
    </div>
  );
}
