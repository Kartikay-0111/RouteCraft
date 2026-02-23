import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/getUser"
import AIPlannerClient from "./AIPlannerClient"

export default async function AIPlannerPage() {
    const user = await getCurrentUser()
    if (!user) {
        redirect("/login")
    }

    return <AIPlannerClient />
}
