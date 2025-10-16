// "use client"

// import { useState, useEffect } from "react"
// import { Card, CardContent } from "@/components/ui/card"
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
// import { Badge } from "@/components/ui/badge"
// import { Input } from "@/components/ui/input"
// import { Button } from "@/components/ui/button"
// import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
// import { Calendar, Phone, MapPin, UserIcon, Filter, Eye, FileText, Share2, Building2 } from "lucide-react"
// import { useToast } from "@/hooks/use-toast"

// interface Booking {
//   _id: string
//   service: {
//     _id: string
//     name: string
//     category: {
//       name: string
//     }
//   }
//   customerName: string
//   mobileNumber: string
//   city: string
//   address?: string
//   preferredDate?: string
//   preferredTime?: string
//   notes?: string
//   status: "pending" | "confirmed" | "in-progress" | "completed" | "cancelled"
//   createdAt: string
// }

// interface Merchant {
//   _id: string
//   businessName: string
//   businessType: string
//   address: string
//   mode: string
// }

// interface AdminUser {
//   _id: string
//   name: string
//   email: string
//   phone?: string
//   role: "user" | "admin" | "agent" | "merchant"
//   isActive: boolean
//   isApproved: boolean
//   createdBy?: string
//   createdAt: string
//   updatedAt: string
// }

// export default function BookingManagement() {
//   const [bookings, setBookings] = useState<Booking[]>([])
//   const [filteredBookings, setFilteredBookings] = useState<Booking[]>([])
//   const [loading, setLoading] = useState(true)
//   const [statusFilter, setStatusFilter] = useState("all")
//   const [searchTerm, setSearchTerm] = useState("")
//   const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
//   const [isModalOpen, setIsModalOpen] = useState(false)
//   const [merchants, setMerchants] = useState<Merchant[]>([])
//   const [selectedMerchant, setSelectedMerchant] = useState<string>("")
//   const [isSharing, setIsSharing] = useState(false)
//   const { toast } = useToast()

//   const [users, setUsers] = useState<AdminUser[]>([])
//   const [selectedUser, setSelectedUser] = useState<string>("")
//   const [isUserSharing, setIsUserSharing] = useState(false)

//   useEffect(() => {
//     fetchBookings()
//     fetchMerchants()
//     fetchUsers()
//   }, [])

//   useEffect(() => {
//     filterBookings()
//   }, [bookings, statusFilter, searchTerm])

//   const fetchBookings = async () => {
//     try {
//       const response = await fetch("/api/admin/bookings")
//       const data = await response.json()
//       setBookings(data)
//     } catch (error) {
//       console.error("Error fetching bookings:", error)
//     } finally {
//       setLoading(false)
//     }
//   }

//   const fetchMerchants = async () => {
//     try {
//       const response = await fetch("/api/admin/merchants")
//       if (response.ok) {
//         const data = await response.json()
//         if (Array.isArray(data)) {
//           setMerchants(data)
//         } else if (Array.isArray(data.merchants)) {
//           setMerchants(data.merchants)
//         } else if (Array.isArray(data.data)) {
//           setMerchants(data.data)
//         } else {
//           setMerchants([])
//         }
//       }
//     } catch (error) {
//       console.error("Error fetching merchants:", error)
//     }
//   }

//   const fetchUsers = async () => {
//     try {
//       const response = await fetch("/api/admin/bookings/shareuser")
//       if (response.ok) {
//         const data = await response.json()
//         // console.log("Users data:", data)
//         if (Array.isArray(data)) {
//           setUsers(data)
//         } else if (Array.isArray(data.data)) {
//           setUsers(data.data)
//         } else {
//           setUsers([])
//         }
//       }
//     } catch (error) {
//       console.error("Error fetching users:", error)
//     }
//   }

//   const filterBookings = () => {
//     let filtered = bookings

//     if (statusFilter !== "all") {
//       filtered = filtered?.filter((booking) => booking.status === statusFilter)
//     }

//     if (searchTerm) {
//       filtered = filtered.filter(
//         (booking) =>
//           booking.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
//           booking.service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//           booking.mobileNumber.includes(searchTerm),
//       )
//     }

//     setFilteredBookings(filtered)
//   }

//   const updateBookingStatus = async (bookingId: string, newStatus: string) => {
//     try {
//       const response = await fetch(`/api/admin/bookings/${bookingId}`, {
//         method: "PUT",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ status: newStatus }),
//       })

//       if (response.ok) {
//         toast({
//           title: "Status Updated",
//           description: `Booking status has been updated to ${newStatus}.`,
//         })
//         fetchBookings()
//       } else {
//         throw new Error("Failed to update status")
//       }
//     } catch (error) {
//       toast({
//         title: "Error",
//         description: "Failed to update booking status. Please try again.",
//         variant: "destructive",
//       })
//     }
//   }

