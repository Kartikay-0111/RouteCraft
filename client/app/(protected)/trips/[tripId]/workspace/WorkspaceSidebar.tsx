'use client'

import type { FormEvent, RefObject } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Check,
  CheckCircle2,
  Crown,
  ListChecks,
  Loader2,
  LogOut,
  MessageSquare,
  Search,
  Shield,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import type { UserSearchResult } from '@/app/(protected)/chat/actions'
import ChatTabContent from '@/app/(protected)/chat/components/ChatTabContent'
import { getInitials, type ActivityProposal, type CurrentUser, type Profile, type TripData, type TripMessage } from '../shared/types'

function getProposalStatusColor(status: string) {
  switch (status) {
    case 'approved': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
    case 'rejected': return 'bg-red-500/10 text-red-400 border-red-500/20'
    default: return 'bg-amber-500/10 text-amber-400 border-amber-500/20'
  }
}

interface WorkspaceSidebarProps {
  role: string
  currentUser: CurrentUser
  tripData: TripData
  messages: TripMessage[]
  proposals: ActivityProposal[]
  profileMap: Record<string, Profile>
  pendingCount: number
  approvedCount: number
  finalizing: boolean
  newMessage: string
  sending: boolean
  onNewMessageChange: (value: string) => void
  onSendMessage: (event: FormEvent) => Promise<void>
  onApprove: (proposalId: string) => Promise<void>
  onReject: (proposalId: string) => Promise<void>
  onFinalizeAll: () => Promise<void>
  inviteOpen: boolean
  setInviteOpen: (value: boolean) => void
  searchQuery: string
  searchResults: UserSearchResult[]
  searching: boolean
  invitingId: string | null
  memberIds: Set<string>
  removingId: string | null
  leaving: boolean
  chatEndRef: RefObject<HTMLDivElement | null>
  onSearch: (query: string) => Promise<void>
  onInvite: (userId: string) => Promise<void>
  onRemoveMember: (userId: string) => Promise<void>
  onRequestLeave: () => void
}

