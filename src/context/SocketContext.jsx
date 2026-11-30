"use client"

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from '@/context/AuthContext'

const SocketContext = createContext(null)

export function SocketProvider({ children }) {
  const { user, isAuthenticated, loading: authLoading, isDemoMode } = useAuth()
  const [socket, setSocket] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const [connectionState, setConnectionState] = useState('disconnected') // 'connected' | 'connecting' | 'disconnected'
  const [onlineUserIds, setOnlineUserIds] = useState(() => new Set())
  const socketRef = useRef(null)

  useEffect(() => {
    if (authLoading) return

    if (!isAuthenticated || !user?.id) {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
      }
      setSocket(null)
      setIsConnected(false)
      setConnectionState('disconnected')
      setOnlineUserIds(new Set())
      return
    }

    setConnectionState('connecting')

    const clientSocket = io({
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      auth: isDemoMode ? { demoUserId: String(user.id) } : undefined,
    })

    socketRef.current = clientSocket
    setSocket(clientSocket)

    const handleConnect = () => {
      setIsConnected(true)
      setConnectionState('connected')
    }

    const handleDisconnect = () => {
      setIsConnected(false)
      setConnectionState('disconnected')
    }

    const handleConnectError = () => {
      setIsConnected(false)
      setConnectionState('disconnected')
    }

    const handleOnlineUsers = (userIds) => {
      if (!Array.isArray(userIds)) return
      setOnlineUserIds(new Set(userIds.map(String)))
    }

    const handlePresenceUpdate = ({ userId: targetId, status } = {}) => {
      if (!targetId) return
      setOnlineUserIds((prev) => {
        const next = new Set(prev)
        if (status === 'online') {
          next.add(String(targetId))
        } else {
          next.delete(String(targetId))
        }
        return next
      })
    }

    clientSocket.on('connect', handleConnect)
    clientSocket.on('disconnect', handleDisconnect)
    clientSocket.on('connect_error', handleConnectError)
    clientSocket.on('presence:online_users', handleOnlineUsers)
    clientSocket.on('presence:update', handlePresenceUpdate)

    return () => {
      clientSocket.off('connect', handleConnect)
      clientSocket.off('disconnect', handleDisconnect)
      clientSocket.off('connect_error', handleConnectError)
      clientSocket.off('presence:online_users', handleOnlineUsers)
      clientSocket.off('presence:update', handlePresenceUpdate)
      clientSocket.disconnect()
      if (socketRef.current === clientSocket) {
        socketRef.current = null
      }
      setSocket(null)
      setIsConnected(false)
      setConnectionState('disconnected')
    }
  }, [authLoading, isAuthenticated, user?.id, isDemoMode])

  const joinConversation = useCallback((conversationId) => {
    if (!conversationId || !socketRef.current?.connected) return
    socketRef.current.emit('join_conversation', { conversationId: String(conversationId) })
  }, [])

  const leaveConversation = useCallback((conversationId) => {
    if (!conversationId || !socketRef.current?.connected) return
    socketRef.current.emit('leave_conversation', { conversationId: String(conversationId) })
  }, [])

  const joinOrg = useCallback((orgId) => {
    if (!orgId || !socketRef.current?.connected) return
    socketRef.current.emit('join_org', String(orgId))
  }, [])

  const emitTypingStart = useCallback((conversationId, userName) => {
    if (!conversationId || !socketRef.current?.connected) return
    socketRef.current.emit('typing:start', {
      conversationId: String(conversationId),
      userName,
    })
  }, [])

  const emitTypingStop = useCallback((conversationId) => {
    if (!conversationId || !socketRef.current?.connected) return
    socketRef.current.emit('typing:stop', {
      conversationId: String(conversationId),
    })
  }, [])

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        connectionState,
        onlineUserIds,
        joinConversation,
        leaveConversation,
        joinOrg,
        emitTypingStart,
        emitTypingStop,
      }}
    >
      {children}
    </SocketContext.Provider>
  )
}

export function useSocket() {
  return useContext(SocketContext)
}
