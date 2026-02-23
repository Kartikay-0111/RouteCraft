'use client'

import { useEffect, useState, useRef, useCallback, useTransition } from 'react'
import { supabase } from '@/lib/supabase/client'
import {
  getMyTrips,
  getMyInvites,
  getTripMessages,
  getTripMembers,
  searchUsers,
  inviteMember,
  acceptInvite,
  declineInvite,
  leaveTrip,
  removeMember,
  sendChatMessage,
  type TripSummary,
  type ChatMessage,
  type TripMemberFull,
  type UserSearchResult,
  type PendingInvite,
} from './actions'
import {
  MessageSquare, Users, Send, UserPlus, Search,
  CalendarDays, MapPin, X, Check, Loader2, Crown,
  Mail, UserMinus, LogOut, ChevronRight, Shield,
} from 'lucide-react'

// ─── Helpers ─────────────────────────────────────────────────────────

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', hour12: true,
  })
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    month: 'short', day: 'numeric',
  })
}

function getInitials(name: string | null | undefined, email: string) {
  if (name) return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  return email[0]?.toUpperCase() ?? '?'
}

// ─── Sub-components ──────────────────────────────────────────────────

function Avatar({ name, email, size = 'md' }: { name?: string | null; email: string; size?: 'sm' | 'md' }) {
  const sz = size === 'sm' ? 'w-7 h-7 text-[10px]' : 'w-9 h-9 text-xs'
  return (
    <div className={`${sz} bg-carbon-mid border border-steel/20 flex items-center justify-center font-display font-bold text-steel-light flex-shrink-0`}>
      {getInitials(name, email)}
    </div>
  )
}

// ─── Confirmation Dialog ──────────────────────────────────────────────

