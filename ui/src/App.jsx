import { useState } from "react";
import ChatRoom from "./components/ChatRoom";

const App = () => {
  const [username, setUserName] = useState("");
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);

  const joinRoom = () => {
    if (username && room) {
      setJoined(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      {!joined ? (
        <div className="max-w-sm mx-auto mt-20 card space-y-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-800">Chit-Chat</h1>
            <p className="text-sm text-slate-500">Join a room to start messaging</p>
          </div>
          <input
            className="input"
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUserName(e.target.value)}
          />
          <input
            className="input"
            type="text"
            placeholder="Room"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
          />
          <button className="btn w-full" onClick={joinRoom}>
            Join Room
          </button>
        </div>
      ) : (
        <ChatRoom username={username} room={room} />
      )}
    </div>
  );
};

export default App;
