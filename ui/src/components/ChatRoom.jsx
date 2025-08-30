import { useEffect, useMemo, useRef, useState } from "react";
import io from "socket.io-client";

const socket = io.connect("http://localhost:3001");
const ChatRoom = ({ username, room }) => {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const listRef = useRef(null);
  const [typingUser, setTypingUser] = useState("");
  const clearTypingTimeout = useRef(null);
  const lastEmitRef = useRef(0);

  const me = useMemo(() => username?.trim() || "", [username]);

  useEffect(() => {
    if (!room) return;
    socket.emit("join_room", room);
    const handler = (data) => {
      setMessages((prevMessages) => [...prevMessages, data]);
    };
    socket.on("receive_message", handler);
    const typingHandler = (name) => {
      if (!name || name === me) return;
      setTypingUser(name);
      if (clearTypingTimeout.current) {
        clearTimeout(clearTypingTimeout.current);
      }
      clearTypingTimeout.current = setTimeout(() => setTypingUser(""), 2000);
    };
    socket.on("user_typing", typingHandler);
    return () => {
      socket.off("receive_message", handler);
      socket.off("user_typing", typingHandler);
    };
  }, [room, me]);

  const sendMessage = () => {
    if (message.trim()) {
      const messageData = {
        author: me,
        room,
        message,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        id: crypto.randomUUID(),
      };
      socket.emit("send_message", messageData);
      setMessages((prevMessages) => [...prevMessages, messageData]);
      setMessage("");
    }
  };

  useEffect(() => {
    // Auto-scroll to bottom when messages change
    const el = listRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="card max-w-3xl mx-auto h-[80vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Room: {room}</h2>
            <p className="text-xs text-slate-500">Signed in as {me || "Guest"}</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500"></span>
            Live
          </div>
        </div>

        {/* Messages */}
        <div ref={listRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 bg-white/50">
          {messages.length === 0 ? (
            <div className="h-full grid place-items-center text-center text-slate-500">
              <div>
                <div className="text-2xl mb-1">💬</div>
                <p className="text-sm">No messages yet. Start the conversation!</p>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const own = msg.author === me;
              return (
                <div key={msg.id}
                  className={`flex w-full ${own ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] sm:max-w-[70%] rounded-2xl px-4 py-2 shadow-sm border ${
                    own
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-slate-800 border-slate-200"
                  }`}>
                    <div className={`text-[11px] mb-0.5 ${own ? "text-blue-100" : "text-slate-500"}`}>
                      {own ? "You" : msg.author}
                    </div>
                    <div className="whitespace-pre-wrap break-words leading-relaxed">{msg.message}</div>
                    <div className={`mt-1 text-[10px] ${own ? "text-blue-100/80" : "text-slate-400"}`}>
                      {msg.time}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Composer */}
        <div className="px-4 sm:px-5 py-3 border-t border-slate-200 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
          <div className="flex items-center gap-2">
            <input
              className="input"
              type="text"
              placeholder="Type a message and press Enter…"
              value={message}
              onChange={(e) => {
                const val = e.target.value;
                setMessage(val);
                const now = Date.now();
                // Throttle typing emits
                if (now - lastEmitRef.current > 800) {
                  lastEmitRef.current = now;
                  socket.emit("typing", { username: me, room });
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  sendMessage();
                }
              }}
            />
            <button className="btn disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={sendMessage}
              disabled={!message.trim()}
            >
              Send
            </button>
          </div>
          {typingUser && (
            <div className="mt-2 text-xs text-slate-500 flex items-center gap-1">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              {typingUser} is typing…
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatRoom;
