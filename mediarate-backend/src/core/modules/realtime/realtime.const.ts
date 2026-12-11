// * under /api/v1, so the reverse proxy sends it to the backend like the REST api
export const SOCKET_PATH = '/api/v1/socket.io';

export const ADMINS_ROOM = 'admins';
export const userRoom = (userId: string) => `user:${userId}`;

export const REALTIME_EVENTS = {
  notificationNew: 'notification:new',
  reportsChanged: 'reports:changed',
  appealsChanged: 'appeals:changed',
  accountBanned: 'account:banned',
} as const;
