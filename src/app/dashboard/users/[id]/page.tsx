"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"

export default function UserProfilePage() {
  const { id } = useParams()
  const router = useRouter()
  const { toast } = useToast()

  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [password, setPassword] = useState("")

  // ✅ Load user data
  useEffect(() => {
    if (id) {
      fetch(`/api/users/${id}`)
        .then((res) => res.json())
        .then((data) => setUser(data.user))
        .finally(() => setLoading(false))
    }
  }, [id])

  // ✅ Save profile (PUT)
  const handleSaveProfile = async () => {
    setSavingProfile(true)
    const res = await fetch(`/api/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: user.name, email: user.email }),
    })
    setSavingProfile(false)

    if (res.ok) {
      toast({ title: "Profile updated successfully" })
      router.refresh()
    } else {
      const error = await res.json()
      toast({
        title: "Error",
        description: error.error || "Failed to update profile",
        variant: "destructive",
      })
    }
  }

  // ✅ Change password (PATCH)
  const handleChangePassword = async () => {
    if (!password) {
      toast({ title: "Error", description: "Password is required", variant: "destructive" })
      return
    }

    setSavingPassword(true)
    const res = await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    })
    setSavingPassword(false)

    if (res.ok) {
      toast({ title: "Password updated successfully" })
      setPassword("")
    } else {
      const error = await res.json()
      toast({
        title: "Error",
        description: error.error || "Failed to update password",
        variant: "destructive",
      })
    }
  }

  if (loading) return <p>Loading...</p>

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">User Profile</h1>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-4 mt-4">
          <Input
            placeholder="Name"
            value={user?.name || ""}
            onChange={(e) => setUser({ ...user, name: e.target.value })}
          />
          <Input
            placeholder="Email"
            value={user?.email || ""}
            onChange={(e) => setUser({ ...user, email: e.target.value })}
          />
          <Button onClick={handleSaveProfile} disabled={savingProfile}>
            {savingProfile ? "Saving..." : "Save Profile"}
          </Button>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-4 mt-4">
          <Input
            type="password"
            placeholder="New Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button onClick={handleChangePassword} disabled={savingPassword}>
            {savingPassword ? "Updating..." : "Update Password"}
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  )
}
