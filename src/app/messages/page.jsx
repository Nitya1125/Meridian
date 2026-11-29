"use client"

import React, { useState, useEffect, useCallback } from 'react'
import Sidebar from '@/components/sidebar'
import ProtectedRoute from '@/components/ProtectedRoute'
import DynamicHeader from '@/components/DynamicHeader'
import WorkspaceSetupPage from '@/components/WorkspaceSetupPage'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useOrg } from '@/context/OrgContext'
import { toast } from 'react-hot-toast'

// Frontend Service Layer
import {
  getOrganizationMembers
} from '@/Service/messageService'
import {
  getConversations,
  createGroup as apiCreateGroup,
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
  const { activeOrg, activeOrgId, orgsLoading } = useOrg() || {}

  // Organization-scoped state
  const [members, setMembers] = useState([])
  const [groups, setGroups] = useState([])
  const [loadingMembers, setLoadingMembers] = useState(false)
  const [loadingGroups, setLoadingGroups] = useState(false)
  const [groupsError, setGroupsError] = useState(null)

  // Active conversation state
  const [activeConversation, setActiveConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [loadingMessages, setLoadingMessages] = useState(false)

  // UI Modals & Drawers
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  // 1. Fetch conversations from API and extract group channels
  const loadConversations = useCallback(async (currentOrgId) => {
    try {
      setLoadingGroups(true)
      setGroupsError(null)

      const res = await getConversations()
      if (res && res.success && Array.isArray(res.data)) {
        // Filter conversations for the active organization if currentOrgId is present
        const orgConversations = currentOrgId
          ? res.data.filter(c => String(c.organization_id) === String(currentOrgId))
          : res.data

        const formattedGroups = orgConversations
          .filter(c => c.type === 'group')
          .map(c => ({
            id: String(c.conversation_id),
            conversationId: c.conversation_id,
            name: c.name || 'Unnamed Group',
            type: 'group',
            organization_id: c.organization_id,
            created_by: c.created_by,
            user_role: c.user_role,
            last_message_id: c.last_message_id,
            last_message_at: c.last_message_at,
            lastTime: c.last_message_at
              ? new Date(c.last_message_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : '',
            lastMsg: c.last_message_id ? 'Latest message' : 'No messages yet',
            unreadCount: 0
          }))

        setGroups(formattedGroups)
        return formattedGroups
      } else {
        setGroups([])
        return []
      }
    } catch (err) {
      console.error('Failed to load conversations:', err)
      setGroups([])
      // Gracefully ignore missing organization error during initial account load
      if (!err.message?.includes('No organization Found')) {
        setGroupsError(err.message || 'Failed to load conversations')
      }
      return []
    } finally {
      setLoadingGroups(false)
    }
  }, [])

  // 2. Fetch organization members & conversations whenever activeOrgId changes
  const fetchOrgData = useCallback(async (orgId) => {
    if (!orgId) {
      setMembers([])
      setGroups([])
      setActiveConversation(null)
      setMessages([])
      return
    }

    try {
      setLoadingMembers(true)
      // Reset active conversation when switching organizations
      setActiveConversation(null)
      setMessages([])

      // Load organization members and conversations in parallel
      await Promise.all([
        (async () => {
          const membersRes = await getOrganizationMembers(orgId)
          if (membersRes && membersRes.success) {
            setMembers(membersRes.members || [])
          } else {
            setMembers([])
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
      // Fetch conversations when component loads even if activeOrgId is resolving
      loadConversations(null)
    }
  }, [activeOrgId, fetchOrgData, loadConversations])

  // Helper to normalize message entity from backend
  const formatMessage = useCallback((m) => {
    if (!m) return null
    const d = m.created_at ? new Date(m.created_at) : new Date()
    const isToday = d.toDateString() === new Date().toDateString()
    const date = isToday ? 'Today' : d.toLocaleDateString([], { month: 'short', day: 'numeric' })
    const timestamp = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const senderId = m.sender_id || m.senderId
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

  // 2. Fetch messages whenever active conversation changes
  const activeConversationId = activeConversation?.conversationId || (activeConversation?.type === 'group' ? activeConversation?.id : null)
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
        // If conversation is not found in database, gracefully show empty conversation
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

  // 3. Handle Send Message
  const handleSendMessage = async (text) => {
    const convId = activeConversation?.conversationId || (activeConversation?.type === 'group' ? activeConversation?.id : null)
    if (!convId || !text?.trim()) {
      if (!convId && activeConversation?.type === 'dm') {
        toast.error('Direct messaging channel has not been created on the backend yet. Please select a group channel.')
      }
      return
    }

    const trimmed = text.trim()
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
      isSelf: true
    }
    setMessages(prev => [...prev, optimisticMsg])

    try {
      const res = await apiSendMessage(convId, trimmed)
      if (res && res.success && res.data) {
        const savedMsg = formatMessage(res.data)
        setMessages(prev => prev.map(m => m.id === tempId ? { ...savedMsg, isSelf: true } : m))
      }
    } catch (err) {
      console.error('Send message failed:', err)
      toast.error(err.message || 'Failed to send message')
      // Roll back optimistic message on failure
      setMessages(prev => prev.filter(m => m.id !== tempId))
    }
  }

  // 4. Handle Create Group
  const handleCreateGroup = async (groupData) => {
    if (!activeOrgId) {
      toast.error('No active organization selected')
      throw new Error('No active organization selected')
    }

    const res = await apiCreateGroup(activeOrgId, groupData.name, groupData.memberIds)
    if (res && res.success) {
      // Refresh conversations list from the API
      const updatedGroups = await loadConversations(activeOrgId)

      // Auto-select the newly created group conversation
      const newConvId = res.data?.conversationId
      if (newConvId) {
        const foundGroup = updatedGroups?.find(g => String(g.id) === String(newConvId))
        setActiveConversation(foundGroup || {
          id: String(newConvId),
          conversationId: newConvId,
          name: groupData.name.trim(),
          type: 'group',
          organization_id: activeOrgId,
          user_role: 'owner',
          memberCount: (groupData.memberIds?.length || 0) + 1,
          lastMsg: 'Group created',
          lastTime: 'Just now',
          unreadCount: 0
        })
        setMessages([])
      }
      return res
    } else {
      throw new Error(res?.message || 'Failed to create group')
    }
  }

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
                  activeConversation={activeConversation}
                  onSelectConversation={setActiveConversation}
                  onCreateGroupClick={() => setIsCreateGroupOpen(true)}
                  loading={loadingMembers || loadingGroups || orgsLoading}
                  groupsError={groupsError}
                  onRetryGroups={() => loadConversations(activeOrgId)}
                  currentUser={{ id: user?.id, fullName, name: fullName, initials }}
                  orgName={activeOrg?.name}
                  isMobileOpen={isMobileSidebarOpen}
                  onCloseMobile={() => setIsMobileSidebarOpen(false)}
                />

                {/* Right Column: Active Conversation Stream or Empty State */}
                <section className="flex-1 flex flex-col min-w-0 bg-white relative">
                  {activeConversation ? (
                    <>
                      <ConversationHeader
                        activeConversation={activeConversation}
                        onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
                      />

                      {loadingMessages ? (
                        <div className="flex-1 flex items-center justify-center p-8 text-xs text-stone-400">
                          Loading conversation...
                        </div>
                      ) : (
                        <MessageList
                          messages={messages}
                          activeConversation={activeConversation}
                          currentUserId={user?.id}
                        />
                      )}

                      <MessageInput
                        onSendMessage={handleSendMessage}
                        placeholder={
                          activeConversation.type === 'group'
                            ? `Message #${activeConversation.name}...`
                            : `Message ${activeConversation.name}...`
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
