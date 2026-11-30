"use client"

import React, { useEffect, useRef } from 'react'
import { Avatar } from '@/components/ui/Avatar'
import { MessageIcon } from '@/components/Icons'

export default function MessageList({
  messages = [],
  activeConversation = null,
  currentUserId = null,
  typingUsers = []
}) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typingUsers.length])

  const isGroup = activeConversation?.type === 'group'

  if (messages.length === 0 && typingUsers.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-stone-400">
        <div className="w-10 h-10 rounded-2xl bg-stone-100 flex items-center justify-center text-stone-400 mb-2">
          <MessageIcon size={18} />
        </div>
        <p className="text-xs font-bold text-stone-700">No messages yet</p>
        <p className="text-[11px] text-stone-400 mt-0.5">
          Send the first message to start this {isGroup ? 'group' : 'direct'} conversation.
        </p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 bg-stone-50/30">
      {messages.map((msg, idx) => {
        const isSelf = msg.isSelf || (currentUserId && String(msg.senderId) === String(currentUserId))
        const showDateDivider = idx === 0 || (msg.date && msg.date !== messages[idx - 1]?.date)

        return (
          <React.Fragment key={msg.id || idx}>
            {/* Optional Date Divider */}
            {showDateDivider && msg.date && (
              <div className="flex items-center justify-center my-3">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-400 bg-stone-100/90 px-3 py-0.5 rounded-full border border-stone-200/60">
                  {msg.date}
                </span>
              </div>
            )}

            {/* Message Bubble Container */}
            <div className={`flex items-end gap-2 ${isSelf ? 'justify-end' : 'justify-start'} animate-in fade-in duration-150`}>
              {/* Other User Avatar in Group or DM */}
              {!isSelf && (
                <div className="shrink-0 mb-0.5">
                  <Avatar name={msg.senderName || 'Member'} size="xs" />
                </div>
              )}

              <div className={`max-w-[82%] sm:max-w-[70%] flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}>
                {/* Sender Name in Group Conversations */}
                {!isSelf && isGroup && (
                  <span className="text-[10px] font-bold text-stone-600 mb-1 ml-1">
                    {msg.senderName || 'Member'}
                  </span>
                )}

                {/* Bubble */}
                <div
                  className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed transition-shadow shadow-2xs ${
                    isSelf
                      ? `bg-stone-900 text-white rounded-br-xs ${msg.pending ? 'opacity-75' : ''}`
                      : 'bg-white text-stone-800 border border-stone-200/80 rounded-bl-xs'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.text || msg.content}</p>
                </div>

                {/* Timestamp & Delivery */}
                <span className="text-[9.5px] font-mono mt-0.5 px-1 text-stone-400">
                  {msg.pending ? 'Sending...' : (msg.timestamp || 'Just now')}
                </span>
              </div>
            </div>
          </React.Fragment>
        )
      })}

      {/* Live Typing Indicator Bubble */}
      {typingUsers.length > 0 && (
        <div className="flex items-end gap-2 justify-start animate-in fade-in duration-150">
          <div className="shrink-0 mb-0.5">
            <Avatar name={typingUsers[0]?.userName || 'Member'} size="xs" />
          </div>
          <div className="bg-white border border-stone-200/80 rounded-2xl rounded-bl-xs px-3.5 py-2 shadow-2xs flex items-center gap-2">
            <span className="inline-flex gap-1 items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce [animation-delay:120ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce [animation-delay:240ms]" />
            </span>
            <span className="text-[11px] font-medium text-stone-500">
              {typingUsers.length === 1
                ? `${typingUsers[0].userName} is typing`
                : `${typingUsers.map((t) => t.userName).slice(0, 2).join(', ')} are typing`}
            </span>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  )
}
