import { useState, useEffect, useMemo, useCallback } from "react";
import API from "./api";
import "./index.css";

// Priority Logic (same as your code)
const TYPE_WEIGHT = { Placement: 3, Result: 2, Event: 1 };

function computeScore(notif) {
  const w = TYPE_WEIGHT[notif.type] ?? 1;
  const hrs =
    (Date.now() - new Date(notif.timestamp).getTime()) / 3600000;
  return w / (1 + hrs);
}

function getTopN(notifications, n) {
  return [...notifications]
    .map(n => ({ ...n, score: computeScore(n) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}

function App() {
  const [notifications, setNotifications] = useState([]);
  const [readSet, setReadSet] = useState(new Set());
  const [page, setPage] = useState("all");

  const fetchData = async () => {
    const res = await API.get("/notifications");
    setNotifications(res.data.notifications);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const markRead = async (id) => {
    await API.patch(`/notifications/${id}/read`);
    setReadSet(prev => new Set([...prev, id]));
  };

  const markAll = async () => {
    await API.patch(`/notifications/read-all`);
    const ids = notifications.map(n => n.id);
    setReadSet(new Set(ids));
  };

  const topNotifs = useMemo(
    () => getTopN(notifications, 10),
    [notifications]
  );

  return (
    <div className="app-shell">
      <div className="main">
        <h2 style={{ padding: "20px" }}>
          {page === "all" ? "All Notifications" : "Priority Inbox"}
        </h2>

        <button onClick={() => setPage("all")}>All</button>
        <button onClick={() => setPage("priority")}>Priority</button>
        <button onClick={markAll}>Mark All Read</button>

        {(page === "all" ? notifications : topNotifs).map((n) => (
          <div
            key={n.id}
            className={`notif-card ${
              readSet.has(n.id) ? "read" : "unread"
            }`}
          >
            <p>{n.message}</p>
            <small>{n.type}</small>

            {!readSet.has(n.id) && (
              <button onClick={() => markRead(n.id)}>
                Mark Read
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;