//   const shareBookingWithMerchant = async () => {
//     if (!selectedBooking || !selectedMerchant) {
//       toast({
//         title: "Error",
//         description: "Please select a merchant to share the booking with.",
//         variant: "destructive",
//       })
//       return
//     }

//     setIsSharing(true)
//     try {
//       const response = await fetch("/api/admin/bookings/share", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           bookingId: selectedBooking._id,
//           merchantId: selectedMerchant,
//           sharedBy: "admin",
//         }),
//       })

//       if (response.ok) {
//         const data = await response.json()
//         // console.log(data)
//         toast({
//           title: "Booking Shared",
//           description: `Booking has been shared with ${data.data.merchant.businessName}.`,
//         })
//         setSelectedMerchant("")
//       } else {
//         throw new Error("Failed to share booking")
//       }
//     } catch (error) {
//       toast({
//         title: "Error",
//         description: "Failed to share booking. Please try again.",
//         variant: "destructive",
//       })
//     } finally {
//       setIsSharing(false)
//     }
//   }

//   const shareBookingWithUser = async () => {
//     if (!selectedBooking || !selectedUser) {
//       toast({
//         title: "Error",
//         description: "Please select a user to share the booking with.",
//         variant: "destructive",
//       })
//       return
//     }

//     setIsUserSharing(true)
//     try {
//       const response = await fetch("/api/admin/bookings/shareuser", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           bookingId: selectedBooking._id, // ✅ booking id
//           userId: selectedUser, // ✅ user id
//           sharedBy: "admin",
//         }),
//       })

//       if (!response.ok) {
//         // ✅ directly throw error here with server message
//         const errorData = await response.json().catch(() => ({}))
//         throw new Error(errorData.message || "Failed to share booking")
//       }

//       const data = await response.json()
//       // console.log("Shared booking response:", data)

//       toast({
//         title: "Booking Shared",
//         description: "Booking has been shared successfully.",
//       })

//       setSelectedUser("") // reset user selection
//     } catch (error: any) {
//       console.error("Error sharing booking:", error)
//       toast({
//         title: "Error",
//         description: error.message || "Failed to share booking with user. Please try again.",
//         variant: "destructive",
//       })
//     } finally {
//       setIsUserSharing(false)
//     }
//   }

//   const shareMerchantWithUser = async () => {
//     if (!selectedMerchant || !selectedUser) {
//       toast({
//         title: "Error",
//         description: "Please select both a user and a merchant.",
//         variant: "destructive",
//       })
//       return
//     }
//     setIsUserSharing(true)
//     try {
//       const res = await fetch("/api/admin/bookings/shareuser", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           userId: selectedUser,
//           merchantId: selectedMerchant,
//           sharedBy: "admin",
//         }),
//       })
//       const data = await res.json().catch(() => ({}))
//       // console.log("Share merchant response:", data)
//       if (!res.ok) throw new Error(data.message || "Failed to share merchant")
//       toast({
//         title: "Merchant Shared",
//         description: "Merchant details have been shared with the user.",
//       })
//       // optional: reset merchant or user selection
//       // setSelectedMerchant("")
//       // setSelectedUser("")
//     } catch (e: any) {
//       toast({
//         title: "Error",
//         description: e.message || "Could not share merchant.",
//         variant: "destructive",
//       })
//     } finally {
//       setIsUserSharing(false)
//     }
//   }

//   const openDetailsModal = (booking: Booking) => {
//     setSelectedBooking(booking)
//     setIsModalOpen(true)
//     setSelectedMerchant("")
//     setSelectedUser("") // clear selectedUser when opening details for consistency
//   }

//   const closeDetailsModal = () => {
//     setSelectedBooking(null)
//     setIsModalOpen(false)
//     setSelectedMerchant("")
//     setSelectedUser("") // clear selectedUser when closing details for consistency
//   }

//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case "pending":
//         return "bg-yellow-100 text-yellow-800"
//       case "confirmed":
//         return "bg-blue-100 text-blue-800"
//       case "in-progress":
//         return "bg-purple-100 text-purple-800"
//       case "completed":
//         return "bg-green-100 text-green-800"
//       case "cancelled":
//         return "bg-red-100 text-red-800"
//       default:
//         return "bg-gray-100 text-gray-800"
//     }
//   }

