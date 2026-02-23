import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/getUser"
import FeedbackClient from "./FeedbackClient"

export default async function FeedbackPage() {
    const user = await getCurrentUser()
    if (!user) {
        redirect("/login")
    }

    return <FeedbackClient email={user.email ?? ""} />
}
