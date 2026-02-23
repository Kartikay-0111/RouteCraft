import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/getUser"
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar"

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  return (
    <SidebarProvider>
      <AppSidebar user={user} />

      <SidebarInset>

        <div className="px-6">
          {/* Desktop trigger just outside sidebar edge */}
          <div className="hidden h-14 items-center sticky left-0 top-0 md:flex">
            <SidebarTrigger />
          </div>

          {/* Top bar for mobile */}
          <div className="flex h-14 items-center border-b md:hidden">
            <SidebarTrigger />
          </div>
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