//   return (
//     <div className="space-y-6">
//       <div className="flex justify-between items-center">
//         <div>
//           <h2 className="text-2xl font-bold">Bookings</h2>
//           <p className="text-gray-600">Manage customer bookings and requests</p>
//         </div>
//         <div className="flex gap-4 items-center">
//           <div className="flex items-center gap-2">
//             <Filter className="w-4 h-4" />
//             <Select value={statusFilter} onValueChange={setStatusFilter}>
//               <SelectTrigger className="w-40">
//                 <SelectValue placeholder="Filter by status" />
//               </SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="all">All Status</SelectItem>
//                 <SelectItem value="pending">Pending</SelectItem>
//                 <SelectItem value="confirmed">Confirmed</SelectItem>
//                 <SelectItem value="in-progress">In Progress</SelectItem>
//                 <SelectItem value="completed">Completed</SelectItem>
//                 <SelectItem value="cancelled">Cancelled</SelectItem>
//               </SelectContent>
//             </Select>
//           </div>
//           <Input
//             placeholder="Search by customer name, service, or phone..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="max-w-sm"
//           />
//         </div>
//       </div>

//       <Card>
//         <CardContent className="p-0">
//           {loading ? (
//             <div>Loading bookings...</div>
//           ) : (
//             <Table>
//               <TableHeader>
//                 <TableRow>
//                   <TableHead>Customer</TableHead>
//                   <TableHead>Service</TableHead>
//                   <TableHead>Contact</TableHead>
//                   <TableHead>Location</TableHead>
//                   <TableHead>Date & Time</TableHead>
//                   <TableHead>Status</TableHead>
//                   <TableHead>Actions</TableHead>
//                 </TableRow>
//               </TableHeader>
//               <TableBody>
//                 {Array.isArray(filteredBookings) &&
//                   filteredBookings?.map((booking) => (
//                     <TableRow key={booking._id}>
//                       <TableCell>
//                         <div className="flex items-center gap-2">
//                           <UserIcon className="w-4 h-4 text-gray-400" />
//                           <div>
//                             <div className="font-medium">{booking.customerName}</div>
//                             <div className="text-sm text-gray-500">
//                               {new Date(booking.createdAt).toLocaleDateString()}
//                             </div>
//                           </div>
//                         </div>
//                       </TableCell>
//                       <TableCell>
//                         <div>
//                           <div className="font-medium">{booking.service?.name}</div>
//                           <div className="text-sm text-gray-500">{booking.service?.category?.name}</div>
//                         </div>
//                       </TableCell>
//                       <TableCell>
//                         <div className="flex items-center gap-2">
//                           <Phone className="w-4 h-4 text-gray-400" />
//                           <span>{booking?.mobileNumber}</span>
//                         </div>
//                       </TableCell>
//                       <TableCell>
//                         <div className="flex items-center gap-2">
//                           <MapPin className="w-4 h-4 text-gray-400" />
//                           <div>
//                             <div>{booking?.city}</div>
//                             {booking?.address && (
//                               <div className="text-sm text-gray-500 max-w-32 truncate">{booking?.address}</div>
//                             )}
//                           </div>
//                         </div>
//                       </TableCell>
//                       <TableCell>
//                         <div className="flex items-center gap-2">
//                           <Calendar className="w-4 h-4 text-gray-400" />
//                           <div>
//                             {booking?.preferredDate && (
//                               <div>{new Date(booking?.preferredDate).toLocaleDateString()}</div>
//                             )}
//                             {booking?.preferredTime && (
//                               <div className="text-sm text-gray-500">{booking?.preferredTime}</div>
//                             )}
//                           </div>
//                         </div>
//                       </TableCell>
//                       <TableCell>
//                         <Badge className={getStatusColor(booking?.status)}>
//                           {booking.status.charAt(0).toUpperCase() + booking?.status?.slice(1)}
//                         </Badge>
//                       </TableCell>
//                       <TableCell>
//                         <div className="flex items-center gap-2">
//                           <Button
//                             variant="outline"
//                             size="sm"
//                             onClick={() => openDetailsModal(booking)}
//                             className="h-8 w-8 p-0"
//                           >
//                             <Eye className="w-4 h-4" />
//                           </Button>
//                           <Select
//                             value={booking?.status}
//                             onValueChange={(value) => updateBookingStatus(booking._id, value)}
//                           >
//                             <SelectTrigger className="w-32">
//                               <SelectValue />
//                             </SelectTrigger>
//                             <SelectContent>
//                               <SelectItem value="pending">Pending</SelectItem>
//                               <SelectItem value="confirmed">Confirmed</SelectItem>
//                               <SelectItem value="in-progress">In Progress</SelectItem>
//                               <SelectItem value="completed">Completed</SelectItem>
//                               <SelectItem value="cancelled">Cancelled</SelectItem>
//                             </SelectContent>
//                           </Select>
//                         </div>
//                       </TableCell>
//                     </TableRow>
//                   ))}
//               </TableBody>
//             </Table>
//           )}
//         </CardContent>
//       </Card>

