const { createServer } = require('http')
const next = require('next')
const { Server } = require('socket.io')
const jwt = require('jsonwebtoken')

const dev = process.env.NODE_ENV !== 'production'
const port = Number(process.env.PORT || 3000)

const app = next({ dev })
const handler = app.getRequestHandler()

function parseCookies(cookieHeader = '') {
  const cookies = {}
  if (!cookieHeader || typeof cookieHeader !== 'string') return cookies
  const pairs = cookieHeader.split(';')
  for (const pair of pairs) {
    const idx = pair.indexOf('=')
    if (idx === -1) continue
    const key = pair.slice(0, idx).trim()
    const val = pair.slice(idx + 1).trim()
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val)
      } catch {
        cookies[key] = val
      }
    }
  }
  return cookies
}

app.prepare().then(() => {
  console.log('Next.js preparation completed')
  const httpServer = createServer(handler)
  console.log('HTTP server created')

  const io = new Server(httpServer, {
    cors: {
      origin: true,
      credentials: true,
    },
    pingInterval: 25000,
    pingTimeout: 20000,
  })

  globalThis.__io = io
  if (!globalThis.__onlineUsers) globalThis.__onlineUsers = new Map()
  if (!globalThis.__convMembers) globalThis.__convMembers = new Map()

  const onlineUsers = globalThis.__onlineUsers
  const convMembers = globalThis.__convMembers

  // Authenticate each Socket.IO connection via JWT httpOnly cookie (or dev demo session)
  io.use((socket, nextMiddleware) => {
    try {
      const cookies = parseCookies(socket.handshake.headers?.cookie || '')
      const token = cookies.token || socket.handshake.auth?.token
      const jwtSecret = process.env.JWT_SECRET

      if (token && jwtSecret) {
        const decoded = jwt.verify(token, jwtSecret)
        if (decoded && decoded.id !== undefined && decoded.id !== null) {
          socket.userId = String(decoded.id)
          socket.userEmail = decoded.email || ''
          socket.isDemo = false
          return nextMiddleware()
        }
      }

      if (dev && socket.handshake.auth?.demoUserId) {
        socket.userId = String(socket.handshake.auth.demoUserId)
        socket.userEmail = 'demo@meridian.io'
        socket.isDemo = true
        return nextMiddleware()
      }

      return nextMiddleware(new Error('Unauthorized socket connection'))
    } catch (err) {
      return nextMiddleware(new Error('Invalid authentication token'))
    }
  })

  console.log('Socket.IO attached successfully')

  io.on('connection', (socket) => {
    const userId = socket.userId
    console.log(`Socket connected: ${socket.id} (user=${userId}${socket.isDemo ? ', demo' : ''})`)

    // Every authenticated socket joins its dedicated user room for instant targeted delivery
    socket.join(`user:${userId}`)

    // Track multi-tab / multi-device presence
    let userSockets = onlineUsers.get(userId)
    const wasOffline = !userSockets || userSockets.size === 0
    if (!userSockets) {
      userSockets = new Set()
      onlineUsers.set(userId, userSockets)
    }
    userSockets.add(socket.id)

    socket.emit('welcome', {
      message: 'Connected to Meridian real-time messaging server',
      userId,
    })

    // Sync initial online user IDs to the connecting client
    socket.emit('presence:online_users', Array.from(onlineUsers.keys()))

    if (wasOffline) {
      socket.broadcast.emit('presence:update', { userId, status: 'online' })
    }

    // Organization room subscription
    socket.on('join_org', (orgId) => {
      if (!orgId) return
      socket.join(`org:${String(orgId)}`)
    })

    socket.on('leave_org', (orgId) => {
      if (!orgId) return
      socket.leave(`org:${String(orgId)}`)
    })

    // Conversation room subscription (scoped to authorized conversation members)
    socket.on('join_conversation', (payload) => {
      const convId = typeof payload === 'object' && payload !== null ? payload.conversationId : payload
      if (!convId) return
      const key = String(convId)
      const allowedMembers = convMembers.get(key)
      if (socket.isDemo || (allowedMembers && allowedMembers.has(userId))) {
        socket.join(`conversation:${key}`)
      }
    })

    socket.on('leave_conversation', (payload) => {
      const convId = typeof payload === 'object' && payload !== null ? payload.conversationId : payload
      if (!convId) return
      socket.leave(`conversation:${String(convId)}`)
    })

    // Scoped typing indicator broadcast to other members of the conversation
    socket.on('typing:start', ({ conversationId, userName } = {}) => {
      if (!conversationId) return
      const key = String(conversationId)
      const allowedMembers = convMembers.get(key)
      if (allowedMembers && allowedMembers.has(userId)) {
        for (const memberId of allowedMembers) {
          if (String(memberId) !== userId) {
            io.to(`user:${memberId}`).emit('typing:start', {
              conversationId: key,
              userId,
              userName: userName || 'Team member',
            })
          }
        }
      } else if (socket.isDemo) {
        socket.broadcast.to(`conversation:${key}`).emit('typing:start', {
          conversationId: key,
          userId,
          userName: userName || 'Team member',
        })
      }
    })

    socket.on('typing:stop', ({ conversationId } = {}) => {
      if (!conversationId) return
      const key = String(conversationId)
      const allowedMembers = convMembers.get(key)
      if (allowedMembers && allowedMembers.has(userId)) {
        for (const memberId of allowedMembers) {
          if (String(memberId) !== userId) {
            io.to(`user:${memberId}`).emit('typing:stop', {
              conversationId: key,
              userId,
            })
          }
        }
      } else if (socket.isDemo) {
        socket.broadcast.to(`conversation:${key}`).emit('typing:stop', {
          conversationId: key,
          userId,
        })
      }
    })

    // Local development demo-mode multi-tab relay (disabled in production)
    if (dev && socket.isDemo) {
      socket.on('demo:message:send', (messagePayload) => {
        if (!messagePayload) return
        socket.broadcast.emit('message:new', messagePayload)
      })

      socket.on('demo:group:create', (groupPayload) => {
        if (!groupPayload) return
        socket.broadcast.emit('conversation:created', groupPayload)
        socket.broadcast.emit('group:created', groupPayload)
      })
    }

    socket.on('disconnect', () => {
      const currentSet = onlineUsers.get(userId)
      if (currentSet) {
        currentSet.delete(socket.id)
        if (currentSet.size === 0) {
          onlineUsers.delete(userId)
          io.emit('presence:update', { userId, status: 'offline' })
        }
      }
    })
  })

  httpServer.listen(port, () => {
    console.log(`Server running on port ${port}`)
  })
})
