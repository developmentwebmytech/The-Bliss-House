"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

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
      router.push("/dashboard/users") // 👈 redirect after success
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
      router.push("/dashboard/users") // 👈 redirect after success
    } else {
      const error = await res.json()
      toast({
        title: "Error",
        description: error.error || "Failed to update password",
        variant: "destructive",
      })
    }
  }

  if (loading) return <p className="p-6 text-center">Loading profile...</p>

  return (
    <div className="max-w-3xl mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8 text-center">User Profile</h1>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid grid-cols-2 w-full mb-6">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <Input
                  placeholder="Name"
                  value={user?.name || ""}
                  onChange={(e) => setUser({ ...user, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email Address</label>
                <Input
                  type="email"
                  placeholder="Email"
                  value={user?.email || ""}
                  onChange={(e) => setUser({ ...user, email: e.target.value })}
                />
              </div>
              <div className="flex justify-end">
                <Button onClick={handleSaveProfile} disabled={savingProfile}
                className="bg-[#4a786f] hover:bg-[#4a786f] text-white">
                  {savingProfile ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">New Password</label>
                <Input
                  type="password"
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={handleChangePassword}
                  disabled={savingPassword}
                  variant="destructive"
                  className="bg-[#4a786f] hover:bg-[#4a786f] text-white"
                >
                  {savingPassword ? "Updating..." : "Update Password"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
