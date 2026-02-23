'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Check, X } from 'lucide-react'
import { supabase } from '@/lib/supabase/client'
import {
  sendMessage,
} from '../action'
import {
  searchUsers,
  inviteMember,
  leaveTrip,
  removeMember,
  type UserSearchResult,
} from '@/app/(protected)/chat/actions'
import WorkspaceMainPanel from './WorkspaceMainPanel'
import WorkspaceSidebar from './WorkspaceSidebar'
import { getProfileMap, type ActivityProposal, type CurrentUser, type TripData, type TripMessage } from '../shared/types'

interface Props {
  initialData: TripData
  currentUser: CurrentUser
  role: string
}

export default function WorkspaceClient({ initialData, currentUser, role }: Props) {
  const [messages, setMessages] = useState<TripMessage[]>(initialData.trip_messages || [])
  const [tripData, setTripData] = useState<TripData>(initialData)
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [toastMsg, setToastMsg] = useState('')
  const [toastType, setToastType] = useState<'success' | 'error'>('success')
  const [proposals, setProposals] = useState<ActivityProposal[]>(initialData.activity_proposals || [])

  const [inviteOpen, setInviteOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<UserSearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [invitingId, setInvitingId] = useState<string | null>(null)
  const [leaving, setLeaving] = useState(false)
  const [removingId, setRemovingId] = useState<string | null>(null)

  const chatEndRef = useRef<HTMLDivElement>(null)

  const profileMap = getProfileMap(tripData.trip_members)

  const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToastMsg(msg)
    setToastType(type)
    setTimeout(() => setToastMsg(''), 3500)
  }, [])

  const scrollToBottom = useCallback(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const fetchProposals = useCallback(async () => {
    const { data, error } = await supabase
      .from('activity_proposals')
      .select('*, profiles:proposed_by(*)')
      .eq('trip_id', initialData.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching proposals:', error)
      return
    }
    setProposals(data as ActivityProposal[])
  }, [initialData.id])

  useEffect(() => {
    fetchProposals()
  }, [fetchProposals])

  useEffect(() => {
    const channel = supabase.channel(`workspace-${initialData.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'trip_messages',
        filter: `trip_id=eq.${initialData.id}`
      }, payload => {
        const newMsg = payload.new as TripMessage
        newMsg.profiles = profileMap[newMsg.sender_id] || {
          id: newMsg.sender_id,
          email: '',
          full_name: 'Unknown'
        }
        setMessages(prev => [...prev, newMsg])
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'activity_proposals',
        filter: `trip_id=eq.${initialData.id}`
      }, () => {
        fetchProposals()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialData.id])

  const handleSendMessage = async (event: FormEvent) => {
    event.preventDefault()
    if (!newMessage.trim() || sending) return

    setSending(true)
    try {
      await sendMessage(initialData.id, newMessage.trim())
      setNewMessage('')
    } catch {
      showToast('Failed to send message', 'error')
    } finally {
      setSending(false)
    }
  }

  const handleSearch = async (query: string) => {
    setSearchQuery(query)
    if (query.trim().length < 2) {
      setSearchResults([])
      return
    }
    setSearching(true)
    const result = await searchUsers(query)
    setSearchResults(result)
    setSearching(false)
  }

  const handleInvite = async (userId: string) => {
    setInvitingId(userId)
    try {
      await inviteMember(initialData.id, userId)
      showToast('Invitation sent!')
      setSearchResults(prev => prev.filter(user => user.id !== userId))
    } catch {
      showToast('Failed to invite', 'error')
    } finally {
      setInvitingId(null)
    }
  }

  const handleLeave = async () => {
    setLeaving(true)
    try {
      await leaveTrip(initialData.id)
      window.location.href = '/trips'
    } catch {
      showToast('Failed to leave trip', 'error')
      setLeaving(false)
    }
  }

  const handleRemoveMember = async (userId: string) => {
    setRemovingId(userId)
    try {
      await removeMember(initialData.id, userId)
      showToast('Member removed')
      setTripData(prev => ({
        ...prev,
        trip_members: prev.trip_members.filter(member => member.user_id !== userId)
      }))
    } catch {
      showToast('Failed to remove member', 'error')
    } finally {
      setRemovingId(null)
    }
  }

  const handleApprove = async (proposalId: string) => {
    try {
      const { error } = await supabase
        .from('activity_proposals')
        .update({ status: 'approved', reviewed_by: currentUser.id, reviewed_at: new Date().toISOString() })
        .eq('id', proposalId)

      if (error) throw error
      showToast('Proposal approved!')
    } catch {
      showToast('Failed to approve', 'error')
    }
  }

  const handleReject = async (proposalId: string) => {
    try {
      const { error } = await supabase
        .from('activity_proposals')
        .update({ status: 'rejected', reviewed_by: currentUser.id, reviewed_at: new Date().toISOString() })
        .eq('id', proposalId)

      if (error) throw error
      showToast('Proposal rejected')
    } catch {
      showToast('Failed to reject', 'error')
    }
  }

  const handleFinalizeAll = async () => {
    // Logic for finalizing would go here
    showToast('Finalizing approved items...')
  }

  const memberIds = new Set(tripData.trip_members.map(member => member.user_id))

  return (
    <div className="flex h-[calc(100vh-3.5rem)] w-full overflow-hidden bg-carbon relative">
      {toastMsg && (
        <div className={`absolute top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-2.5 font-display text-xs uppercase tracking-wider shadow-lg border ${toastType === 'error'
          ? 'bg-racing-red/10 border-racing-red/30 text-racing-red'
          : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
          }`}>
          {toastType === 'error' ? <X className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
          {toastMsg}
        </div>
      )}

      <WorkspaceMainPanel
        initialData={initialData}
      />

      <WorkspaceSidebar
        role={role}
        currentUser={currentUser}
        tripData={tripData}
        messages={messages}
        proposals={proposals}
        profileMap={profileMap}
        pendingCount={proposals.filter(p => p.status === 'pending').length}
        approvedCount={proposals.filter(p => p.status === 'approved').length}
        finalizing={false}
        newMessage={newMessage}
        sending={sending}
        onNewMessageChange={setNewMessage}
        onSendMessage={handleSendMessage}
        onApprove={handleApprove}
        onReject={handleReject}
        onFinalizeAll={handleFinalizeAll}
        inviteOpen={inviteOpen}
        setInviteOpen={setInviteOpen}
        searchQuery={searchQuery}
        searchResults={searchResults}
        searching={searching}
        invitingId={invitingId}
        memberIds={memberIds}
        removingId={removingId}
        leaving={leaving}
        chatEndRef={chatEndRef}
        onSearch={handleSearch}
        onInvite={handleInvite}
        onRemoveMember={handleRemoveMember}
        onRequestLeave={handleLeave}
      />

      {/* {confirmLeave && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setConfirmLeave(false)} />
          <div className="relative z-10 w-full max-w-sm bg-carbon-mid border border-steel/20 shadow-2xl">
            <div className="px-6 py-4 border-b border-steel/15 border-l-4 border-l-racing-red">
              <h3 className="font-display font-black uppercase tracking-tight text-white-smoke text-lg">
                Leave Trip
              </h3>
            </div>
            <div className="px-6 py-5">
              <p className="text-sm text-steel-light leading-relaxed">
                Are you sure you want to leave &quot;{initialData.title}&quot;? You will lose access to this workspace.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-steel/15">
              <button
                onClick={() => setConfirmLeave(false)}
                className="font-display text-[10px] font-bold tracking-[0.15em] uppercase px-4 py-2 border border-steel/30 text-steel hover:text-white-smoke hover:border-steel/50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleLeave}
                className="font-display text-[10px] font-bold tracking-[0.15em] uppercase px-4 py-2 bg-racing-red text-white hover:bg-red-dim transition-colors"
              >
                Leave Trip
              </button>
            </div>
          </div>
        </div>
      )} */}
    </div>
  )
}
