import { useState, useEffect, useRef, useCallback } from "react";
import Navbar from "../components/Navbar";
import { useWebSocket } from "../hooks/useWebSocket";
import { useAuth } from "../contexts/AuthContext";
import api from "../utils/api";
import {
  Send, Image, Phone, VideoIcon,
  Smile, Reply, Trash2, Check, CheckCheck,
  X, Wifi, WifiOff, MoreHorizontal, Download, Heart,
  ChevronLeft, Info, Plus
} from "lucide-react";
import toast from "react-hot-toast";
import "./ChatPage.css";

const EMOJI_REACTIONS = [
  "❤️",
  "😂",
  "😮",
  "😢",
  "😍",
  "🥰",
  "😘",
  "🥺"
];


const ALL_REACTIONS = [
  "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇",
  "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗", "😙", "😚",
  "☺️", "😋", "😛", "😜", "🤪", "😝", "🤭", "🫢", "🫣", "🤗",
  "🤔", "🫡", "🤨", "😐", "😑", "😶", "🙄", "😏", " 😣", "😥",
  "😮", "🤐", "😯", "😪", "😫", "🥱", "😴", "😌", "😔", "🥺",
  "😢", "😭", "😤", "😠", "😡", "🤬", "😱", "😨", "😰",
  "😳", "🤯", "😎", "🤓", "🧐", "🤠", "🥳", "🤩", "🥸",
  "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎",
  "💔", "❣️", "💕", "💞", "💓", "💗", "💖", "💘", "💝",
  "💟", "❤️‍🔥", "❤️‍🩹", "🫶", "💋", "🥰", "😍",
  "✨", "💫", "⭐", "🌟", "🌸", "🌺", "🌷", "🌹", "🌻",
  "🌼", "🍀", "☘️", "🌿", "🪷", "🦋", "🐝", "🐻", "🐼",
  "🐰", "🐱", "🐶", "🦄",
  "👍", "👎", "👏", "🙌", "🙏", "🤝", "✌️", "🤞",
  "🤟", "🤘", "👌", "👋", "🖐️", "✋", "🫰", "🫶",
  "🔥", "💯", "🎉", "🎊", "🎈", "🎁", "🎀", "🎵",
  "🎶", "🚀", "⚡", "💥", "🌈", "☀️", "🌙", "☁️",
  "🍕", "🍔", "🍟", "🍩", "🍪", "🍫", "🍓", "🍒",
  "🍉", "🍇", "🍎", "🍭", "🍬", "☕",
  "🐱", "🐶", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨",
  "🐯", "🦁", "🐸", "🐵", "🐧", "🐥",
  "💎", "👑", "💍", "📱", "💻", "🎧", "📸", "🕶️",
  "⌚", "🎮", "📚", "✏️",
  "✅", "❌", "⭕", "❗", "❓", "‼️", "⁉️",
  "✔️", "☑️", "⭐", "🌈", "♾️"
];
const STICKERS = [
  "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇",
  "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗", "😙", "😚",
  "☺️", "😋", "😛", "😜", "🤪", "😝", "🤭", "🫢", "🫣", "🤗",
  "🤔", "🫡", "🤨", "😐", "😑", "😶", "🙄", "😏", "😣", "😥",
  "😮", "🤐", "😯", "😪", "😫", "🥱", "😴", "😌", "😔", "🥺",
  "😢", "😭", "😤", "😠", "😡", "🤬", "😱", "😨", "😰",
  "😳", "🤯", "😎", "🤓", "🧐", "🤠", "🥳", "🤩", "🥸",
  "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎",
  "💔", "❣️", "💕", "💞", "💓", "💗", "💖", "💘", "💝",
  "💟", "❤️‍🔥", "❤️‍🩹", "🫶", "💋", "🥰", "😍",
  "✨", "💫", "⭐", "🌟", "🌸", "🌺", "🌷", "🌹", "🌻",
  "🌼", "🍀", "☘️", "🌿", "🪷", "🦋", "🐝", "🐻", "🐼",
  "🐰", "🐱", "🐶", "🦄",
  "👍", "👎", "👏", "🙌", "🙏", "🤝", "✌️", "🤞",
  "🤟", "🤘", "👌", "👋", "🖐️", "✋", "🫰", "🫶",
  "🔥", "💯", "🎉", "🎊", "🎈", "🎁", "🎀", "🎵",
  "🎶", "🚀", "⚡", "💥", "🌈", "☀️", "🌙", "☁️",
  "🍕", "🍔", "🍟", "🍩", "🍪", "🍫", "🍓", "🍒",
  "🍉", "🍇", "🍎", "🍭", "🍬", "☕",
  "🐱", "🐶", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨",
  "🐯", "🦁", "🐸", "🐵", "🐧", "🐥",
  "💎", "👑", "💍", "📱", "💻", "🎧", "📸", "🕶️",
  "⌚", "🎮", "📚", "✏️",
  "✅", "❌", "⭕", "❗", "❓", "‼️", "⁉️",
  "✔️", "☑️", "⭐", "🌈", "♾️"
];

