import { sendPosition } from '../socket/gameEvents';

export const sync = (roomId, player) => {
  sendPosition(roomId, player.x, player.y, 0);
};