function ConfirmDialog({
  title,
  description,
  confirmLabel,
  danger = false,
  onConfirm,
  onCancel,
}: {
  title: string
  description: string
  confirmLabel: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative z-10 w-full max-w-sm bg-carbon-mid border border-steel/20 shadow-2xl">
        <div className={`px-6 py-4 border-b border-steel/15 border-l-4 ${danger ? 'border-l-racing-red' : 'border-l-gold'}`}>
          <h3 className="font-display font-black uppercase tracking-tight text-white-smoke text-lg">
            {title}
          </h3>
        </div>
        <div className="px-6 py-5">
          <p className="text-sm text-steel-light font-body leading-relaxed">{description}</p>
        </div>
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-steel/15">
          <button
            onClick={onCancel}
            className="font-display text-[0.65rem] font-bold tracking-[0.15em] uppercase px-4 py-2 border border-steel/30 text-steel hover:text-white-smoke hover:border-steel/50 transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`font-display text-[0.65rem] font-bold tracking-[0.15em] uppercase px-4 py-2 transition-colors duration-200 ${danger
              ? 'bg-racing-red text-white hover:bg-red-dim'
              : 'bg-gold text-carbon hover:bg-gold-dim'
              }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Invite Modal ─────────────────────────────────────────────────────

function InviteModal({
  tripId,
  currentMembers,
  onClose,
  onInvited,
}: {
  tripId: string
  currentMembers: TripMemberFull[]
  onClose: () => void
  onInvited: (msg: string) => void
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<UserSearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [inviting, setInviting] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const memberIds = new Set(currentMembers.map(m => m.user_id))

  const handleSearch = useCallback(async (q: string) => {
    setQuery(q)
    if (q.trim().length < 2) { setResults([]); return }
    setSearching(true)
    const res = await searchUsers(q)
    setResults(res)
    setSearching(false)
  }, [])

  const handleInvite = async (userId: string) => {
    setInviting(userId)
    setError('')
    startTransition(async () => {
      try {
        await inviteMember(tripId, userId)
        onInvited('Invitation sent!')
        setResults(prev => prev.filter(r => r.id !== userId))
      } catch (e: any) {
        setError(e.message || 'Failed to invite member')
      } finally {
        setInviting(null)
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-md bg-carbon-mid border border-steel/20 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-steel/15 border-l-4 border-l-gold">
          <div>
            <p className="font-display text-[0.6rem] font-semibold tracking-[0.25em] uppercase text-gold flex items-center gap-2">
              <span className="block w-4 h-0.5 bg-gold" />
              Planner Action
            </p>
            <h2 className="font-display font-black uppercase tracking-tight text-white-smoke text-xl mt-0.5">
              Invite Member
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center border border-steel/20 text-steel hover:text-white-smoke hover:border-racing-red transition-colors duration-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="px-6 pt-5 pb-4">
          <label className="font-display text-[0.67rem] font-semibold tracking-[0.2em] uppercase text-steel block mb-2">
            Search by name or email
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-steel pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={e => handleSearch(e.target.value)}
              placeholder="e.g. angell@example.com"
              className="w-full bg-white/[0.03] border border-steel/30 text-white-smoke font-body text-sm pl-10 pr-4 py-3 outline-none placeholder:text-steel/40 focus:border-racing-red focus:shadow-[0_0_0_2px_rgba(225,6,0,0.08)] transition-all duration-200"
            />
            {searching && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-steel animate-spin" />
            )}
          </div>
        </div>

        {/* Results */}
        <div className="px-6 pb-6 space-y-2 max-h-60 overflow-y-auto">
          {error && (
            <div className="px-4 py-2.5 bg-racing-red/10 border border-racing-red/30 text-racing-red font-display text-xs uppercase tracking-wider">
              {error}
            </div>
          )}

          {results.length === 0 && query.trim().length >= 2 && !searching && (
            <p className="text-sm text-steel text-center py-4 font-body">No users found</p>
          )}

          {results.map(user => {
            const alreadyMember = memberIds.has(user.id)
            return (
              <div
                key={user.id}
                className="flex items-center gap-3 px-4 py-3 bg-carbon border border-steel/10 hover:border-steel/25 transition-colors"
              >
                <Avatar name={user.full_name} email={user.email} />
                <div className="flex-1 min-w-0">
                  <p className="font-display text-sm font-bold uppercase tracking-wider text-white-smoke truncate">
                    {user.full_name || 'Unknown'}
                  </p>
                  <p className="text-[0.72rem] text-steel truncate font-body">{user.email}</p>
                </div>
                {alreadyMember ? (
                  <span className="font-display text-[0.6rem] tracking-widest uppercase text-steel border border-steel/30 px-2.5 py-1">
                    Member
                  </span>
                ) : (
                  <button
                    onClick={() => handleInvite(user.id)}
                    disabled={inviting === user.id || isPending}
                    className="font-display text-[0.65rem] font-bold tracking-[0.15em] uppercase px-3 py-1.5 bg-gold text-carbon hover:bg-gold-dim transition-colors duration-200 disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {inviting === user.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Mail className="w-3 h-3" />
                    )}
                    Invite
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ─── Members Sidebar ──────────────────────────────────────────────────

function MembersSidebar({
  members,
  currentUserId,
  isPlanner,
  tripId,
  onMemberRemoved,
}: {
  members: TripMemberFull[]
  currentUserId: string
  isPlanner: boolean
  tripId: string
  onMemberRemoved: (msg: string) => void
}) {
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [confirmRemove, setConfirmRemove] = useState<TripMemberFull | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleRemove = (member: TripMemberFull) => {
    setConfirmRemove(member)
  }

  const confirmRemoveMember = () => {
    if (!confirmRemove) return
    const userId = confirmRemove.user_id
    setRemovingId(userId)
    setConfirmRemove(null)
    startTransition(async () => {
      try {
        await removeMember(tripId, userId)
        onMemberRemoved('Member removed')
      } catch (e: any) {
        onMemberRemoved('Failed to remove: ' + (e.message || 'Unknown error'))
      } finally {
        setRemovingId(null)
      }
    })
  }

  return (
    <div className="w-56 min-w-[224px] flex flex-col border-l border-steel/15 bg-carbon-light">
      {/* Header */}
      <div className="px-4 py-4 border-b border-steel/15">
        <p className="font-display text-[0.6rem] font-semibold tracking-[0.25em] uppercase text-steel flex items-center gap-2">
          <span className="block w-3 h-0.5 bg-racing-red" />
          Members
        </p>
        <p className="font-display text-xs font-bold uppercase tracking-wider text-white-smoke mt-1">
          {members.length} {members.length === 1 ? 'Member' : 'Members'}
        </p>
      </div>

      {/* Member list */}
      <div className="flex-1 overflow-y-auto py-2">
        {members.map(m => {
          const name = m.profiles?.full_name || m.profiles?.email || 'Unknown'
          const email = m.profiles?.email || ''
          const isSelf = m.user_id === currentUserId
          const isMemberPlanner = m.role === 'planner'
          const isRemoving = removingId === m.user_id

          return (
            <div
              key={m.user_id}
              className="flex items-center gap-2.5 px-4 py-2.5 group hover:bg-carbon/50 transition-colors"
            >
              <div className={`w-7 h-7 flex items-center justify-center border font-display text-[10px] font-bold flex-shrink-0 ${isMemberPlanner
                ? 'border-gold/40 bg-gold/10 text-gold'
                : 'border-steel/20 bg-carbon-mid text-steel-light'
                }`}>
                {getInitials(m.profiles?.full_name, email)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display text-[0.68rem] font-bold uppercase tracking-wider text-white-smoke truncate flex items-center gap-1.5">
                  {name}
                  {isSelf && <span className="text-steel text-[0.55rem] normal-case tracking-normal">(you)</span>}
                </p>
                <p className="flex items-center gap-1 text-[0.58rem] text-steel">
                  {isMemberPlanner ? (
                    <><Crown className="w-2.5 h-2.5 text-gold" /> Planner</>
                  ) : (
                    <><Shield className="w-2.5 h-2.5" /> Member</>
                  )}
                </p>
              </div>
              {/* Remove button — planner only, not self, not other planner */}
              {isPlanner && !isSelf && !isMemberPlanner && (
                <button
                  onClick={() => handleRemove(m)}
                  disabled={isRemoving || isPending}
                  title="Remove member"
                  className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center border border-steel/20 text-steel hover:text-racing-red hover:border-racing-red/40 transition-all duration-200 disabled:opacity-30"
                >
                  {isRemoving ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <UserMinus className="w-3 h-3" />
                  )}
                </button>
              )}
            </div>
          )
        })}
      </div>

      {/* Confirm remove dialog */}
      {confirmRemove && (
        <ConfirmDialog
          title="Remove Member"
          description={`Remove ${confirmRemove.profiles?.full_name || confirmRemove.profiles?.email || 'this member'} from the trip? They will no longer have access to the chat.`}
          confirmLabel="Remove"
          danger
          onConfirm={confirmRemoveMember}
          onCancel={() => setConfirmRemove(null)}
        />
      )}
    </div>
  )
}

// ─── Pending Invites Banner ───────────────────────────────────────────

function PendingInvitesBanner({
  invites,
  onAccept,
  onDecline,
}: {
  invites: PendingInvite[]
  onAccept: (tripId: string) => void
  onDecline: (tripId: string) => void
}) {
  const [processingId, setProcessingId] = useState<string | null>(null)

  if (invites.length === 0) return null

  const handleAccept = async (tripId: string) => {
    setProcessingId(tripId)
    try { await onAccept(tripId) } finally { setProcessingId(null) }
  }

  const handleDecline = async (tripId: string) => {
    setProcessingId(tripId)
    try { await onDecline(tripId) } finally { setProcessingId(null) }
  }

  return (
    <div className="border-b border-steel/15">
      <div className="px-5 py-3 border-b border-gold/20 bg-gold/[0.04]">
        <p className="font-display text-[0.6rem] font-semibold tracking-[0.25em] uppercase text-gold flex items-center gap-2">
          <Mail className="w-3 h-3" />
          Pending Invitations
          <span className="ml-auto bg-gold/20 text-gold px-1.5 py-0.5 text-[0.55rem] font-bold">
            {invites.length}
          </span>
        </p>
      </div>
      <div className="max-h-48 overflow-y-auto">
        {invites.map(inv => (
          <div
            key={inv.trip_id}
            className="px-4 py-3 border-b border-steel/8 hover:bg-carbon/40 transition-colors"
          >
            <p className="font-display text-xs font-bold uppercase tracking-wide text-white-smoke mb-1 truncate">
              {inv.trip_title}
            </p>
            <p className="flex items-center gap-1 text-[0.65rem] text-steel mb-2.5">
              <CalendarDays className="w-2.5 h-2.5" />
              {formatDate(inv.trip_start_date)} — {formatDate(inv.trip_end_date)}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleAccept(inv.trip_id)}
                disabled={processingId === inv.trip_id}
                className="flex-1 font-display text-[0.6rem] font-bold tracking-[0.15em] uppercase px-3 py-1.5 bg-emerald-600 text-white hover:bg-emerald-500 transition-colors duration-200 flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {processingId === inv.trip_id ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Check className="w-3 h-3" />
                )}
                Accept
              </button>
              <button
                onClick={() => handleDecline(inv.trip_id)}
                disabled={processingId === inv.trip_id}
                className="flex-1 font-display text-[0.6rem] font-bold tracking-[0.15em] uppercase px-3 py-1.5 border border-steel/30 text-steel hover:text-racing-red hover:border-racing-red/40 transition-colors duration-200 flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <X className="w-3 h-3" />
                Decline
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Chat Panel ───────────────────────────────────────────────────────

function ChatPanel({
  trip,
  currentUserId,
  onLeftTrip,
}: {
  trip: TripSummary
  currentUserId: string
  onLeftTrip: () => void
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [members, setMembers] = useState<TripMemberFull[]>([])
  const [loading, setLoading] = useState(true)
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState('')
  const [showMembers, setShowMembers] = useState(false)
  const [confirmLeave, setConfirmLeave] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  // Build profile map from members for realtime messages
  const profileMap = useRef<Record<string, TripMemberFull['profiles']>>({})

  const scrollToBottom = useCallback(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  // Load messages + members when trip changes
  useEffect(() => {
    setLoading(true)
    setMessages([])
    setMembers([])

    Promise.all([getTripMessages(trip.id), getTripMembers(trip.id)]).then(([msgs, mems]) => {
      setMessages(msgs)
      setMembers(mems)
      // build profile map
      const map: Record<string, TripMemberFull['profiles']> = {}
      mems.forEach(m => { map[m.user_id] = m.profiles })
      profileMap.current = map
      setLoading(false)
    })
  }, [trip.id])

  useEffect(() => { scrollToBottom() }, [messages, scrollToBottom])

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel(`chat-${trip.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'trip_messages',
        filter: `trip_id=eq.${trip.id}`,
      }, (payload) => {
        const msg = payload.new as ChatMessage
        msg.profiles = profileMap.current[msg.sender_id] ?? null
        setMessages(prev => [...prev, msg])
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [trip.id])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || sending) return
    setSending(true)
    try {
      await sendChatMessage(trip.id, newMessage.trim())
      setNewMessage('')
    } catch {
      showToast('Failed to send message')
    } finally {
      setSending(false)
    }
  }

  const showToast = (msg: string) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(''), 3000)
  }

  const handleMemberInvited = (msg: string) => {
    showToast(msg)
    refreshMembers()
  }

  const refreshMembers = () => {
    getTripMembers(trip.id).then(mems => {
      setMembers(mems)
      const map: Record<string, TripMemberFull['profiles']> = {}
      mems.forEach(m => { map[m.user_id] = m.profiles })
      profileMap.current = map
    })
  }

  const handleLeaveTrip = async () => {
    setLeaving(true)
    setConfirmLeave(false)
    try {
      await leaveTrip(trip.id)
      onLeftTrip()
    } catch (e: any) {
      showToast('Failed to leave: ' + (e.message || 'Unknown error'))
    } finally {
      setLeaving(false)
    }
  }

  const handleMemberRemoved = (msg: string) => {
    showToast(msg)
    refreshMembers()
  }

  return (
    <div className="flex h-full">
      {/* Main chat area */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Toast */}
        {toastMsg && (
          <div className="absolute top-4 right-4 z-40 flex items-center gap-2 bg-carbon-mid border border-emerald-500/30 text-emerald-400 px-4 py-2.5 font-display text-xs uppercase tracking-wider shadow-lg">
            <Check className="w-3.5 h-3.5" />
            {toastMsg}
          </div>
        )}

        {/* Header */}
        <div className="flex-shrink-0 px-6 py-4 border-b-2 border-racing-red bg-carbon flex items-center justify-between">
          <div>
            <p className="eyebrow !mb-1">
              {trip.role === 'planner' ? '★ Planner' : 'Member'}
            </p>
            <h2 className="font-display text-xl font-black uppercase tracking-tight text-white-smoke leading-none">
              {trip.title}
            </h2>
            <div className="flex items-center gap-3 mt-1.5">
              <span className="flex items-center gap-1 text-[0.72rem] text-steel">
                <CalendarDays className="w-3 h-3" />
                {formatDate(trip.start_date)} — {formatDate(trip.end_date)}
              </span>
              <span className="flex items-center gap-1 text-[0.72rem] text-steel">
                <Users className="w-3 h-3" />
                {members.length} {members.length === 1 ? 'member' : 'members'}
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            {/* Members toggle */}
            <button
              onClick={() => setShowMembers(prev => !prev)}
              className={`font-display text-[0.65rem] font-bold tracking-[0.15em] uppercase px-3 py-2 border transition-colors duration-200 flex items-center gap-1.5 ${showMembers
                ? 'border-racing-red/40 text-racing-red bg-racing-red/5'
                : 'border-steel/30 text-steel hover:text-white-smoke hover:border-steel/50'
                }`}
            >
              <Users className="w-3.5 h-3.5" />
              {members.length}
            </button>

            {/* Leave trip — members only */}
            {trip.role === 'member' && (
              <button
                onClick={() => setConfirmLeave(true)}
                disabled={leaving}
                className="font-display text-[0.65rem] font-bold tracking-[0.15em] uppercase px-3 py-2 border border-steel/30 text-steel hover:text-racing-red hover:border-racing-red/40 transition-colors duration-200 flex items-center gap-1.5 disabled:opacity-50"
              >
                {leaving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <LogOut className="w-3.5 h-3.5" />
                )}
                Leave
              </button>
            )}

            {/* Invite — planner only */}
            {trip.role === 'planner' && (
              <button
                onClick={() => setInviteOpen(true)}
                className="font-display text-[0.65rem] font-bold tracking-[0.15em] uppercase px-4 py-2 bg-gold text-carbon hover:bg-gold-dim transition-colors duration-200 flex items-center gap-2 group relative overflow-hidden"
              >
                <span className="absolute inset-0 bg-black/10 scale-x-0 origin-left transition-transform duration-350 group-hover:scale-x-100" />
                <UserPlus className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">Invite</span>
              </button>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {loading && (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 text-steel animate-spin" />
            </div>
          )}

          {!loading && messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <MessageSquare className="w-10 h-10 text-steel/30 mb-4" />
              <p className="font-display text-sm font-bold uppercase tracking-widest text-steel">
                No messages yet
              </p>
              <p className="text-xs text-steel-light mt-1 font-body">
                Start the conversation for <span className="text-white-smoke">{trip.title}</span>
              </p>
            </div>
          )}

          {messages.map((msg, idx) => {
            const isMe = msg.sender_id === currentUserId
            const profile = msg.profiles
            const senderName = profile?.full_name || profile?.email || 'Unknown'
            const prevMsg = messages[idx - 1]
            const showSender = !isMe && prevMsg?.sender_id !== msg.sender_id

            const senderMember = members.find(m => m.user_id === msg.sender_id)
            const isPlanner = senderMember?.role === 'planner'

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[78%] ${isMe ? 'ml-auto' : 'mr-auto'}`}
              >
                {showSender && (
                  <div className="flex items-center gap-1.5 mb-1 px-1">
                    <span className="font-display text-[0.6rem] font-semibold uppercase tracking-wider text-steel-light">
                      {senderName}
                    </span>
                    {isPlanner && (
                      <Crown className="w-2.5 h-2.5 text-gold" />
                    )}
                  </div>
                )}
                <div
                  className={`px-4 py-2.5 text-sm font-body leading-relaxed relative ${isMe
                    ? 'bg-racing-red text-white'
                    : 'bg-carbon-mid border border-steel/15 text-white-smoke'
                    }`}
                >
                  {/* Gold accent bar for planner messages */}
                  {isPlanner && !isMe && (
                    <span className="absolute left-0 top-0 w-[3px] h-full bg-gold" />
                  )}
                  {msg.message}
                </div>
                <span className="text-[0.6rem] text-steel mt-0.5 px-1">
                  {formatTime(msg.created_at)}
                </span>
              </div>
            )
          })}
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={handleSend}
          className="flex-shrink-0 flex items-center gap-3 px-5 py-4 border-t border-steel/15 bg-carbon"
        >
          <input
            type="text"
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
            placeholder={`Message ${trip.title}...`}
            disabled={sending}
            className="flex-1 bg-white/[0.03] border border-steel/25 text-white-smoke font-body text-sm px-4 py-3 outline-none placeholder:text-steel/40 focus:border-racing-red focus:shadow-[0_0_0_2px_rgba(225,6,0,0.08)] transition-all duration-200 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={sending || !newMessage.trim()}
            className="w-11 h-11 bg-racing-red hover:bg-red-dim text-white flex items-center justify-center transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          >
            {sending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </form>

        {/* Invite Modal */}
        {inviteOpen && (
          <InviteModal
            tripId={trip.id}
            currentMembers={members}
            onClose={() => setInviteOpen(false)}
            onInvited={(msg) => {
              setInviteOpen(false)
              handleMemberInvited(msg)
            }}
          />
        )}

        {/* Leave confirmation */}
        {confirmLeave && (
          <ConfirmDialog
            title="Leave Trip"
            description={`Are you sure you want to leave "${trip.title}"? You will lose access to this chat and trip details.`}
            confirmLabel="Leave Trip"
            danger
            onConfirm={handleLeaveTrip}
            onCancel={() => setConfirmLeave(false)}
          />
        )}
      </div>

      {/* Members Sidebar */}
      {showMembers && (
        <MembersSidebar
          members={members}
          currentUserId={currentUserId}
          isPlanner={trip.role === 'planner'}
          tripId={trip.id}
          onMemberRemoved={handleMemberRemoved}
        />
      )}
    </div>
  )
}

// ─── Main Chat Page ───────────────────────────────────────────────────

export default function ChatPage() {
  const [trips, setTrips] = useState<TripSummary[]>([])
  const [invites, setInvites] = useState<PendingInvite[]>([])
  const [selectedTrip, setSelectedTrip] = useState<TripSummary | null>(null)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    const [myTrips, myInvites] = await Promise.all([getMyTrips(), getMyInvites()])
    setTrips(myTrips)
    setInvites(myInvites)
    return myTrips
  }, [])

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getUser()
      setCurrentUserId(data.user?.id ?? null)

      const myTrips = await loadData()
      if (myTrips.length > 0) setSelectedTrip(myTrips[0])
      setLoading(false)
    }
    init()
  }, [loadData])

  const handleAcceptInvite = async (tripId: string) => {
    try {
      await acceptInvite(tripId)
      // Refresh data
      const myTrips = await loadData()
      // Select the newly accepted trip
      const accepted = myTrips.find(t => t.id === tripId)
      if (accepted) setSelectedTrip(accepted)
    } catch {
      // silent
    }
  }

  const handleDeclineInvite = async (tripId: string) => {
    try {
      await declineInvite(tripId)
      await loadData()
    } catch {
      // silent
    }
  }

  const handleLeftTrip = async () => {
    const myTrips = await loadData()
    setSelectedTrip(myTrips.length > 0 ? myTrips[0] : null)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-3.5rem)] bg-carbon">
        <Loader2 className="w-8 h-8 text-racing-red animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] bg-carbon overflow-hidden">
      {/* ─── Left Panel — Trip List ─────────────────────────────── */}
      <div className="w-72 min-w-[288px] flex flex-col border-r border-steel/15 bg-carbon-light">
        {/* Panel header */}
        <div className="px-5 py-5 border-b border-steel/15">
          <p className="font-display text-[0.6rem] font-semibold tracking-[0.25em] uppercase text-steel flex items-center gap-2 mb-2">
            <span className="block w-4 h-0.5 bg-racing-red" />
            Group Chats
          </p>
          <h1 className="font-display text-2xl font-black uppercase tracking-tight text-white-smoke">
            My Trips
          </h1>
        </div>

        {/* Pending invites */}
        <PendingInvitesBanner
          invites={invites}
          onAccept={handleAcceptInvite}
          onDecline={handleDeclineInvite}
        />

        {/* Trip list */}
        <div className="flex-1 overflow-y-auto py-2">
          {trips.length === 0 && invites.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-5 text-center">
              <MapPin className="w-8 h-8 text-steel/30 mb-3" />
              <p className="font-display text-xs font-bold uppercase tracking-widest text-steel">
                No trips yet
              </p>
              <p className="text-xs text-steel-light mt-1 font-body">
                Create a trip or ask a planner to invite you.
              </p>
            </div>
          ) : (
            trips.map(trip => {
              const isActive = selectedTrip?.id === trip.id
              return (
                <button
                  key={trip.id}
                  onClick={() => setSelectedTrip(trip)}
                  className={`w-full text-left px-4 py-4 transition-all duration-200 relative group
                    border-b border-steel/10
                    ${isActive
                      ? 'bg-carbon border-l-[3px] border-l-racing-red'
                      : 'hover:bg-carbon/60 border-l-[3px] border-l-transparent hover:border-l-steel/30'
                    }`}
                >
                  {/* Trip role badge */}
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`font-display text-[0.58rem] font-bold tracking-[0.18em] uppercase px-2 py-0.5 ${trip.role === 'planner'
                      ? 'text-gold bg-gold/10 border border-gold/25'
                      : 'text-steel bg-steel/10 border border-steel/20'
                      }`}>
                      {trip.role === 'planner' ? '★ Planner' : 'Member'}
                    </span>
                    <span className={`font-display text-[0.55rem] font-semibold tracking-wider uppercase px-1.5 py-0.5 border ${trip.status === 'planning'
                      ? 'border-gold/20 text-gold/70'
                      : trip.status === 'finalized'
                        ? 'border-emerald-500/30 text-emerald-400/80'
                        : 'border-steel/20 text-steel/60'
                      }`}>
                      {trip.status}
                    </span>
                  </div>

                  <p className={`font-display font-bold uppercase tracking-wide text-sm leading-tight mb-1.5 ${isActive ? 'text-white-smoke' : 'text-white-smoke/80 group-hover:text-white-smoke'}`}>
                    {trip.title}
                  </p>

                  <div className="flex items-center gap-3 text-[0.68rem] text-steel">
                    <span className="flex items-center gap-1">
                      <CalendarDays className="w-2.5 h-2.5" />
                      {formatDate(trip.start_date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-2.5 h-2.5" />
                      {trip.member_count}
                    </span>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* ─── Right Panel — Chat ─────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {selectedTrip && currentUserId ? (
          <ChatPanel
            key={selectedTrip.id}
            trip={selectedTrip}
            currentUserId={currentUserId}
            onLeftTrip={handleLeftTrip}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center px-8">
            <div className="w-16 h-16 border border-steel/15 bg-carbon-mid flex items-center justify-center mb-6">
              <MessageSquare className="w-7 h-7 text-steel/40" />
            </div>
            <p className="font-display text-sm font-bold uppercase tracking-widest text-steel">
              {trips.length === 0 && invites.length > 0
                ? 'Accept an invite to start chatting'
                : 'Select a trip to start chatting'}
            </p>
            <p className="text-sm text-steel-light mt-2 max-w-sm font-body">
              {trips.length === 0 && invites.length > 0
                ? 'You have pending invitations in the left panel. Accept one to open its group chat.'
                : 'Choose a trip from the left panel to open its group chat room.'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}