//       <Dialog
//         open={isModalOpen}
//         onOpenChange={(open) => {
//           if (!open) {
//             closeDetailsModal()
//           } else {
//             setIsModalOpen(true)
//           }
//         }}
//       >
//         <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
//           <DialogHeader>
//             <DialogTitle className="flex items-center gap-2">
//               <Eye className="w-5 h-5" />
//               Booking Details
//             </DialogTitle>
//           </DialogHeader>

//           {selectedBooking && (
//             <div className="space-y-6">
//               {/* Customer Information */}
//               <div className="space-y-3">
//                 <h3 className="text-lg font-semibold flex items-center gap-2">
//                   <UserIcon className="w-5 h-5" />
//                   Customer Information
//                 </h3>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
//                   <div>
//                     <label className="text-sm font-medium text-gray-600">Name</label>
//                     <p className="text-sm">{selectedBooking.customerName}</p>
//                   </div>
//                   <div>
//                     <label className="text-sm font-medium text-gray-600">Mobile Number</label>
//                     <p className="text-sm">{selectedBooking.mobileNumber}</p>
//                   </div>
//                   <div>
//                     <label className="text-sm font-medium text-gray-600">City</label>
//                     <p className="text-sm">{selectedBooking.city}</p>
//                   </div>
//                   {selectedBooking.address && (
//                     <div className="md:col-span-2">
//                       <label className="text-sm font-medium text-gray-600">Address</label>
//                       <p className="text-sm">{selectedBooking.address}</p>
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* Service Information */}
//               <div className="space-y-3">
//                 <h3 className="text-lg font-semibold">Service Information</h3>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
//                   <div>
//                     <label className="text-sm font-medium text-gray-600">Service Name</label>
//                     <p className="text-sm">{selectedBooking.service?.name}</p>
//                   </div>
//                   <div>
//                     <label className="text-sm font-medium text-gray-600">Category</label>
//                     <p className="text-sm">{selectedBooking.service?.category?.name}</p>
//                   </div>
//                 </div>
//               </div>

//               {/* Booking Details */}
//               <div className="space-y-3">
//                 <h3 className="text-lg font-semibold flex items-center gap-2">
//                   <Calendar className="w-5 h-5" />
//                   Booking Details
//                 </h3>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
//                   {selectedBooking.preferredDate && (
//                     <div>
//                       <label className="text-sm font-medium text-gray-600">Preferred Date</label>
//                       <p className="text-sm">{new Date(selectedBooking.preferredDate).toLocaleDateString()}</p>
//                     </div>
//                   )}
//                   {selectedBooking.preferredTime && (
//                     <div>
//                       <label className="text-sm font-medium text-gray-600">Preferred Time</label>
//                       <p className="text-sm">{selectedBooking.preferredTime}</p>
//                     </div>
//                   )}
//                   <div>
//                     <label className="text-sm font-medium text-gray-600">Status</label>
//                     <div className="mt-1">
//                       <Badge className={getStatusColor(selectedBooking.status)}>
//                         {selectedBooking.status.charAt(0).toUpperCase() + selectedBooking.status.slice(1)}
//                       </Badge>
//                     </div>
//                   </div>
//                   <div>
//                     <label className="text-sm font-medium text-gray-600">Created At</label>
//                     <p className="text-sm">{new Date(selectedBooking.createdAt).toLocaleString()}</p>
//                   </div>
//                 </div>
//               </div>

//               {/* Notes */}
//               {selectedBooking.notes && (
//                 <div className="space-y-3">
//                   <h3 className="text-lg font-semibold flex items-center gap-2">
//                     <FileText className="w-5 h-5" />
//                     Notes
//                   </h3>
//                   <div className="p-4 bg-gray-50 rounded-lg">
//                     <p className="text-sm whitespace-pre-wrap">{selectedBooking.notes}</p>
//                   </div>
//                 </div>
//               )}

//               {/* Booking ID */}
//               <div className="space-y-3">
//                 <h3 className="text-lg font-semibold">System Information</h3>
//                 <div className="p-4 bg-gray-50 rounded-lg">
//                   <div>
//                     <label className="text-sm font-medium text-gray-600">Booking ID</label>
//                     <p className="text-sm font-mono">{selectedBooking._id}</p>
//                   </div>
//                 </div>
//               </div>

