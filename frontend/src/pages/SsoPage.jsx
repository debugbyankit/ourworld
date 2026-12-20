import { useEffect, useState } from "react";

// Landing page for "Open Our World" from NotesHub. NotesHub puts a one-use note after the # in the
// address. We read it, remove it from the address bar, swap it for this site's normal login and continue.
const CHAT_URL = (import.meta.env.VITE_CHAT_URL || "").replace(/\/+$/, "");
const API = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : "/api";
let started = false; // the note works once, so never send it twice

export default function SsoPage() {
  const [error, setError] = useState("");

  useEffect(() => {
    if (started) return;
    started = true;
    const note = new URLSearchParams(window.location.hash.slice(1)).get("t");
    window.history.replaceState(null, "", "/sso");
    if (!note) { setError("This link is incomplete. Please open the site again from NotesHub."); return; }

    fetch(`${API}/auth/sso`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: note }),
    })
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || "Could not sign in");
        localStorage.setItem("token", d.token);
        window.location.replace(d.role === "admin" ? "/admin" : "/");
      })
      .catch((e) => setError(e.message || "Could not sign in. Please try again from NotesHub."));
  }, []);

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, textAlign: "center", padding: 24 }}>
      {error ? (
        <>
          <div style={{ fontSize: "2rem" }}>💔</div>
          <p style={{ maxWidth: 320 }}>{error}</p>
          {CHAT_URL && <a href={`${CHAT_URL}/?stay=1`} style={{ textDecoration: "underline" }}>Back to the chat</a>}
        </>
      ) : (
        <>
          <div style={{ fontSize: "2.5rem" }}>💕</div>
          <p>Opening our world…</p>
        </>
      )}
    </div>
  );
}
