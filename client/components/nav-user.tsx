"use client"

import { useState } from "react"
import {
  BadgeCheck,
  Bell,
  ChevronsUpDown,
  CreditCard,
  LogOut,
  Sparkles,
} from "lucide-react"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export function NavUser({
  user,
  onLogout,
}: {
  user: {
    name: string
    email: string
    avatar: string
  }
  onLogout?: () => void | Promise<void>
}) {
  const { isMobile } = useSidebar()
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
                <Avatar className="h-8 w-8 rounded-none">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="rounded-none">CN</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="truncate text-xs">{user.email}</span>
                </div>
                <ChevronsUpDown className="ml-auto size-4" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            
            {/* 🔴 FIX IS HERE: Added bg-carbon-light, border-steel/30, and z-50 */}
            <DropdownMenuContent
              className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-none bg-carbon-light border border-steel/30 z-50 shadow-xl"
              side={isMobile ? "bottom" : "right"}
              align="end"
              sideOffset={4}
            >
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar className="h-8 w-8 rounded-none">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback className="rounded-none">CN</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{user.name}</span>
                    <span className="truncate text-xs">{user.email}</span>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-steel/30" />
              <DropdownMenuGroup>
                <DropdownMenuItem className="focus:bg-carbon focus:text-white-smoke cursor-pointer">
                  <Sparkles className="mr-2 h-4 w-4" />
                  Upgrade to Pro
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator className="bg-steel/30" />
              <DropdownMenuGroup>
                <DropdownMenuItem className="focus:bg-carbon focus:text-white-smoke cursor-pointer">
                  <BadgeCheck className="mr-2 h-4 w-4" />
                  Account
                </DropdownMenuItem>
                <DropdownMenuItem className="focus:bg-carbon focus:text-white-smoke cursor-pointer">
                  <CreditCard className="mr-2 h-4 w-4" />
                  Billing
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onSelect={() => setShowNotifications(true)}
                  className="focus:bg-carbon focus:text-white-smoke cursor-pointer"
                >
                  <Bell className="mr-2 h-4 w-4" />
                  Notifications
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator className="bg-steel/30" />
              <DropdownMenuItem
                onSelect={() => setShowLogoutConfirm(true)}
                className="text-racing-red focus:text-racing-red focus:bg-racing-red/10 cursor-pointer"
              >
                <LogOut className="mr-2 h-4 w-4 text-racing-red" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>

      {/* ── Logout Confirmation ── */}
      <AlertDialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm}>
        <AlertDialogContent className="rounded-none border-steel/30" style={{ backgroundColor: '#111111' }}>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display font-extrabold uppercase tracking-wide text-white-smoke">
              Log Out
            </AlertDialogTitle>
            <AlertDialogDescription className="text-steel-light text-sm">
              Are you sure you want to log out? You will need to sign in again to access your account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-none font-display font-bold uppercase tracking-widest border-steel/30 text-steel hover:text-white-smoke hover:bg-carbon-light">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => onLogout?.()}
              className="rounded-none font-display font-bold uppercase tracking-widest bg-racing-red text-white-smoke hover:bg-red-dim"
            >
              Log Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── Notifications Modal ── */}
      <Dialog open={showNotifications} onOpenChange={setShowNotifications}>
        <DialogContent className="rounded-none border-steel/30 sm:max-w-md" style={{ backgroundColor: '#111111' }}>
          <DialogHeader>
            <DialogTitle className="font-display font-extrabold uppercase tracking-wide text-white-smoke flex items-center gap-2">
              <Bell className="h-5 w-5 text-racing-red" />
              Notifications
            </DialogTitle>
            <DialogDescription className="text-steel-light text-sm">
              Your latest updates and alerts
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 space-y-3 max-h-[50vh] overflow-y-auto">
            {/* Placeholder empty state */}
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex items-center justify-center w-14 h-14 bg-steel/10 mb-4">
                <Bell className="h-6 w-6 text-steel" />
              </div>
              <p className="font-display text-sm font-bold uppercase tracking-wider text-steel mb-1">
                No notifications yet
              </p>
              <p className="text-steel/60 text-xs max-w-[220px]">
                When you receive trip updates or invites, they&apos;ll appear here.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}