//               {/* Share With Merchants */}
//               <div className="space-y-3">
//                 <h3 className="text-lg font-semibold flex items-center gap-2">
//                   <Building2 className="w-5 h-5" />
//                   Share with Merchant
//                 </h3>
//                 <div className="p-4 bg-gray-50 rounded-lg space-y-4">
//                   <div>
//                     <label className="text-sm font-medium text-gray-600 mb-2 block">Select Merchant</label>
//                     <Select value={selectedMerchant} onValueChange={setSelectedMerchant}>
//                       <SelectTrigger className="w-full">
//                         <SelectValue placeholder="Choose a merchant to share this booking with..." />
//                       </SelectTrigger>
//                       <SelectContent>
//                         {Array.isArray(merchants) &&
//                           merchants.map((merchant) => (
//                             <SelectItem key={merchant?._id} value={merchant?._id}>
//                               <div className="flex flex-col">
//                                 <span className="font-medium">{merchant?.businessName}</span>
//                                 <span className="text-xs text-gray-500">
//                                   {merchant?.businessType} • {merchant?.mode}
//                                 </span>
//                               </div>
//                             </SelectItem>
//                           ))}
//                       </SelectContent>
//                     </Select>
//                   </div>
//                   <Button
//                     onClick={shareBookingWithMerchant}
//                     disabled={!selectedMerchant || isSharing}
//                     className="w-full"
//                   >
//                     <Share2 className="w-4 h-4 mr-2" />
//                     {isSharing ? "Sharing..." : "Share Booking"}
//                   </Button>
//                 </div>
//               </div>

//               {/* Share Merchant Details with User */}
//               <div className="space-y-3">
//                 <h3 className="text-lg font-semibold flex items-center gap-2">
//                   <Building2 className="w-5 h-5" />
//                   Share Merchant Details with User
//                 </h3>
//                 <div className="p-4 bg-gray-50 rounded-lg space-y-4">
//                   <div>
//                     <label className="text-sm font-medium text-gray-600 mb-2 block">Select User</label>
//                     <Select value={selectedUser} onValueChange={setSelectedUser}>
//                       <SelectTrigger className="w-full">
//                         <SelectValue placeholder="Choose a user to share merchant details with..." />
//                       </SelectTrigger>
//                       <SelectContent>
//                         {Array.isArray(users) &&
//                           users.map((user) => (
//                             <SelectItem key={user?._id} value={user?._id}>
//                               <div className="flex flex-col">
//                                 <span className="font-medium">{user?.name}</span>
//                                 <span className="text-xs text-gray-500">
//                                   {user?.email} • {user?.phone}
//                                 </span>
//                               </div>
//                             </SelectItem>
//                           ))}
//                       </SelectContent>
//                     </Select>
//                   </div>

//                   <div>
//                     <label className="text-sm font-medium text-gray-600 mb-2 block">Select Merchant</label>
//                     <Select value={selectedMerchant} onValueChange={setSelectedMerchant}>
//                       <SelectTrigger className="w-full">
//                         <SelectValue placeholder="Choose a merchant to share..." />
//                       </SelectTrigger>
//                       <SelectContent>
//                         {Array.isArray(merchants) &&
//                           merchants.map((merchant) => (
//                             <SelectItem key={merchant?._id} value={merchant?._id}>
//                               <div className="flex flex-col">
//                                 <span className="font-medium">{merchant?.businessName}</span>
//                                 <span className="text-xs text-gray-500">
//                                   {merchant?.businessType} • {merchant?.mode}
//                                 </span>
//                               </div>
//                             </SelectItem>
//                           ))}
//                       </SelectContent>
//                     </Select>
//                   </div>

//                   <Button
//                     onClick={shareMerchantWithUser}
//                     disabled={!selectedUser || !selectedMerchant || isUserSharing}
//                     className="w-full"
//                   >
//                     <Share2 className="w-4 h-4 mr-2" />
//                     {isUserSharing ? "Sharing..." : "Share Merchant Details"}
//                   </Button>
//                 </div>
//               </div>           
//             </div>
//           )}
//         </DialogContent>
//       </Dialog>
//     </div>
//   )
// }



"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Calendar, Phone, MapPin, UserIcon, Filter, Eye, FileText, Share2, Building2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

// Interfaces remain unchanged
interface Booking {
  _id: string
  service: {
    _id: string
    name: string
    category: {
      name: string
    }
  }
  customerName: string
  mobileNumber: string
  city: string
  address?: string
  preferredDate?: string
  preferredTime?: string
  notes?: string
  status: "pending" | "confirmed" | "in-progress" | "completed" | "cancelled"
  createdAt: string
}

interface Merchant {
  _id: string
  businessName: string
  businessType: string
  address: string
  mode: string
}

interface AdminUser {
  _id: string
  name: string
  email: string
  phone?: string
  role: "user" | "admin" | "agent" | "merchant"
  isActive: boolean
  isApproved: boolean
  createdBy?: string
  createdAt: string
  updatedAt: string
}

