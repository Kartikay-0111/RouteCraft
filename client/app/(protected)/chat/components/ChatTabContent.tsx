'use client'

import type { FormEvent, RefObject } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Crown, Loader2, Send, Sparkles } from 'lucide-react'

type ChatProfile = {
  full_name?: string | null
} | null | undefined

type ChatMessageLike = {
  id: string
  sender_id: string
  message: string
  created_at: string
  profiles?: ChatProfile
}

type TripMemberLike = {
  user_id: string
  role: string
}

function formatChatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', hour12: true,
  })
}

interface ChatTabContentProps {
  messages: ChatMessageLike[]
  currentUserId: string
  tripMembers: TripMemberLike[]
  profileMap: Record<string, { full_name?: string | null }>
  newMessage: string
  sending: boolean
  chatEndRef: RefObject<HTMLDivElement | null>
  onNewMessageChange: (value: string) => void
  onSendMessage: (event: FormEvent) => Promise<void>
}

export default function ChatTabContent({
  messages,
  currentUserId,
  tripMembers,
  profileMap,
  newMessage,
  sending,
  chatEndRef,
  onNewMessageChange,
  onSendMessage,
}: ChatTabContentProps) {
  return (
    <>
      <ScrollArea className="flex-1 min-h-0 p-4">
        <div className="space-y-3">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Sparkles className="w-8 h-8 text-steel mb-3" />
              <p className="text-sm text-muted-foreground">No messages yet</p>
              <p className="text-xs text-steel mt-1">Start the conversation!</p>
            </div>
          )}

          {messages.map((msg, idx) => {
            const isMe = msg.sender_id === currentUserId
            const profile = msg.profiles || profileMap[msg.sender_id]
            const senderName = profile?.full_name || 'Unknown'
            const prevMsg = messages[idx - 1]
            const showSender = !isMe && prevMsg?.sender_id !== msg.sender_id
            const senderMember = tripMembers.find(member => member.user_id === msg.sender_id)
            const isPlanner = senderMember?.role === 'planner'

            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[85%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
              >
                {showSender && (
                  <div className="flex items-center gap-1.5 mb-1 px-1">
                    <span className="text-[10px] font-display uppercase tracking-wider text-steel-light">
                      {senderName}
                    </span>
                    {isPlanner && <Crown className="w-2.5 h-2.5 text-gold" />}
                  </div>
                )}
                <div className={`px-3 py-2 text-sm relative ${isMe
                  ? 'bg-racing-red text-white'
                  : 'bg-muted border border-border'
                  }`}>
                  {isPlanner && !isMe && (
                    <span className="absolute left-0 top-0 w-0.75 h-full bg-gold" />
                  )}
                  {msg.message}
                </div>
                <span className="text-[9px] text-steel mt-0.5 px-1">
                  {formatChatTime(msg.created_at)}
                </span>
              </div>
            )
          })}
          <div ref={chatEndRef} />
        </div>
      </ScrollArea>

      <form onSubmit={onSendMessage} className="p-3 border-t border-steel/15 bg-carbon flex gap-2">
        <Input
          value={newMessage}
          onChange={e => onNewMessageChange(e.target.value)}
          placeholder="Type a message..."
          className="bg-background border-steel/25 text-sm"
          disabled={sending}
        />
        <Button
          type="submit"
          size="sm"
          disabled={sending || !newMessage.trim()}
          className="bg-racing-red hover:bg-red-dim text-white px-3"
        >
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </Button>
      </form>
    </>
  )
}
