import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api";
import "./StreakWidget.css";

export default function StreakWidget({ adminView = false }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    const endpoint = adminView ? "/streak/admin/summary" : "/streak";
    api.get(endpoint).then(r => setData(r.data)).catch(() => { });
  }, [adminView]);

  if (!data) return null;

  const { currentStreak, longestStreak, isTodayDone, recentCheckins, lastSeenAt } = data;

  const widget = (
    <div className={`streak-widget ${isTodayDone ? "sw-done" : "sw-pending"} ${adminView ? "sw-admin" : ""}`}>
      <div className="sw-left">
        <span className="sw-fire">{isTodayDone ? "🔥" : "🩶"}</span>
        <div>
          <span className="sw-streak">{currentStreak} day streak</span>
          <span className="sw-sub">
            {isTodayDone
              ? "Checked in today ✓"
              : adminView
                ? "Not checked in yet"
                : "Tap to keep it alive →"
            }
          </span>
        </div>
      </div>
      <div className="sw-right">
        <div className="sw-dots">
          {(recentCheckins || []).slice(-7).map((c, i) => (
            <span key={i} className={`sw-dot ${c ? "sw-dot-done" : ""}`} />
          ))}
        </div>
        {adminView && lastSeenAt && (
          <span className="sw-lastseen">
            Last seen: {new Date(lastSeenAt).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })}
          </span>
        )}
        {adminView && !lastSeenAt && (
          <span className="sw-lastseen">Never visited yet</span>
        )}
      </div>
    </div>
  );

  if (adminView) return widget;
  return <Link to="/streak" style={{ textDecoration: "none" }}>{widget}</Link>;
}