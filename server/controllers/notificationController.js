const db = require("../data/db");

// GET Notifications
exports.getNotifications = (req, res) => {
  const { page = 1, limit = 10, type } = req.query;

  let data = [...db.getNotifications()];

  if (type) {
    data = data.filter(n => n.type === type);
  }

  const start = (page - 1) * limit;
  const paginated = data.slice(start, start + Number(limit));

  res.json({ notifications: paginated });
};

// CREATE Notification
exports.createNotification = (req, res) => {
  const { type, message } = req.body;

  const newNotification = {
    id: Date.now().toString(),
    type,
    message,
    isRead: false,
    timestamp: new Date().toISOString()
  };

  const current = db.getNotifications();
  db.setNotifications([newNotification, ...current]);

  res.status(201).json(newNotification);
};

// MARK ONE READ
exports.markAsRead = (req, res) => {
  const { id } = req.params;

  const updated = db.getNotifications().map(n =>
    n.id === id ? { ...n, isRead: true } : n
  );

  db.setNotifications(updated);

  res.json({ message: "Marked as read" });
};

// MARK ALL READ
exports.markAllRead = (req, res) => {
  const updated = db.getNotifications().map(n => ({
    ...n,
    isRead: true
  }));

  db.setNotifications(updated);

  res.json({ message: "All marked as read" });
};