export default function BookingManagement() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [merchants, setMerchants] = useState<Merchant[]>([])
  const [selectedMerchant, setSelectedMerchant] = useState<string>("")
  const [isSharing, setIsSharing] = useState(false)
  const { toast } = useToast()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [selectedUser, setSelectedUser] = useState<string>("")
  const [isUserSharing, setIsUserSharing] = useState(false)

  useEffect(() => {
    fetchBookings()
    fetchMerchants()
    fetchUsers()
  }, [])

  useEffect(() => {
    filterBookings()
  }, [bookings, statusFilter, searchTerm])

  // Fetch functions remain unchanged
  const fetchBookings = async () => {
    try {
      const response = await fetch("/api/admin/bookings")
      const data = await response.json()
      setBookings(data)
    } catch (error) {
      console.error("Error fetching bookings:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMerchants = async () => {
    try {
      const response = await fetch("/api/admin/merchants")
      if (response.ok) {
        const data = await response.json()
        if (Array.isArray(data)) {
          setMerchants(data)
        } else if (Array.isArray(data.merchants)) {
          setMerchants(data.merchants)
        } else if (Array.isArray(data.data)) {
          setMerchants(data.data)
        } else {
          setMerchants([])
        }
      }
    } catch (error) {
      console.error("Error fetching merchants:", error)
    }
  }

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/admin/bookings/shareuser")
      if (response.ok) {
        const data = await response.json()
        if (Array.isArray(data)) {
          setUsers(data)
        } else if (Array.isArray(data.data)) {
          setUsers(data.data)
        } else {
          setUsers([])
        }
      }
    } catch (error) {
      console.error("Error fetching users:", error)
    }
  }

  const filterBookings = () => {
    let filtered = bookings
    if (statusFilter !== "all") {
      filtered = filtered?.filter((booking) => booking.status === statusFilter)
    }
    if (searchTerm) {
      filtered = filtered.filter(
        (booking) =>
          booking?.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking?.service?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking?.mobileNumber.includes(searchTerm),
      )
    }
    setFilteredBookings(filtered)
  }

  const updateBookingStatus = async (bookingId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/admin/bookings/${bookingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      })
      if (response.ok) {
        toast({
          title: "Status Updated",
          description: `Booking status has been updated to ${newStatus}.`,
        })
        fetchBookings()
      } else {
        throw new Error("Failed to update status")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update booking status. Please try again.",
        variant: "destructive",
      })
    }
  }

  const shareBookingWithMerchant = async () => {
    if (!selectedBooking || !selectedMerchant) {
      toast({
        title: "Error",
        description: "Please select a merchant to share the booking with.",
        variant: "destructive",
      })
      return
    }
    setIsSharing(true)
    try {
      const response = await fetch("/api/admin/bookings/share", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingId: selectedBooking._id,
          merchantId: selectedMerchant,
          sharedBy: "admin",
        }),
      })
      if (response.ok) {
        const data = await response.json()
        toast({
          title: "Booking Shared",
          description: `Booking has been shared with ${data.data.merchant.businessName}.`,
        })
        setSelectedMerchant("")
      } else {
        throw new Error("Failed to share booking")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to share booking. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSharing(false)
    }
  }

  const shareBookingWithUser = async () => {
    if (!selectedBooking || !selectedUser) {
      toast({
        title: "Error",
        description: "Please select a user to share the booking with.",
        variant: "destructive",
      })
      return
    }
    setIsUserSharing(true)
    try {
      const response = await fetch("/api/admin/bookings/shareuser", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingId: selectedBooking._id,
          userId: selectedUser,
          sharedBy: "admin",
        }),
      })
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || "Failed to share booking")
      }
      toast({
        title: "Booking Shared",
        description: "Booking has been shared successfully.",
      })
      setSelectedUser("")
    } catch (error: any) {
      console.error("Error sharing booking:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to share booking with user. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsUserSharing(false)
    }
  }

  const shareMerchantWithUser = async () => {
    if (!selectedMerchant || !selectedUser) {
      toast({
        title: "Error",
        description: "Please select both a user and a merchant.",
        variant: "destructive",
      })
      return
    }
    setIsUserSharing(true)
    try {
      const res = await fetch("/api/admin/bookings/shareuser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUser,
          merchantId: selectedMerchant,
          sharedBy: "admin",
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || "Failed to share merchant")
      toast({
        title: "Merchant Shared",
        description: "Merchant details have been shared with the user.",
      })
    } catch (e: any) {
      toast({
        title: "Error",
        description: e.message || "Could not share merchant.",
        variant: "destructive",
      })
    } finally {
      setIsUserSharing(false)
    }
  }

  const openDetailsModal = (booking: Booking) => {
    setSelectedBooking(booking)
    setIsModalOpen(true)
    setSelectedMerchant("")
    setSelectedUser("")
  }

  const closeDetailsModal = () => {
    setSelectedBooking(null)
    setIsModalOpen(false)
    setSelectedMerchant("")
    setSelectedUser("")
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "confirmed":
        return "bg-blue-100 text-blue-800"
      case "in-progress":
        return "bg-purple-100 text-purple-800"
      case "completed":
        return "bg-green-100 text-green-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold">Bookings</h2>
          <p className="text-sm sm:text-base text-gray-600">Manage customer bookings and requests</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4" />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Input
            placeholder="Search by customer, service, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:max-w-sm"
          />
        </div>
      </div>

      {/* Table Section */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4 text-center">Loading bookings...</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="hidden sm:table-cell">Customer</TableHead>
                    <TableHead className="hidden sm:table-cell">Service</TableHead>
                    <TableHead className="hidden sm:table-cell">Contact</TableHead>
                    <TableHead className="hidden sm:table-cell">Location</TableHead>
                    <TableHead className="hidden sm:table-cell">Date & Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.isArray(filteredBookings) &&
                    filteredBookings.map((booking) => (
                      <TableRow key={booking._id} className="flex flex-col sm:table-row border-b sm:border-none">
                        {/* Mobile View: Stacked Layout */}
                        <div className="sm:hidden p-4 border-b">
                          <div className="flex justify-between items-center mb-2">
                            <Badge className={getStatusColor(booking?.status)}>
                              {booking.status.charAt(0).toUpperCase() + booking?.status?.slice(1)}
                            </Badge>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openDetailsModal(booking)}
                                className="h-8 w-8 p-0"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Select
                                value={booking?.status}
                                onValueChange={(value) => updateBookingStatus(booking._id, value)}
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="confirmed">Confirmed</SelectItem>
                                  <SelectItem value="in-progress">In Progress</SelectItem>
                                  <SelectItem value="completed">Completed</SelectItem>
                                  <SelectItem value="cancelled">Cancelled</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="space-y-2 text-sm">
                            <div>
                              <span className="font-medium">Customer:</span> {booking.customerName}
                              <div className="text-gray-500">
                                {new Date(booking.createdAt).toLocaleDateString()}
                              </div>
                            </div>
                            <div>
                              <span className="font-medium">Service:</span> {booking.service?.name} (
                              {booking.service?.category?.name})
                            </div>
                            <div className="flex items-center gap-2">
                              <Phone className="w-4 h-4 text-gray-400" />
                              {booking?.mobileNumber}
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-gray-400" />
                              {booking?.city}
                              {booking?.address && (
                                <span className="text-gray-500">, {booking?.address}</span>
                              )}
                            </div>
                            {(booking?.preferredDate || booking?.preferredTime) && (
                              <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                {booking?.preferredDate &&
                                  new Date(booking.preferredDate).toLocaleDateString()}
                                {booking?.preferredTime && `, ${booking.preferredTime}`}
                              </div>
                            )}
                          </div>
                        </div>
                        {/* Desktop View: Table Layout */}
                        <TableCell className="hidden sm:table-cell">
                          <div className="flex items-center gap-2">
                            <UserIcon className="w-4 h-4 text-gray-400" />
                            <div>
                              <div className="font-medium">{booking.customerName}</div>
                              <div className="text-sm text-gray-500">
                                {new Date(booking.createdAt).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <div>
                            <div className="font-medium">{booking.service?.name}</div>
                            <div className="text-sm text-gray-500">{booking.service?.category?.name}</div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-gray-400" />
                            <span>{booking?.mobileNumber}</span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <div>
                              <div>{booking?.city}</div>
                              {booking?.address && (
                                <div className="text-sm text-gray-500 max-w-32 truncate">{booking?.address}</div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <div>
                              {booking?.preferredDate && (
                                <div>{new Date(booking?.preferredDate).toLocaleDateString()}</div>
                              )}
                              {booking?.preferredTime && (
                                <div className="text-sm text-gray-500">{booking?.preferredTime}</div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <Badge className={getStatusColor(booking?.status)}>
                            {booking.status.charAt(0).toUpperCase() + booking?.status?.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openDetailsModal(booking)}
                              className="h-8 w-8 p-0"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Select
                              value={booking?.status}
                              onValueChange={(value) => updateBookingStatus(booking._id, value)}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                <SelectItem value="in-progress">In Progress</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal Section */}
      <Dialog
        open={isModalOpen}
        onOpenChange={(open) => {
          if (!open) {
            closeDetailsModal()
          } else {
            setIsModalOpen(true)
          }
        }}
      >
        <DialogContent className="w-full max-w-[95vw] sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <Eye className="w-5 h-5" />
              Booking Details
            </DialogTitle>
          </DialogHeader>

          {selectedBooking && (
            <div className="space-y-6">
              {/* Customer Information */}
              <div className="space-y-3">
                <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                  <UserIcon className="w-5 h-5" />
                  Customer Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Name</label>
                    <p className="text-sm">{selectedBooking.customerName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Mobile Number</label>
                    <p className="text-sm">{selectedBooking.mobileNumber}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">City</label>
                    <p className="text-sm">{selectedBooking.city}</p>
                  </div>
                  {selectedBooking.address && (
                    <div className="sm:col-span-2">
                      <label className="text-sm font-medium text-gray-600">Address</label>
                      <p className="text-sm">{selectedBooking.address}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Service Information */}
              <div className="space-y-3">
                <h3 className="text-base sm:text-lg font-semibold">Service Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Service Name</label>
                    <p className="text-sm">{selectedBooking.service?.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Category</label>
                    <p className="text-sm">{selectedBooking.service?.category?.name}</p>
                  </div>
                </div>
              </div>

              {/* Booking Details */}
              <div className="space-y-3">
                <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Booking Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  {selectedBooking.preferredDate && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Preferred Date</label>
                      <p className="text-sm">{new Date(selectedBooking.preferredDate).toLocaleDateString()}</p>
                    </div>
                  )}
                  {selectedBooking.preferredTime && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Preferred Time</label>
                      <p className="text-sm">{selectedBooking.preferredTime}</p>
                    </div>
                  )}
                  <div>
                    <label className="text-sm font-medium text-gray-600">Status</label>
                    <div className="mt-1">
                      <Badge className={getStatusColor(selectedBooking.status)}>
                        {selectedBooking.status.charAt(0).toUpperCase() + selectedBooking.status.slice(1)}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Created At</label>
                    <p className="text-sm">{new Date(selectedBooking.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {selectedBooking.notes && (
                <div className="space-y-3">
                  <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Notes
                  </h3>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm whitespace-pre-wrap">{selectedBooking.notes}</p>
                  </div>
                </div>
              )}

              {/* Booking ID */}
              <div className="space-y-3">
                <h3 className="text-base sm:text-lg font-semibold">System Information</h3>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Booking ID</label>
                    <p className="text-sm font-mono">{selectedBooking._id}</p>
                  </div>
                </div>
              </div>

              {/* Share With Merchants */}
              <div className="space-y-3">
                <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Share with Merchant
                </h3>
                <div className="p-4 bg-gray-50 rounded-lg space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-2 block">Select Merchant</label>
                    <Select value={selectedMerchant} onValueChange={setSelectedMerchant}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose a merchant to share this booking with..." />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.isArray(merchants) &&
                          merchants.map((merchant) => (
                            <SelectItem key={merchant?._id} value={merchant?._id}>
                              <div className="flex flex-col">
                                <span className="font-medium">{merchant?.businessName}</span>
                                <span className="text-xs text-gray-500">
                                  {merchant?.businessType} • {merchant?.mode}
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={shareBookingWithMerchant}
                    disabled={!selectedMerchant || isSharing}
                    className="w-full h-10 text-sm"
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    {isSharing ? "Sharing..." : "Share Booking"}
                  </Button>
                </div>
              </div>

              {/* Share Merchant Details with User */}
              <div className="space-y-3">
                <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Share Merchant Details with User
                </h3>
                <div className="p-4 bg-gray-50 rounded-lg space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-2 block">Select User</label>
                    <Select value={selectedUser} onValueChange={setSelectedUser}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose a user to share merchant details with..." />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.isArray(users) &&
                          users.map((user) => (
                            <SelectItem key={user?._id} value={user?._id}>
                              <div className="flex flex-col">
                                <span className="font-medium">{user?.name}</span>
                                <span className="text-xs text-gray-500">
                                  {user?.email} • {user?.phone}
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-2 block">Select Merchant</label>
                    <Select value={selectedMerchant} onValueChange={setSelectedMerchant}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose a merchant to share..." />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.isArray(merchants) &&
                          merchants.map((merchant) => (
                            <SelectItem key={merchant?._id} value={merchant?._id}>
                              <div className="flex flex-col">
                                <span className="font-medium">{merchant?.businessName}</span>
                                <span className="text-xs text-gray-500">
                                  {merchant?.businessType} • {merchant?.mode}
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={shareMerchantWithUser}
                    disabled={!selectedUser || !selectedMerchant || isUserSharing}
                    className="w-full h-10 text-sm"
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    {isUserSharing ? "Sharing..." : "Share Merchant Details"}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}