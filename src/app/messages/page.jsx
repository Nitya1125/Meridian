"use client"

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import Sidebar from '@/components/sidebar'
import ProtectedRoute from '@/components/ProtectedRoute'
import DynamicHeader from '@/components/DynamicHeader'
import WorkspaceSetupPage from '@/components/WorkspaceSetupPage'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useAuth } from '@/context/AuthContext'
import { useOrg } from '@/context/OrgContext'
import { useSocket } from '@/context/SocketContext'
import { toast } from 'react-hot-toast'

// Frontend Service Layer
import {
  getOrganizationMembers
} from '@/Service/messageService'
import {
  getConversations,
  createGroup as apiCreateGroup,
  getOrCreateDirectConversation,
  getMessages,
  sendMessage as apiSendMessage
} from '@/Service/chatService'

// Modular Message Components
import MessagesSidebar from '@/components/messages/MessagesSidebar'
import ConversationHeader from '@/components/messages/ConversationHeader'
import MessageList from '@/components/messages/MessageList'
import MessageInput from '@/components/messages/MessageInput'
import CreateGroupModal from '@/components/messages/CreateGroupModal'
import ConversationEmptyState from '@/components/messages/ConversationEmptyState'

export default function MessagesPage() {
  const { user, fullName, initials } = useCurrentUser()
  const { isDemoMode } = useAuth()
  const { activeOrg, activeOrgId, orgsLoading } = useOrg() || {}
  const {
    socket,
    isConnected,
    onlineUserIds = new Set(),
    joinConversation,
    leaveConversation,
    joinOrg,
    emitTypingStart,
    emitTypingStop,
  } = useSocket() || {}

  // Organization-scoped state
  const [rawMembers, setRawMembers] = useState([])
  const [groups, setGroups] = useState([])
  // Maps keyed by peerUserId -> { conversationId, lastMsg, lastTime, unreadCount }
  const [dmMetaByPeer, setDmMetaByPeer] = useState({})
  const [loadingMembers, setLoadingMembers] = useState(false)
  const [loadingGroups, setLoadingGroups] = useState(false)
  const [groupsError, setGroupsError] = useState(null)

  // Active conversation state
  const [activeConversation, setActiveConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [loadingMessages, setLoadingMessages] = useState(false)

  // Typing state: { [conversationId]: { [userId]: userName } }
  const [typingByConv, setTypingByConv] = useState({})
  const typingTimersRef = useRef({})

  // UI Modals & Drawers
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  const activeConvRef = useRef(activeConversation)
  useEffect(() => {
    activeConvRef.current = activeConversation
  }, [activeConversation])

  const dmMetaRef = useRef(dmMetaByPeer)
  useEffect(() => {
    dmMetaRef.current = dmMetaByPeer
  }, [dmMetaByPeer])

  const formatTimeShort = (isoOrDate) => {
    if (!isoOrDate) return ''
    try {
      return new Date(isoOrDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return ''
    }
  }

  // Helper to normalize group conversation object
  const normalizeGroup = useCallback((c) => {
    const convId = c.conversation_id || c.conversationId || c.id
    return {
      id: String(convId),
      conversationId: convId,
      name: c.name || 'Unnamed Group',
      type: 'group',
      organization_id: c.organization_id,
      created_by: c.created_by,
      user_role: c.user_role,
      memberCount: c.member_count || c.memberCount || c.memberIds?.length || 0,
      memberIds: c.memberIds || [],
      last_message_id: c.last_message_id || null,
      last_message_at: c.last_message_at || null,
      lastTime: formatTimeShort(c.last_message_at),
      lastMsg: c.last_message_content || (c.last_message_id ? 'Latest message' : 'No messages yet'),
      unreadCount: c.unreadCount || 0,
    }
  }, [])

  // 1. Fetch conversations from API and extract group channels + DM mappings
  const loadConversations = useCallback(async (currentOrgId) => {
    try {
      setLoadingGroups(true)
      setGroupsError(null)

      const res = await getConversations()
      if (res && res.success && Array.isArray(res.data)) {
        const orgConversations = currentOrgId
          ? res.data.filter(c => String(c.organization_id) === String(currentOrgId))
          : res.data

        const formattedGroups = orgConversations
          .filter(c => c.type === 'group')
          .map(normalizeGroup)

        setGroups(prev => {
          const unreadMap = new Map(prev.map(g => [String(g.conversationId || g.id), g.unreadCount || 0]))
          return formattedGroups.map(g => ({
            ...g,
            unreadCount: unreadMap.get(String(g.conversationId || g.id)) || g.unreadCount || 0,
          }))
        })

        // Populate DM conversation metadata mapped by peer user ID
        const dmEntries = {}
        for (const c of orgConversations) {
          if (c.type === 'dm' || c.type === 'direct') {
            const peerId = c.peer_user_id || c.created_by
            if (peerId !== undefined && peerId !== null) {
              const peerKey = String(peerId)
              dmEntries[peerKey] = {
                conversationId: c.conversation_id || c.conversationId || c.id,
                lastMsg: c.last_message_content || (c.last_message_id ? 'Latest message' : ''),
                lastTime: formatTimeShort(c.last_message_at),
                unreadCount: dmMetaRef.current[peerKey]?.unreadCount || 0,
              }
            }
          }
        }
        setDmMetaByPeer(prev => ({ ...prev, ...dmEntries }))

        return formattedGroups
      } else {
        setGroups([])
        return []
      }
    } catch (err) {
      console.error('Failed to load conversations:', err)
      setGroups([])
      if (!err.message?.includes('No organization Found')) {
        setGroupsError(err.message || 'Failed to load conversations')
      }
      return []
    } finally {
      setLoadingGroups(false)
    }
  }, [normalizeGroup])

  // 2. Fetch organization members & conversations whenever activeOrgId changes
  const fetchOrgData = useCallback(async (orgId) => {
    if (!orgId) {
      setRawMembers([])
      setGroups([])
      setDmMetaByPeer({})
      setActiveConversation(null)
      setMessages([])
      return
    }

    try {
      setLoadingMembers(true)
      setActiveConversation(null)
      setMessages([])

      await Promise.all([
        (async () => {
          const membersRes = await getOrganizationMembers(orgId)
          if (membersRes && membersRes.success) {
            setRawMembers(membersRes.members || [])
          } else {
            setRawMembers([])
          }
        })(),
        loadConversations(orgId)
      ])
    } catch (err) {
      console.error('Failed to load organization messaging data:', err)
      toast.error('Failed to load organization data')
    } finally {
      setLoadingMembers(false)
    }
  }, [loadConversations])

  useEffect(() => {
    if (activeOrgId) {
      fetchOrgData(activeOrgId)
    } else {
      loadConversations(null)
    }
  }, [activeOrgId, fetchOrgData, loadConversations])

  // Merge live Socket.IO online presence & DM metadata onto organization members
  const members = useMemo(() => {
    return rawMembers.map(m => {
      const mId = String(m.userId || m.id)
      const isSelf = user?.id && String(user.id) === mId
      const isOnline = isDemoMode
        ? (m.status === 'online' || isSelf)
        : (onlineUserIds.has(mId) || (isSelf && isConnected))
      const dmMeta = dmMetaByPeer[mId]

      return {
        ...m,
        status: isOnline ? 'online' : 'offline',
        statusText: isOnline ? 'Online' : 'Offline',
        conversationId: dmMeta?.conversationId || m.conversationId || null,
        lastMsg: dmMeta?.lastMsg || m.lastMsg || '',
        lastTime: dmMeta?.lastTime || m.lastTime || '',
        unreadCount: dmMeta?.unreadCount || 0,
      }
    })
  }, [rawMembers, onlineUserIds, dmMetaByPeer, user?.id, isConnected, isDemoMode])

  // Sync active DM status/conversationId if presence changes while DM is open
  const syncedActiveConversation = useMemo(() => {
    if (!activeConversation) return null
    if (activeConversation.type === 'group') {
      const latestGroup = groups.find(g => String(g.conversationId || g.id) === String(activeConversation.conversationId || activeConversation.id))
      return latestGroup ? { ...activeConversation, ...latestGroup } : activeConversation
    }
    const peerId = String(activeConversation.peer_user_id || activeConversation.userId || activeConversation.id)
    const latestMember = members.find(m => String(m.userId || m.id) === peerId)
    return latestMember
      ? {
          ...activeConversation,
          status: latestMember.status,
          statusText: latestMember.statusText,
          conversationId: activeConversation.conversationId || latestMember.conversationId,
        }
      : activeConversation
  }, [activeConversation, groups, members])

  // Helper to normalize message entity from backend / socket
  const formatMessage = useCallback((m) => {
    if (!m) return null
    const d = m.created_at ? new Date(m.created_at) : new Date()
    const isToday = d.toDateString() === new Date().toDateString()
    const date = isToday ? 'Today' : d.toLocaleDateString([], { month: 'short', day: 'numeric' })
    const timestamp = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const senderId = m.sender_id ?? m.senderId
    const isSelf = user?.id ? String(senderId) === String(user.id) : Boolean(m.isSelf)

    return {
      id: m.id,
      conversationId: m.conversation_id || m.conversationId,
      senderId,
      senderName: m.sender_name || m.senderName || 'Member',
      text: m.content || m.text || '',
      content: m.content || m.text || '',
      created_at: m.created_at,
      timestamp,
      date,
      isSelf
    }
  }, [user?.id])

  // Active conversation ID helper
  const activeConversationId =
    syncedActiveConversation?.conversationId ||
    (syncedActiveConversation?.type === 'group' ? syncedActiveConversation?.id : null)

  // Join organization room over Socket.IO
  useEffect(() => {
    if (!isConnected || !activeOrgId || !joinOrg) return
    joinOrg(activeOrgId)
  }, [isConnected, activeOrgId, joinOrg])

  // Join active conversation room over Socket.IO
  useEffect(() => {
    if (!isConnected || !activeConversationId || !joinConversation) return
    joinConversation(activeConversationId)
    return () => {
      if (leaveConversation) leaveConversation(activeConversationId)
    }
  }, [isConnected, activeConversationId, joinConversation, leaveConversation])

  // ── Real-Time Socket.IO Event Subscriptions ────────────────────────────────
  useEffect(() => {
    if (!socket) return

    const handleIncomingMessage = (rawMsg) => {
      const normalized = formatMessage(rawMsg)
      if (!normalized || !normalized.conversationId) return

      const incomingConvId = String(normalized.conversationId)
      const currentConv = activeConvRef.current
      const currentConvId = currentConv?.conversationId || (currentConv?.type === 'group' ? currentConv?.id : null)
      const isViewingThisConv = Boolean(currentConvId && String(currentConvId) === incomingConvId)

      // 1. Append to active message stream (deduplicated against optimistic/existing IDs)
      if (isViewingThisConv) {
        setMessages(prev => {
          if (prev.some(m => String(m.id) === String(normalized.id))) {
            return prev
          }
          // Replace optimistic pending bubble from same sender with matching content if present
          const pendingIdx = prev.findIndex(
            m => m.pending && m.isSelf && m.content === normalized.content
          )
          if (pendingIdx !== -1) {
            const copy = [...prev]
            copy[pendingIdx] = normalized
            return copy
          }
          return [...prev, normalized]
        })
      }

      // 2. Clear typing state for sender
      if (normalized.senderId) {
        setTypingByConv(prev => {
          const convTyping = prev[incomingConvId]
          if (!convTyping || !convTyping[String(normalized.senderId)]) return prev
          const nextConv = { ...convTyping }
          delete nextConv[String(normalized.senderId)]
          return { ...prev, [incomingConvId]: nextConv }
        })
      }

      // 3. Update sidebar group card preview & unread count
      let matchedGroup = false
      setGroups(prev => {
        const idx = prev.findIndex(g => String(g.conversationId || g.id) === incomingConvId)
        if (idx === -1) return prev
        matchedGroup = true
        const target = prev[idx]
        const updated = {
          ...target,
          lastMsg: normalized.content,
          lastTime: normalized.timestamp,
          last_message_at: normalized.created_at || new Date().toISOString(),
          unreadCount: isViewingThisConv || normalized.isSelf ? 0 : (target.unreadCount || 0) + 1,
        }
        const rest = prev.filter((_, i) => i !== idx)
        return [updated, ...rest]
      })

      // 4. Update DM preview if this message belongs to a DM conversation
      if (!matchedGroup) {
        const peerEntry = Object.entries(dmMetaRef.current).find(
          ([, meta]) => String(meta.conversationId) === incomingConvId
        )
        const senderKey = normalized.senderId ? String(normalized.senderId) : null
        const targetPeerKey = peerEntry?.[0] || (!normalized.isSelf ? senderKey : null)

        if (targetPeerKey) {
          setDmMetaByPeer(prev => ({
            ...prev,
            [targetPeerKey]: {
              ...(prev[targetPeerKey] || {}),
              conversationId: prev[targetPeerKey]?.conversationId || normalized.conversationId,
              lastMsg: normalized.content,
              lastTime: normalized.timestamp,
              unreadCount:
                isViewingThisConv || normalized.isSelf
                  ? 0
                  : ((prev[targetPeerKey]?.unreadCount || 0) + 1),
            }
          }))
        } else if (!normalized.isSelf && activeOrgId) {
          // Unknown conversation (e.g., brand-new DM initiated remotely) -> sync conversation list
          loadConversations(activeOrgId)
        }
      }

      // 5. Non-intrusive toast if message arrives in background conversation from teammate
      if (!isViewingThisConv && !normalized.isSelf) {
        toast(`${normalized.senderName}: ${normalized.content.slice(0, 60)}${normalized.content.length > 60 ? '...' : ''}`, {
          icon: '💬',
          duration: 3000,
        })
      }
    }

    const handleConversationCreated = (convPayload) => {
      if (!convPayload) return
      if (activeOrgId && convPayload.organization_id && String(convPayload.organization_id) !== String(activeOrgId)) {
        return
      }

      if (convPayload.type === 'group') {
        const formatted = normalizeGroup(convPayload)
        let wasInserted = false
        setGroups(prev => {
          const exists = prev.some(g => String(g.conversationId || g.id) === String(formatted.conversationId))
          if (exists) return prev
          wasInserted = true
          return [formatted, ...prev]
        })

        if (wasInserted && user?.id && String(convPayload.created_by) !== String(user.id)) {
          toast.success(`Added to new group #${formatted.name}`)
        }
      } else if (convPayload.type === 'dm' || convPayload.type === 'direct') {
        const isCreator = user?.id && String(convPayload.created_by) === String(user.id)
        const peerId = isCreator ? convPayload.peer_user_id : convPayload.created_by
        if (peerId !== undefined && peerId !== null) {
          const peerKey = String(peerId)
          const convId = convPayload.conversation_id || convPayload.conversationId || convPayload.id
          setDmMetaByPeer(prev => ({
            ...prev,
            [peerKey]: {
              ...(prev[peerKey] || {}),
              conversationId: convId,
            }
          }))

          // If user already clicked this member's DM and is waiting for conversationId, attach it!
          const cur = activeConvRef.current
          if (cur && (cur.type === 'dm' || cur.type === 'direct')) {
            const curPeer = String(cur.peer_user_id || cur.userId || cur.id)
            if (curPeer === peerKey && !cur.conversationId) {
              setActiveConversation(prev => (prev ? { ...prev, conversationId: convId } : prev))
            }
          }
        }
      }
    }

    const handleTypingStart = ({ conversationId, userId: senderId, userName } = {}) => {
      if (!conversationId || !senderId) return
      if (user?.id && String(senderId) === String(user.id)) return
      const convKey = String(conversationId)
      const userKey = String(senderId)

      setTypingByConv(prev => ({
        ...prev,
        [convKey]: {
          ...(prev[convKey] || {}),
          [userKey]: userName || 'Someone',
        }
      }))

      // Auto-clear stale typing indicator after 3.5s
      const timerKey = `${convKey}:${userKey}`
      if (typingTimersRef.current[timerKey]) {
        clearTimeout(typingTimersRef.current[timerKey])
      }
      typingTimersRef.current[timerKey] = setTimeout(() => {
        setTypingByConv(prev => {
          const cur = prev[convKey]
          if (!cur || !cur[userKey]) return prev
          const nextConv = { ...cur }
          delete nextConv[userKey]
          return { ...prev, [convKey]: nextConv }
        })
      }, 3500)
    }

    const handleTypingStop = ({ conversationId, userId: senderId } = {}) => {
      if (!conversationId || !senderId) return
      const convKey = String(conversationId)
      const userKey = String(senderId)
      const timerKey = `${convKey}:${userKey}`
      if (typingTimersRef.current[timerKey]) {
        clearTimeout(typingTimersRef.current[timerKey])
        delete typingTimersRef.current[timerKey]
      }
      setTypingByConv(prev => {
        const cur = prev[convKey]
        if (!cur || !cur[userKey]) return prev
        const nextConv = { ...cur }
        delete nextConv[userKey]
        return { ...prev, [convKey]: nextConv }
      })
    }

    socket.on('message:new', handleIncomingMessage)
    socket.on('conversation:created', handleConversationCreated)
    socket.on('typing:start', handleTypingStart)
    socket.on('typing:stop', handleTypingStop)

    return () => {
      socket.off('message:new', handleIncomingMessage)
      socket.off('conversation:created', handleConversationCreated)
      socket.off('typing:start', handleTypingStart)
      socket.off('typing:stop', handleTypingStop)
    }
  }, [socket, activeOrgId, user?.id, formatMessage, normalizeGroup, loadConversations])

  // Clear typing timers on unmount
  useEffect(() => {
    const timers = typingTimersRef.current
    return () => {
      Object.values(timers).forEach(clearTimeout)
    }
  }, [])

  // 3. Handle conversation selection (both Groups & DMs with backend resolution)
  const handleSelectConversation = useCallback(async (conv) => {
    if (!conv) return

    if (conv.type === 'group') {
      const convKey = String(conv.conversationId || conv.id)
      setGroups(prev => prev.map(g => String(g.conversationId || g.id) === convKey ? { ...g, unreadCount: 0 } : g))
      setActiveConversation(conv)
      return
    }

    // Direct message selected
    const peerId = String(conv.peer_user_id || conv.userId || conv.id)
    setDmMetaByPeer(prev => ({
      ...prev,
      [peerId]: {
        ...(prev[peerId] || {}),
        unreadCount: 0,
      }
    }))

    const knownConvId = conv.conversationId || dmMetaRef.current[peerId]?.conversationId
    if (knownConvId) {
      setActiveConversation({ ...conv, type: 'direct', peer_user_id: peerId, conversationId: knownConvId })
      return
    }

    // Resolve or create DM conversation on backend immediately
    setActiveConversation({ ...conv, type: 'direct', peer_user_id: peerId, conversationId: null })
    if (!activeOrgId) return

    try {
      setLoadingMessages(true)
      const res = await getOrCreateDirectConversation(activeOrgId, conv.userId || peerId)
      if (res?.success && res.data) {
        const resolvedId = res.data.conversationId || res.data.conversation_id
        setDmMetaByPeer(prev => ({
          ...prev,
          [peerId]: {
            ...(prev[peerId] || {}),
            conversationId: resolvedId,
          }
        }))
        setActiveConversation(prev => {
          const curPeer = String(prev?.peer_user_id || prev?.userId || prev?.id || '')
          if (curPeer === peerId) {
            return { ...prev, conversationId: resolvedId }
          }
          return prev
        })
      }
    } catch (err) {
      console.error('Failed to open direct conversation:', err)
      toast.error(err.message || 'Could not start direct conversation')
    } finally {
      setLoadingMessages(false)
    }
  }, [activeOrgId])

  // 4. Fetch messages whenever resolved activeConversationId changes
  useEffect(() => {
    if (!activeConversationId) {
      setMessages([])
      return
    }

    let isMounted = true
    const loadConversationMessages = async () => {
      try {
        setLoadingMessages(true)
        const res = await getMessages(activeConversationId)
        if (isMounted && res && res.success) {
          const rawList = res.data || res.date || []
          setMessages(rawList.map(formatMessage))
        } else if (isMounted) {
          setMessages([])
        }
      } catch (err) {
        if (err.message?.includes('Conversation Not found') || err.message?.includes('not found')) {
          if (isMounted) setMessages([])
        } else {
          console.error('Error loading conversation messages:', err)
          if (isMounted) setMessages([])
        }
      } finally {
        if (isMounted) setLoadingMessages(false)
      }
    }

    loadConversationMessages()
    return () => {
      isMounted = false
    }
  }, [activeConversationId, formatMessage])

  // 5. Handle Send Message (supports Groups & DMs with auto-creation + Socket.IO reconciliation)
  const handleSendMessage = async (text) => {
    const trimmed = text?.trim()
    if (!trimmed || !syncedActiveConversation) return

    let convId = activeConversationId

    // Auto-create DM conversation if not yet resolved
    if (!convId && (syncedActiveConversation.type === 'dm' || syncedActiveConversation.type === 'direct')) {
      const peerId = syncedActiveConversation.peer_user_id || syncedActiveConversation.userId || syncedActiveConversation.id
      try {
        const dmRes = await getOrCreateDirectConversation(activeOrgId, peerId)
        if (dmRes?.success && dmRes.data) {
          convId = dmRes.data.conversationId || dmRes.data.conversation_id
          setDmMetaByPeer(prev => ({
            ...prev,
            [String(peerId)]: { ...(prev[String(peerId)] || {}), conversationId: convId }
          }))
          setActiveConversation(prev => (prev ? { ...prev, conversationId: convId } : prev))
        }
      } catch (err) {
        toast.error(err.message || 'Failed to initiate direct message')
        return
      }
    }

    if (!convId) {
      toast.error('Please select a conversation first')
      return
    }

    const tempId = `temp_${Date.now()}`

    // Optimistic UI update
    const optimisticMsg = {
      id: tempId,
      conversationId: convId,
      senderId: user?.id,
      senderName: fullName || 'You',
      text: trimmed,
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: 'Today',
      isSelf: true,
      pending: true,
    }
    setMessages(prev => [...prev, optimisticMsg])

    try {
      const res = await apiSendMessage(convId, trimmed)
      if (res && res.success && res.data) {
        const savedMsg = { ...formatMessage(res.data), isSelf: true, pending: false }

        // Deduplicate: socket 'message:new' might have arrived first!
        setMessages(prev => {
          const alreadyHasSaved = prev.some(m => String(m.id) === String(savedMsg.id))
          if (alreadyHasSaved) {
            return prev.filter(m => m.id !== tempId)
          }
          return prev.map(m => (m.id === tempId ? savedMsg : m))
        })

        // Update sidebar preview immediately for sender
        if (syncedActiveConversation.type === 'group') {
          setGroups(prev => {
            const idx = prev.findIndex(g => String(g.conversationId || g.id) === String(convId))
            if (idx === -1) return prev
            const updated = {
              ...prev[idx],
              lastMsg: savedMsg.content,
              lastTime: savedMsg.timestamp,
              last_message_at: savedMsg.created_at || new Date().toISOString(),
            }
            return [updated, ...prev.filter((_, i) => i !== idx)]
          })
        } else {
          const peerKey = String(syncedActiveConversation.peer_user_id || syncedActiveConversation.userId || syncedActiveConversation.id)
          setDmMetaByPeer(prev => ({
            ...prev,
            [peerKey]: {
              ...(prev[peerKey] || {}),
              conversationId: convId,
              lastMsg: savedMsg.content,
              lastTime: savedMsg.timestamp,
            }
          }))
        }

        // Relay across browser tabs in Demo Preview mode
        if (isDemoMode && socket?.connected) {
          socket.emit('demo:message:send', res.data)
        }
      }
    } catch (err) {
      console.error('Send message failed:', err)
      toast.error(err.message || 'Failed to send message')
      // Roll back optimistic message on failure
      setMessages(prev => prev.filter(m => m.id !== tempId))
    }
  }

  // 6. Handle Create Group (persists to DB & broadcasts real-time via Socket.IO)
  const handleCreateGroup = async (groupData) => {
    if (!activeOrgId) {
      toast.error('No active organization selected')
      throw new Error('No active organization selected')
    }

    const res = await apiCreateGroup(activeOrgId, groupData.name, groupData.memberIds)
    if (res && res.success) {
      const updatedGroups = await loadConversations(activeOrgId)

      const newConvId = res.data?.conversationId || res.data?.conversation_id
      if (newConvId) {
        const foundGroup = updatedGroups?.find(g => String(g.conversationId || g.id) === String(newConvId))
        const newGroupObj = foundGroup || normalizeGroup({
          conversation_id: newConvId,
          organization_id: activeOrgId,
          type: 'group',
          name: groupData.name.trim(),
          created_by: user?.id,
          user_role: 'owner',
          member_count: (groupData.memberIds?.length || 0) + 1,
        })
        setActiveConversation(newGroupObj)
        setMessages([])
      }

      if (isDemoMode && socket?.connected && res.data) {
        socket.emit('demo:group:create', res.data)
      }
      return res
    } else {
      throw new Error(res?.message || 'Failed to create group')
    }
  }

  // Typing users active in currently viewed conversation
  const activeTypingUsers = useMemo(() => {
    if (!activeConversationId) return []
    const convTyping = typingByConv[String(activeConversationId)]
    if (!convTyping) return []
    return Object.entries(convTyping).map(([userId, userName]) => ({ userId, userName }))
  }, [typingByConv, activeConversationId])

  const handleTyping = useCallback((isTyping) => {
    if (!activeConversationId) return
    if (isTyping) {
      emitTypingStart?.(activeConversationId, fullName || 'Team member')
    } else {
      emitTypingStop?.(activeConversationId)
    }
  }, [activeConversationId, emitTypingStart, emitTypingStop, fullName])

  if (!activeOrg && !orgsLoading) return <WorkspaceSetupPage />

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen w-full bg-[#FAF8F5]">
        {/* Main Application Left Sidebar */}
        <Sidebar />

        {/* Messaging Layout Container */}
        <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-8 overflow-y-auto pt-[calc(4rem+env(safe-area-inset-top))] lg:pt-6 flex flex-col">
          {/* Dynamic Top Header with Active Organization Context */}
          <DynamicHeader
            title="Unified Team Communications"
            onOpenNewTask={() => setIsCreateGroupOpen(true)}
            onOpenSearch={() => {
              const evt = new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true })
              window.dispatchEvent(evt)
            }}
          />

          {/* Main Messaging Interface Panel */}
          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-2xs overflow-hidden flex flex-col md:flex-row h-[calc(100dvh-9rem)] min-h-[24rem] mb-6">
            {!activeOrgId && !orgsLoading ? (
              /* No Organization Selected State */
              <ConversationEmptyState type="no-org" />
            ) : (
              <>
                {/* Left Column: Organization Messaging Sidebar */}
                <MessagesSidebar
                  members={members}
                  groups={groups}
                  activeConversation={syncedActiveConversation}
                  onSelectConversation={handleSelectConversation}
                  onCreateGroupClick={() => setIsCreateGroupOpen(true)}
                  loading={loadingMembers || loadingGroups || orgsLoading}
                  groupsError={groupsError}
                  onRetryGroups={() => loadConversations(activeOrgId)}
                  currentUser={{ id: user?.id, fullName, name: fullName, initials }}
                  orgName={activeOrg?.name}
                  isMobileOpen={isMobileSidebarOpen}
                  onCloseMobile={() => setIsMobileSidebarOpen(false)}
                  isConnected={isConnected}
                />

                {/* Right Column: Active Conversation Stream or Empty State */}
                <section className="flex-1 flex flex-col min-w-0 bg-white relative">
                  {syncedActiveConversation ? (
                    <>
                      <ConversationHeader
                        activeConversation={syncedActiveConversation}
                        onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
                        typingUsers={activeTypingUsers}
                        isConnected={isConnected}
                      />

                      {loadingMessages ? (
                        <div className="flex-1 flex items-center justify-center p-8 text-xs text-stone-400">
                          Loading conversation...
                        </div>
                      ) : (
                        <MessageList
                          messages={messages}
                          activeConversation={syncedActiveConversation}
                          currentUserId={user?.id}
                          typingUsers={activeTypingUsers}
                        />
                      )}

                      <MessageInput
                        onSendMessage={handleSendMessage}
                        onTyping={handleTyping}
                        placeholder={
                          syncedActiveConversation.type === 'group'
                            ? `Message #${syncedActiveConversation.name}...`
                            : `Message ${syncedActiveConversation.name}...`
                        }
                      />
                    </>
                  ) : (
                    <ConversationEmptyState
                      type="select"
                      orgName={activeOrg?.name}
                      onCreateGroup={() => setIsCreateGroupOpen(true)}
                    />
                  )}
                </section>
              </>
            )}
          </div>
        </main>

        {/* Create Group Modal */}
        <CreateGroupModal
          isOpen={isCreateGroupOpen}
          onClose={() => setIsCreateGroupOpen(false)}
          members={members}
          onCreateGroup={handleCreateGroup}
          currentUserId={user?.id}
          orgName={activeOrg?.name}
        />
      </div>
    </ProtectedRoute>
  )
}
