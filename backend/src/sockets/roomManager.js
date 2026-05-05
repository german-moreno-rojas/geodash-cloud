const rooms = {};

export const createRoom = (roomId, user) => {
  rooms[roomId] = { players: [user] };
};

export const joinRoom = (roomId, user) => {
  if (!rooms[roomId]) return;
  rooms[roomId].players.push(user);
};

export const getRoom = (roomId) => rooms[roomId];