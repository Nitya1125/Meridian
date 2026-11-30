/**
 * Shared Socket.IO server bridge for Next.js API Route Handlers.
 *
 * When the application runs through the custom `server.js` entrypoint
 * (`npm run dev` / `node server.js`), `globalThis.__io` holds the live Socket.IO
 * server instance in the same Node.js process as Next.js App Router API routes.
 */

function getGlobalStore() {
  if (!globalThis.__convMembers) {
    globalThis.__convMembers = new Map();
  }
  if (!globalThis.__onlineUsers) {
    globalThis.__onlineUsers = new Map();
  }
  return {
    io: globalThis.__io || null,
    convMembers: globalThis.__convMembers,
    onlineUsers: globalThis.__onlineUsers,
  };
}

/**
 * Returns the live Socket.IO server instance if available.
 */
export function getIO() {
  return getGlobalStore().io;
}

/**
 * Tracks authorized member IDs for a conversation so socket-only events
 * (such as typing indicators and room subscriptions) stay scoped to members.
 */
export function registerConversationMembers(conversationId, memberIds = []) {
  if (!conversationId || !Array.isArray(memberIds)) return;
  const { convMembers } = getGlobalStore();
  const key = String(conversationId);
  const existing = convMembers.get(key) || new Set();
  for (const id of memberIds) {
    if (id !== null && id !== undefined && id !== '') {
      existing.add(String(id));
    }
  }
  convMembers.set(key, existing);
}

/**
 * Emits a named Socket.IO event to every unique user room `user:<id>`.
 */
export function emitToUsers(userIds = [], event, payload) {
  const { io } = getGlobalStore();
  if (!io || !event || !Array.isArray(userIds) || userIds.length === 0) {
    return false;
  }

  const uniqueIds = [...new Set(userIds.filter((id) => id !== null && id !== undefined).map(String))];
  for (const uid of uniqueIds) {
    io.to(`user:${uid}`).emit(event, payload);
  }
  return true;
}

/**
 * Broadcasts a newly persisted message and conversation preview update to all
 * active participants in real time.
 */
export function emitMessageCreated(memberIds = [], messagePayload) {
  if (!messagePayload) return false;
  const convId = messagePayload.conversation_id || messagePayload.conversationId;
  registerConversationMembers(convId, memberIds);

  const sentMsg = emitToUsers(memberIds, 'message:new', messagePayload);
  emitToUsers(memberIds, 'conversation:updated', {
    conversationId: convId,
    conversation_id: convId,
    last_message_id: messagePayload.id,
    last_message_at: messagePayload.created_at || new Date().toISOString(),
    last_message_content: messagePayload.content || messagePayload.text || '',
    sender_id: messagePayload.sender_id || messagePayload.senderId,
    sender_name: messagePayload.sender_name || messagePayload.senderName,
  });

  return sentMsg;
}

/**
 * Broadcasts newly created conversations (groups or direct channels) to every
 * participant so their sidebar updates instantaneously.
 */
export function emitConversationCreated(memberIds = [], conversationPayload) {
  if (!conversationPayload) return false;
  const convId = conversationPayload.conversation_id || conversationPayload.conversationId || conversationPayload.id;
  registerConversationMembers(convId, memberIds);

  const emitted = emitToUsers(memberIds, 'conversation:created', conversationPayload);
  if (conversationPayload.type === 'group') {
    emitToUsers(memberIds, 'group:created', conversationPayload);
  }
  return emitted;
}

/**
 * Returns currently connected online user IDs.
 */
export function getOnlineUserIds() {
  const { onlineUsers } = getGlobalStore();
  return Array.from(onlineUsers.keys());
}