// ── Message Bubble ─────────────────────────────────────────────
function Bubble({ msg, isMe, onDelete, onReact, onReply, messages }) {
  const [showMenu, setShowMenu] = useState(false);
  const [showMoreReactions, setShowMoreReactions] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const menuRef = useRef();

  useEffect(() => {
    const close = (e) => {
      if (!menuRef.current?.contains(e.target)) {
        setShowMenu(false);
        setShowReactions(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (msg.deleted) {
    return (
      <div className={`bubble-row ${isMe ? "me" : "them"}`}>
        <div className="bubble deleted-bubble">
          <span>You unsent a message</span>
        </div>
      </div>
    );
  }

  const reactions = msg.reactions || [];

  return (
    <div
      className={`bubble-row ${isMe ? "me" : "them"}`}
      onDoubleClick={() => setShowReactions(true)}
    >
      {/* Reply quote */}
      {msg.replyToId && (
        <div className={`reply-preview ${isMe ? "me" : "them"}`}>
          <span className="reply-bar" />

          <p>
            {msg.replyToContent
              || messages?.find(m => m.id === msg.replyToId)?.content
              || "Original message"}
          </p>

        </div>
      )}

      <div className="bubble-wrapper" ref={menuRef}>
        {/* Three-dot menu button */}
        <button className="bubble-menu-btn" onClick={() => setShowMenu(m => !m)}>
          <MoreHorizontal size={15} />
        </button>

        {/* Bubble */}
        <div className={`bubble ${isMe ? "bubble-me" : "bubble-them"}`}>
          {/* Media */}
          {msg.msgType === "image" && msg.mediaUrl && (
            <div className="media-wrap">
              <img
                src={msg.mediaUrl}
                alt="img"
                className="msg-media-img"
                onClick={() => window.open(msg.mediaUrl, "_blank")}
              />
              <a href={msg.mediaUrl} download className="media-download">
                <Download size={13} />
              </a>
            </div>
          )}
          {msg.msgType === "video" && msg.mediaUrl && (
            <div className="media-wrap">
              <video src={msg.mediaUrl} controls className="msg-media-video" />
            </div>
          )}
          {msg.msgType === "audio" && msg.mediaUrl && (
            <audio src={msg.mediaUrl} controls className="msg-audio" />
          )}
          {msg.msgType === "sticker" && (
            <span className="msg-sticker">{msg.content}</span>
          )}
          {/* Text */}
          {msg.content && msg.msgType !== "sticker" && (
            <p className="bubble-text">{msg.content}</p>
          )}

          {msg.msgType === "gif" && msg.mediaUrl && (
            <img
              src={msg.mediaUrl}
              className="msg-gif"
            />
          )}

          {/* Time + seen ticks */}
          <div className="bubble-meta">
            <span className="bubble-time">
              {new Date(msg.createdAt).toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
            {isMe && (
              <span className="bubble-seen">
                {msg.seen ? <CheckCheck size={12} /> : <Check size={12} />}
              </span>
            )}
          </div>
        </div>

        {/* Context menu */}
        {showMenu && (
          <div className={`bubble-menu ${isMe ? "menu-me" : "menu-them"}`}>
            <button onClick={() => { onReply(msg); setShowMenu(false); }}>
              <Reply size={15} /> Reply
            </button>
            <button onClick={() => { setShowReactions(true); setShowMenu(false); }}>
              <Heart size={15} /> React
            </button>
            {isMe && (
              <button className="danger" onClick={() => { onDelete(msg.id); setShowMenu(false); }}>
                <Trash2 size={15} /> Unsend
              </button>
            )}
            {msg.mediaUrl && (
              <a href={msg.mediaUrl} download className="menu-item">
                <Download size={15} /> Download
              </a>
            )}
          </div>
        )}

        {/* Emoji reaction picker */}
        {showReactions && (
          <div className={`reaction-picker ${isMe ? "picker-me" : "picker-them"}`}>
            {ALL_REACTIONS.map(e => (
              <button
                key={e}
                onClick={() => {
                  onReact(msg.id, e);
                  setShowReactions(false);
                }}
              >
                {e}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Reactions chips */}
      {reactions.length > 0 && (
        <div className={`reactions-row ${isMe ? "me" : "them"}`}>
          {reactions.map(r => (
            <span key={r.id} className="reaction-chip">{r.emoji}</span>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Call Overlay ──────────────────────────────────────────────
function CallOverlay({ callState, localStream, remoteStream, onEnd, onAccept, onDecline }) {
  const localVideoRef = useRef();
  const remoteAudioRef = useRef();
  const remoteVideoRef = useRef();

  useEffect(() => {
    if (remoteAudioRef.current && remoteStream) {
      remoteAudioRef.current.srcObject = remoteStream;
      remoteAudioRef.current.play().catch(() => { });
    }
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  return (
    <div className="call-overlay">
      {callState.type === "video" ? (
        <>
          <audio ref={remoteAudioRef} autoPlay />
          <video ref={remoteVideoRef} autoPlay playsInline muted={false} className="remote-video" />
          <video ref={localVideoRef} autoPlay playsInline muted className="local-video" />
        </>
      ) : (
        <>
          <audio ref={remoteAudioRef} autoPlay />
          <div className="call-pulse" />
          <div className="voice-call-ui">
            <div className="call-avatar">💕</div>
            <h2>
              {callState.incoming
                ? "Incoming call…"
                : callState.status === "ringing"
                  ? "Ringing…"
                  : "In call"}
            </h2>
          </div>
        </>
      )}

      <div className="call-controls">
        {callState.incoming && callState.status === "ringing" ? (
          <>
            <button className="call-btn accept" onClick={onAccept}>
              <Phone size={24} />
            </button>
            <button className="call-btn decline" onClick={onDecline}>
              <Phone size={24} />
            </button>
          </>
        ) : (
          <button className="call-btn end" onClick={onEnd}>
            <Phone size={24} />
          </button>
        )}
      </div>
    </div>
  );
}

// ── Main Chat Page ────────────────────────────────────────────
export default function ChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [showGifs, setShowGifs] = useState(false);
  const [gifResults, setGifResults] = useState([]);
  const [input, setInput] = useState("");
  const pendingCandidates = useRef([]);
  const pendingOfferRef = useRef(null);
  const [theirTyping, setTheirTyping] = useState(false);
  const [otherOnline, setOtherOnline] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [showStickers, setShowStickers] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [callState, setCallState] = useState(null);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const bottomRef = useRef(null);
  const typingTimer = useRef(null);
  const peerRef = useRef(null);
  const fileInputRef = useRef(null);
  const apiBase = import.meta.env.VITE_API_URL || "";

  const searchGifs = async (query = "trending") => {
    try {
      const res = await fetch(
        `https://api.giphy.com/v1/gifs/search?api_key=3WUn5JP242rnj9NqUq25SjgjS80aXuRo&q=${query}&limit=10000 `
      );
      //3WUn5JP242rnj9NqUq25SjgjS80aXuRo

      const data = await res.json();

      setGifResults(
        data.data.map(g => g.images.fixed_height.url)
      );

    } catch (err) {
      console.log(err);
    }
  };

  // ── WebSocket handler
  const handleWsMsg = useCallback((data) => {
    switch (data.type) {
      case "chat":
        setMessages(prev =>
          prev.find(m => m.id === data.id) ? prev : [...prev, data]
        );
        break;
      case "delete_message":
        setMessages(prev =>
          prev.map(m =>
            m.id === data.id ? { ...m, deleted: true, content: null, mediaUrl: null } : m
          )
        );
        break;
      case "reaction":
        setMessages(prev =>
          prev.map(m => {
            if (m.id !== data.messageId) return m;
            const existing = (m.reactions || []).find(r => r.senderId === data.senderId);
            if (existing) {
              if (existing.emoji === data.emoji)
                return { ...m, reactions: m.reactions.filter(r => r.senderId !== data.senderId) };
              return {
                ...m,
                reactions: m.reactions.map(r =>
                  r.senderId === data.senderId ? { ...r, emoji: data.emoji } : r
                ),
              };
            }
            return {
              ...m,
              reactions: [
                ...(m.reactions || []),
                { id: Date.now(), emoji: data.emoji, senderId: data.senderId },
              ],
            };
          })
        );
        break;
      case "seen":
        setMessages(prev =>
          prev.map(m => data.messageIds?.includes(m.id) ? { ...m, seen: true } : m)
        );
        break;
      case "typing":
        if (data.senderRole !== user?.role) setTheirTyping(data.isTyping);
        break;
      case "presence":
        if (data.role !== user?.role) setOtherOnline(data.online);
        break;
      case "call-request":
        if (data.fromRole !== user?.role)
          setCallState({ type: data.callType, incoming: true, status: "ringing" });
        break;
      case "call-accept":
        if (data.fromRole !== user?.role) {
          setCallState(s => s ? { ...s, status: "connected" } : s);
          handleAnswer(data);
        }
        break;
      case "call-decline":
        if (data.fromRole !== user?.role) { endCall(); toast("Call declined 📵"); }
        break;
      case "call-end":
        if (data.fromRole !== user?.role) endCall();
        break;
      case "offer":
        if (data.fromRole !== user?.role) pendingOfferRef.current = data;
        break;
      case "answer":
        if (data.fromRole !== user?.role)
          peerRef.current?.setRemoteDescription(data.sdp).catch(() => { });
        break;
      case "ice-candidate":
        if (data.fromRole !== user?.role) {
          if (!peerRef.current) pendingCandidates.current.push(data.candidate);
          else peerRef.current.addIceCandidate(data.candidate).catch(() => { });
        }
        break;
    }
  }, [user]);

  const { connected, send } = useWebSocket(handleWsMsg);

  useEffect(() => {
    api.get("/chat").then(res => setMessages(res.data)).catch(() => { });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, theirTyping]);

  useEffect(() => {
    const unseen = messages
      .filter(m => !m.seen && m.senderRole !== user?.role && !m.deleted)
      .map(m => m.id);
    if (unseen.length) {
      send({ type: "seen", messageIds: unseen });
      api.post("/chat/seen", { messageIds: unseen }).catch(() => { });
    }
  }, [messages]);

  // ── Send message
  const sendMsg = async (e) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput("");
    send({ type: "typing", isTyping: false });

    const msgPayload = {
      content: text,
      msgType: "text",
      replyToId: replyTo?.id || null,
      replyToContent: replyTo?.content || null,
    };
    const tempId = `temp-${Date.now()}`;
    setMessages(prev => [
      ...prev,
      {
        id: tempId,
        ...msgPayload,
        senderId: user.userId,
        senderRole: user.role,
        createdAt: new Date().toISOString(),
        seen: false,
        deleted: false,
        reactions: [],
      },
    ]);
    setReplyTo(null);
    send({ type: "chat", id: tempId, ...msgPayload });
    try { await api.post("/chat", msgPayload); } catch { }
  };

  const handleInputChange = (val) => {
    setInput(val);
    send({ type: "typing", isTyping: true });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(
      () => send({ type: "typing", isTyping: false }),
      1500
    );
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await api.post("/chat/upload", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const { mediaUrl, mediaType } = res.data;
      const msgPayload = {
        content: null,
        mediaUrl: `${apiBase}${mediaUrl}`,
        mediaType,
        msgType: mediaType,
        replyToId: replyTo?.id || null,
      };
      const tempId = `temp-${Date.now()}`;
      setMessages(prev => [
        ...prev,
        {
          id: tempId,
          ...msgPayload,
          senderId: user.userId,
          senderRole: user.role,
          createdAt: new Date().toISOString(),
          seen: false,
          deleted: false,
          reactions: [],
        },
      ]);
      setReplyTo(null);
      send({ type: "chat", id: tempId, ...msgPayload });
      await api.post("/chat", msgPayload);
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const sendSticker = (emoji) => {
    const msgPayload = { content: emoji, msgType: "sticker", mediaUrl: null };
    const tempId = `temp-${Date.now()}`;
    setMessages(prev => [
      ...prev,
      {
        id: tempId,
        ...msgPayload,
        senderId: user.userId,
        senderRole: user.role,
        createdAt: new Date().toISOString(),
        seen: false,
        deleted: false,
        reactions: [],
      },
    ]);
    send({ type: "chat", id: tempId, ...msgPayload });
    api.post("/chat", msgPayload).catch(() => { });
    setShowStickers(false);
  };

  const sendGif = (url) => {

    const msgPayload = {
      content: url,
      mediaUrl: url,
      msgType: "gif"
    };


    const tempId = `temp-${Date.now()}`;

    setMessages(prev => [
      ...prev,
      {
        id: tempId,
        ...msgPayload,
        senderId: user.userId,
        senderRole: user.role,
        createdAt: new Date().toISOString(),
        reactions: []
      }
    ]);


    send({
      type: "chat",
      id: tempId,
      ...msgPayload
    });


    api.post("/chat", msgPayload).catch(() => { });

    setShowGifs(false);

  };

  const deleteMsg = async (id) => {
    send({ type: "delete_message", id });
    setMessages(prev => prev.map(m => m.id === id ? { ...m, deleted: true } : m));
    try { await api.delete(`/chat/${id}`); } catch { }
  };

  const reactMsg = async (id, emoji) => {
    send({ type: "reaction", messageId: id, emoji });
    try { await api.post(`/chat/${id}/react`, { emoji }); } catch { }
  };

  // ── WebRTC
  const createPeer = async (callType) => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: callType === "video",
      audio: true,
    });
    setLocalStream(stream);

    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        {
          urls: "turn:openrelay.metered.ca:80",
          username: "openrelayproject",
          credential: "openrelayproject",
        },
      ],
    });
    peerRef.current = pc;

    pendingCandidates.current.forEach(c => pc.addIceCandidate(c).catch(() => { }));
    pendingCandidates.current = [];

    stream.getTracks().forEach(t => pc.addTrack(t, stream));

    pc.ontrack = (e) => {
      setRemoteStream(prev => {
        const s = prev || new MediaStream();
        s.addTrack(e.track);
        return s;
      });
    };
    pc.onicecandidate = (e) => {
      if (e.candidate) send({ type: "ice-candidate", candidate: e.candidate });
    };
    pc.oniceconnectionstatechange = () => {
      console.log("ICE STATE:", pc.iceConnectionState);
    };
    return pc;
  };

  const startCall = async (callType) => {
    if (peerRef.current) endCall();
    pendingOfferRef.current = null;
    pendingCandidates.current = [];
    const pc = await createPeer(callType);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    send({ type: "call-request", callType });
    send({ type: "offer", sdp: offer });
    setCallState({ type: callType, incoming: false, status: "ringing" });
    await api.post("/chat/calls", { type: callType, status: "missed" }).catch(() => { });
  };

  const handleAnswer = async (data) => {
    if (data.sdp) await peerRef.current?.setRemoteDescription(data.sdp).catch(() => { });
  };

  const acceptCall = async () => {
    const cs = callState;
    const pc = await createPeer(cs.type);
    if (pendingOfferRef.current) {
      await pc.setRemoteDescription(pendingOfferRef.current.sdp);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      send({ type: "answer", sdp: answer });
      pendingOfferRef.current = null;
    }
    setCallState({ ...cs, incoming: false, status: "connected" });
    send({ type: "call-accept", callType: cs.type });
    await api.post("/chat/calls", { type: cs.type, status: "answered" }).catch(() => { });
  };

  const endCall = () => {
    localStream?.getTracks().forEach(t => t.stop());
    if (peerRef.current) {
      peerRef.current.ontrack = null;
      peerRef.current.onicecandidate = null;
      peerRef.current.close();
      peerRef.current = null;
    }
    setLocalStream(null);
    setRemoteStream(null);
    pendingOfferRef.current = null;
    pendingCandidates.current = [];
    send({ type: "call-end" });
    setCallState(null);
  };

  // Group by date
  let lastDate = "";

  return (
    <div className="chat-page">
      {/* Navbar hidden in CSS for full-screen chat feel */}
      <Navbar />

      {callState && (
        <CallOverlay
          callState={callState}
          localStream={localStream}
          remoteStream={remoteStream}
          onEnd={endCall}
          onAccept={acceptCall}
          onDecline={() => { send({ type: "call-decline" }); setCallState(null); }}
        />
      )}

      <div className="chat-wrapper">

        {/* ── Header ── */}
        <div className="chat-header-bar">
          <div className="chat-header-left">
            {/* Back arrow */}
            <button
              style={{
                background: "none", border: "none", cursor: "pointer",
                color: "var(--ig-text)", display: "flex", alignItems: "center",
                padding: "4px", marginLeft: "-4px", flexShrink: 0,
              }}
              onClick={() => window.history.back()}
              aria-label="Back"
            >
              <ChevronLeft size={26} />
            </button>

            {/* Avatar + name */}
            <div className="chat-avatar-wrap">
              <div className="chat-avatar">💕</div>
              {otherOnline && <span className="online-dot" />}
            </div>
            <div>
              <h3>Our Chat</h3>
              <span className={`presence-text ${otherOnline ? "online" : "offline"}`}>
                {theirTyping ? "typing…" : otherOnline ? "Active now" : "Offline"}
              </span>
            </div>
          </div>

          <div className="chat-header-actions">
            <button className="hdr-btn" title="Voice call" onClick={() => startCall("voice")}>
              <Phone size={22} />
            </button>
            <button className="hdr-btn" title="Video call" onClick={() => startCall("video")}>
              <VideoIcon size={22} />
            </button>
            <button className="hdr-btn" title="Info">
              <Info size={22} />
            </button>
          </div>
        </div>

        {/* ── Messages ── */}
        <div className="chat-messages">
          {messages.map((m, i) => {
            const isMe = m.senderRole === user?.role;
            const dateStr = new Date(m.createdAt).toLocaleDateString("en-IN", {
              day: "numeric", month: "long",
            });
            const showDate = dateStr !== lastDate;
            lastDate = dateStr;
            return (
              <div key={m.id || i}>
                {showDate && (
                  <div className="date-divider"><span>{dateStr}</span></div>
                )}
                <Bubble
                  msg={m}
                  isMe={isMe}
                  myUserId={user?.userId}
                  onDelete={deleteMsg}
                  onReact={reactMsg}
                  onReply={setReplyTo}
                  messages={messages}
                />
              </div>
            );
          })}

          {theirTyping && (
            <div className="bubble-row them">
              <div className="bubble bubble-them typing-dots">
                <span /><span /><span />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* ── Reply bar ── */}
        {replyTo && (
          <div className="reply-bar-active">
            <Reply size={15} color="#0095f6" />
            <p className="reply-bar-text">{replyTo.content || "Media"}</p>
            <button className="reply-close" onClick={() => setReplyTo(null)}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* ── Sticker picker ── */}
        {showStickers && (
          <div className="sticker-picker">
            {STICKERS.map(s => (
              <button key={s} className="sticker-btn" onClick={() => sendSticker(s)}>{s}</button>
            ))}
          </div>
        )}



        {showGifs && (
          <div className="gif-picker">

            {gifResults.map((gif, index) => (
              <img
                key={index}
                src={gif}
                onClick={() => sendGif(gif)}
              />
            ))}

          </div>
        )}

        {/* ── Input bar ── */}
        <div className="chat-input-bar">
          {/* Emoji / sticker toggle */}
          <div className="media-buttons">

            <button
              className="attach-btn"
              onClick={() => setShowStickers(s => !s)}
            >
              <Smile size={26} />
            </button>


            <button
              className="attach-btn"
              onClick={() => {
                setShowGifs(g => !g);
                searchGifs();
              }}
            >
              GIF
            </button>

          </div>

          {/* Text pill */}
          <div className="chat-input-pill">
            <input
              value={input}
              onChange={e => handleInputChange(e.target.value)}
              placeholder="Message…"
              className="chat-input"
              autoComplete="off"
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) sendMsg(e); }}
            />
          </div>

          {input.trim() ? (
            /* Send text button */
            <button
              type="button"
              className="send-btn"
              onClick={sendMsg}
              aria-label="Send"
            >
              Send
            </button>
          ) : (
            /* Camera / media button when no text */
            <label className="attach-btn" title="Send photo or video" aria-label="Attach media">
              {uploading ? (
                <span className="spinner-sm" />
              ) : (
                <Image size={26} />
              )}
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: "none" }}
                accept="image/*,video/*,audio/*"
                onChange={handleFileUpload}
              />
            </label>
          )}
        </div>

        {/* Connection indicator */}
        <div className="conn-bar">
          {connected
            ? <span className="conn-ok"><Wifi size={10} /> End-to-end encrypted</span>
            : <span className="conn-bad"><WifiOff size={10} /> Reconnecting…</span>
          }
        </div>

      </div>
    </div>
  );
}