export default function WorkspaceSidebar({
  role,
  currentUser,
  tripData,
  messages,
  proposals,
  profileMap,
  pendingCount,
  approvedCount,
  finalizing,
  newMessage,
  sending,
  onNewMessageChange,
  onSendMessage,
  onApprove,
  onReject,
  onFinalizeAll,
  inviteOpen,
  setInviteOpen,
  searchQuery,
  searchResults,
  searching,
  invitingId,
  memberIds,
  removingId,
  leaving,
  chatEndRef,
  onSearch,
  onInvite,
  onRemoveMember,
  onRequestLeave,
}: WorkspaceSidebarProps) {
  return (
    <div className="h-full w-95 min-w-95 border-l border-steel/15 bg-card flex flex-col overflow-hidden">
      <Tabs defaultValue="chat" className="h-full flex-1 flex flex-col overflow-hidden">
        <TabsList className="grid w-full grid-cols-3 h-12 bg-carbon-light rounded-none border-b border-steel/15 p-0">
          <TabsTrigger
            value="chat"
            className="h-full rounded-none data-[state=active]:bg-card data-[state=active]:border-b-2 data-[state=active]:border-racing-red font-display uppercase tracking-wider text-[10px]"
          >
            <MessageSquare className="w-3.5 h-3.5 mr-1" />
            Chat
          </TabsTrigger>
          <TabsTrigger
            value="queries"
            className="h-full rounded-none data-[state=active]:bg-card data-[state=active]:border-b-2 data-[state=active]:border-racing-red font-display uppercase tracking-wider text-[10px] relative"
          >
            <ListChecks className="w-3.5 h-3.5 mr-1" />
            Queries
            {pendingCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-racing-red text-white text-[9px] flex items-center justify-center font-bold">
                {pendingCount}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger
            value="members"
            className="h-full rounded-none data-[state=active]:bg-card data-[state=active]:border-b-2 data-[state=active]:border-racing-red font-display uppercase tracking-wider text-[10px]"
          >
            <Users className="w-3.5 h-3.5 mr-1" />
            Team
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chat" className="h-full flex-1 flex flex-col m-0 p-0 data-[state=active]:flex overflow-hidden min-h-0">
          <ChatTabContent
            messages={messages}
            currentUserId={currentUser.id}
            tripMembers={tripData.trip_members}
            profileMap={profileMap}
            newMessage={newMessage}
            sending={sending}
            chatEndRef={chatEndRef}
            onNewMessageChange={onNewMessageChange}
            onSendMessage={onSendMessage}
          />
        </TabsContent>

        <TabsContent value="queries" className="h-full flex-1 flex flex-col m-0 p-0 data-[state=active]:flex overflow-hidden min-h-0">
          <ScrollArea className="flex-1 min-h-0 p-4">
            <div className="space-y-3">
              {proposals.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <ListChecks className="w-8 h-8 text-steel mb-3" />
                  <p className="text-sm text-muted-foreground">No queries yet</p>
                  <p className="text-xs text-steel mt-1">
                    {role === 'member'
                      ? 'Hover over itinerary items and click "Query" to raise suggestions'
                      : 'Member queries will appear here'}
                  </p>
                </div>
              )}

              {proposals.map(proposal => {
                const profile = proposal.profiles || profileMap[proposal.proposed_by]
                const payload = proposal.activity_payload

                return (
                  <div
                    key={proposal.id}
                    className="p-3 border border-steel/15 bg-background space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-display uppercase tracking-wider text-steel-light">
                            {profile?.full_name || 'Unknown'}
                          </span>
                          <Badge
                            variant="outline"
                            className={`text-[10px] uppercase font-display tracking-wider border ${getProposalStatusColor(proposal.status)}`}
                          >
                            {proposal.status}
                          </Badge>
                        </div>
                        <p className="text-sm font-medium">
                          {proposal.activity_title || proposal.proposal_type.replace(/_/g, ' ')}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1 bg-carbon/30 p-2 border border-steel/10 italic">
                          &ldquo;{typeof payload === 'string' ? payload : (payload?.userInput || JSON.stringify(payload))}&rdquo;
                        </p>
                      </div>
                    </div>

                    <div className="text-[10px] text-steel">
                      {new Date(proposal.created_at).toLocaleString('en-IN', {
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </div>

                    {role === 'planner' && proposal.status === 'pending' && (
                      <div className="flex items-center gap-2 pt-1 border-t border-steel/15">
                        <Button
                          size="sm"
                          className="flex-1 h-7 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-display uppercase tracking-wider"
                          onClick={() => onApprove(proposal.id)}
                        >
                          <Check className="w-3 h-3 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 h-7 border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs font-display uppercase tracking-wider"
                          onClick={() => onReject(proposal.id)}
                        >
                          <X className="w-3 h-3 mr-1" />
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </ScrollArea>

          {role === 'planner' && approvedCount > 0 && (
            <div className="p-3 border-t border-steel/15 bg-carbon">
              <Button
                onClick={onFinalizeAll}
                disabled={finalizing}
                className="w-full bg-gold hover:bg-gold/80 text-carbon font-display text-xs uppercase tracking-wider h-10"
              >
                {finalizing ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                )}
                Finalize {approvedCount} Approved {approvedCount === 1 ? 'Query' : 'Queries'}
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="members" className="h-full flex-1 flex flex-col m-0 p-0 data-[state=active]:flex overflow-hidden min-h-0">
          {/* Sticky Header */}
          <div className="px-4 py-3 border-b border-steel/15 flex-none">
            <p className="font-display text-[10px] font-semibold tracking-[0.25em] uppercase text-steel flex items-center gap-2">
              <span className="block w-3 h-0.5 bg-racing-red" />
              {tripData.trip_members.length} {tripData.trip_members.length === 1 ? 'Member' : 'Members'}
            </p>
          </div>

          <ScrollArea className="flex-1 min-h-0">
            <div className="py-2">
              {tripData.trip_members.map(member => {
                const name = member.profiles?.full_name || member.profiles?.email || 'Unknown'
                const email = member.profiles?.email || ''
                const isSelf = member.user_id === currentUser.id
                const isMemberPlanner = member.role === 'planner'
                const isRemoving = removingId === member.user_id

                return (
                  <div
                    key={member.user_id}
                    className="flex items-center gap-2.5 px-4 py-2.5 group hover:bg-carbon/50 transition-colors"
                  >
                    <div className={`w-8 h-8 flex items-center justify-center border font-display text-[10px] font-bold shrink-0 ${isMemberPlanner
                      ? 'border-gold/40 bg-gold/10 text-gold'
                      : 'border-steel/20 bg-carbon-mid text-steel-light'
                      }`}>
                      {getInitials(member.profiles?.full_name, email)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-xs font-bold uppercase tracking-wider text-white-smoke truncate flex items-center gap-1.5">
                        {name}
                        {isSelf && <span className="text-steel text-[10px] normal-case tracking-normal">(you)</span>}
                      </p>
                      <p className="flex items-center gap-1 text-[10px] text-steel">
                        {isMemberPlanner ? (
                          <><Crown className="w-2.5 h-2.5 text-gold" /> Planner</>
                        ) : (
                          <><Shield className="w-2.5 h-2.5" /> Member</>
                        )}
                      </p>
                    </div>
                    {role === 'planner' && !isSelf && !isMemberPlanner && (
                      <button
                        onClick={() => onRemoveMember(member.user_id)}
                        disabled={isRemoving}
                        title="Remove member"
                        className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center border border-steel/20 text-steel hover:text-racing-red hover:border-racing-red/40 transition-all disabled:opacity-30"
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
          </ScrollArea>

          {/* Sticky Footer */}
          <div className="flex-none border-t border-steel/15 bg-carbon/50">
            <div className="px-4 py-3 space-y-2">
              {role === 'planner' && (
                <Button
                  onClick={() => setInviteOpen(!inviteOpen)}
                  className="w-full bg-gold hover:bg-gold/80 text-carbon font-display text-xs uppercase tracking-wider h-9"
                >
                  <UserPlus className="w-3.5 h-3.5 mr-1.5" />
                  Invite Member
                </Button>
              )}

              {role === 'member' && (
                <Button
                  onClick={onRequestLeave}
                  disabled={leaving}
                  variant="outline"
                  className="w-full border-steel/30 text-steel hover:text-racing-red hover:border-racing-red/40 font-display text-xs uppercase tracking-wider h-9"
                >
                  {leaving ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <LogOut className="w-3.5 h-3.5 mr-1.5" />}
                  Leave Trip
                </Button>
              )}
            </div>

            {inviteOpen && (
              <div className="px-4 py-3 border-t border-gold/20 bg-gold/5 space-y-3 max-h-64 overflow-hidden flex flex-col">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-steel pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => void onSearch(e.target.value)}
                    placeholder="Search by name or email..."
                    className="w-full bg-carbon border border-steel/30 text-white-smoke font-body text-sm pl-10 pr-4 py-2 outline-none placeholder:text-steel/40 focus:border-gold/50 transition-colors"
                  />
                  {searching && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-steel animate-spin" />}
                </div>

                {searchResults.length === 0 && searchQuery.length >= 2 && !searching && (
                  <p className="text-xs text-steel text-center py-2">No users found</p>
                )}

                {searchResults.length > 0 && (
                  <ScrollArea className="flex-1 max-h-40">
                    <div className="space-y-1 pr-3">
                      {searchResults.map(user => {
                        const alreadyMember = memberIds.has(user.id)
                        return (
                          <div key={user.id} className="flex items-center gap-2 px-3 py-2 bg-carbon/50 border border-steel/10">
                            <div className="w-7 h-7 flex items-center justify-center border border-steel/20 bg-carbon-mid font-display text-[10px] font-bold text-steel-light shrink-0">
                              {getInitials(user.full_name, user.email)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-display text-[10px] font-bold uppercase tracking-wider text-white-smoke truncate">
                                {user.full_name || 'Unknown'}
                              </p>
                              <p className="text-[9px] text-steel truncate">{user.email}</p>
                            </div>
                            {alreadyMember ? (
                              <span className="font-display text-[8px] tracking-wider uppercase text-steel border border-steel/30 px-2 py-0.5">
                                Member
                              </span>
                            ) : (
                              <button
                                onClick={() => onInvite(user.id)}
                                disabled={invitingId === user.id}
                                className="font-display text-[8px] font-bold tracking-wider uppercase px-2 py-1 bg-gold text-carbon hover:bg-gold/80 transition-colors disabled:opacity-50"
                              >
                                {invitingId === user.id ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : 'Invite'}
                              </button>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </ScrollArea>
                )}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
