"use client"

import React, { useState, useRef, useEffect } from 'react'
import { SendIcon } from '@/components/Icons'

export default function MessageInput({
  onSendMessage,
  onTyping = null,
  disabled = false,
  placeholder = 'Type a message...'
}) {
  const [text, setText] = useState('')
  const textareaRef = useRef(null)
  const typingTimeoutRef = useRef(null)
  const isTypingRef = useRef(false)

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
      if (isTypingRef.current && onTyping) {
        onTyping(false)
        isTypingRef.current = false
      }
    }
  }, [onTyping])

  const notifyTyping = (active) => {
    if (!onTyping) return
    if (active) {
      if (!isTypingRef.current) {
        isTypingRef.current = true
        onTyping(true)
      }
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
      typingTimeoutRef.current = setTimeout(() => {
        if (isTypingRef.current) {
          isTypingRef.current = false
          onTyping(false)
        }
      }, 2200)
    } else {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
      if (isTypingRef.current) {
        isTypingRef.current = false
        onTyping(false)
      }
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleSubmit = (e) => {
    e?.preventDefault()
    if (!text.trim() || disabled) return
    notifyTyping(false)
    onSendMessage(text.trim())
    setText('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleChange = (e) => {
    const nextVal = e.target.value
    setText(nextVal)
    notifyTyping(Boolean(nextVal.trim()))
    // Auto-expand textarea up to max 120px
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
    }
  }

  return (
    <div className="p-3 sm:p-4 bg-white border-t border-stone-200/80 shrink-0">
      <form onSubmit={handleSubmit} className="flex items-end gap-2 max-w-4xl mx-auto">
        <div className="flex-1 relative bg-stone-50 border border-stone-200/90 rounded-2xl focus-within:border-stone-900 focus-within:bg-white focus-within:ring-2 focus-within:ring-stone-900/10 transition-all">
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={placeholder}
            aria-label={placeholder}
            className="w-full py-2.5 px-3.5 text-xs text-stone-900 bg-transparent resize-none outline-none leading-relaxed max-h-32"
          />
        </div>

        <button
          type="submit"
          disabled={disabled || !text.trim()}
          aria-label="Send message"
          className="p-2.5 rounded-2xl bg-stone-900 hover:bg-black disabled:bg-stone-200 disabled:text-stone-400 text-white transition-all shadow-xs cursor-pointer active:scale-[0.95] disabled:cursor-not-allowed shrink-0 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
          title="Send message (Enter)"
        >
          <SendIcon size={15} />
        </button>
      </form>
    </div>
  )
}
