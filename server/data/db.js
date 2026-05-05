let notifications = [];

module.exports = {
  getNotifications: () => notifications,
  setNotifications: (data) => (notifications = data)
};