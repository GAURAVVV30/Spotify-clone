import { Link } from "react-router-dom";
import BackButton from "../components/BackButton.jsx";

export default function LandingPage() {
  return (
    <main className="landingRoot">
      <section className="landingTile">
        <div className="landingTopActions">
          <BackButton fallback="/" />
        </div>
        <h1>Music Collaboration Platform</h1>
        <p className="landingSubtitle">
          Collaborate, upload stems, and build tracks together.
        </p>

        <div className="landingContent">
          <p>For artists, producers, and vocalists in one focused workspace.</p>
        </div>

        <div className="landingActions">
          <Link to="/signup" className="button landingButton">
            Join Now
          </Link>
          <Link to="/login" className="button landingButton">
            Login
          </Link>
        </div>
      </section>
    </main>
  );
}
