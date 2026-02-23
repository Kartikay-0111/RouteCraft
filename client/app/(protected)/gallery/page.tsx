import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/getUser"
import GalleryClient from "@/app/(protected)/gallery/GalleryClient"

export default async function GalleryPage() {
    const user = await getCurrentUser()
    if (!user) {
        redirect("/login")
    }

    return <GalleryClient email={user.email ?? ""} />
}
