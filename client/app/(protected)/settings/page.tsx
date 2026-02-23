import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

export default function SettingsPage() {
  return (
    <div className="page-shell page-section space-y-10">
      <header className="space-y-4">
        <p className="eyebrow">Driver Panel</p>
        <h1 className="font-display text-4xl font-black uppercase tracking-tight text-white-smoke md:text-5xl">
          Settings
        </h1>
        <p className="max-w-2xl font-body text-sm text-steel md:text-base">
          Configure your profile, trip defaults, and notification preferences.
        </p>
        <div className="h-0.5 w-16 bg-racing-red" />
      </header>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="border-racing-red/40">
          <CardHeader>
            <CardTitle className="text-white-smoke">Profile Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName" className="font-display text-xs tracking-widest uppercase text-steel">
                Full Name
              </Label>
              <Input id="fullName" defaultValue="Kartikay" className="border-steel/40 bg-carbon text-white-smoke" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="font-display text-xs tracking-widest uppercase text-steel">
                Email
              </Label>
              <Input id="email" type="email" defaultValue="kartikay@example.com" className="border-steel/40 bg-carbon text-white-smoke" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="homeCity" className="font-display text-xs tracking-widest uppercase text-steel">
                Home City
              </Label>
              <Input id="homeCity" defaultValue="Mumbai" className="border-steel/40 bg-carbon text-white-smoke" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-white-smoke">Trip Defaults</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="budget" className="font-display text-xs tracking-widest uppercase text-steel">
                Budget Per Day (INR)
              </Label>
              <Input id="budget" type="number" defaultValue="5000" className="border-steel/40 bg-carbon text-white-smoke" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="travelStyle" className="font-display text-xs tracking-widest uppercase text-steel">
                Preferred Travel Style
              </Label>
              <Input id="travelStyle" defaultValue="Balanced" className="border-steel/40 bg-carbon text-white-smoke" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency" className="font-display text-xs tracking-widest uppercase text-steel">
                Default Currency
              </Label>
              <Input id="currency" defaultValue="INR" className="border-steel/40 bg-carbon text-white-smoke" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-white-smoke">Notifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between border border-steel/20 px-3 py-2">
              <Label htmlFor="tripUpdates" className="font-display text-xs tracking-widest uppercase text-white-smoke">
                Trip Updates
              </Label>
              <input id="tripUpdates" type="checkbox" defaultChecked className="h-4 w-4 accent-racing-red" />
            </div>

            <div className="flex items-center justify-between border border-steel/20 px-3 py-2">
              <Label htmlFor="emailAlerts" className="font-display text-xs tracking-widest uppercase text-white-smoke">
                Email Alerts
              </Label>
              <input id="emailAlerts" type="checkbox" defaultChecked className="h-4 w-4 accent-racing-red" />
            </div>

            <div className="flex items-center justify-between border border-steel/20 px-3 py-2">
              <Label htmlFor="promotionOffers" className="font-display text-xs tracking-widest uppercase text-white-smoke">
                Promotion Offers
              </Label>
              <input id="promotionOffers" type="checkbox" className="h-4 w-4 accent-racing-red" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-white-smoke">Security</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword" className="font-display text-xs tracking-widest uppercase text-steel">
                New Password
              </Label>
              <Input id="newPassword" type="password" placeholder="••••••••" className="border-steel/40 bg-carbon text-white-smoke" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="font-display text-xs tracking-widest uppercase text-steel">
                Confirm Password
              </Label>
              <Input id="confirmPassword" type="password" placeholder="••••••••" className="border-steel/40 bg-carbon text-white-smoke" />
            </div>

            <p className="font-body text-xs uppercase tracking-widest text-steel">
              Last Login: Feb 22, 2026 • Mumbai
            </p>
          </CardContent>
        </Card>
      </section>

      <Separator className="bg-steel/30" />

      <section className="flex flex-wrap items-center gap-3">
        <Button className="rounded-none bg-racing-red px-8 font-display font-bold uppercase tracking-widest text-white-smoke hover:bg-racing-red/90">
          Save Changes
        </Button>
        <Button
          variant="outline"
          className="rounded-none border-steel bg-transparent px-8 font-display font-bold uppercase tracking-widest text-white-smoke hover:border-gold hover:text-gold"
        >
          Reset
        </Button>
      </section>
    </div>
  )
}