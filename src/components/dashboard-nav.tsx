// "use client"

// import Link from "next/link"
// import { usePathname } from "next/navigation"
// import { cn } from "@/lib/utils"
// import { Layers, LayoutDashboard, Package, Tag , Users ,House , BadgeCheck, CalendarArrowDown , MailOpen,BookOpenCheck , BadgeDollarSign , PartyPopper ,TableOfContents, PanelTop , TruckElectric , Star   } from "lucide-react"
// import { Separator } from "@/components/ui/separator"

// const items = [
//   {
//     title: "Dashboard",
//     href: "/dashboard",
//     icon: LayoutDashboard,
//   },
//   {
//     title: "Products",
//     href: "/dashboard/products",
//     icon: Package,
//   },
//   {
//     title: "Categories",
//     href: "/dashboard/categories",
//     icon: Layers,
//   },
//   {
//     title: "Brands",
//     href: "/dashboard/brands",
//     icon: Tag,
//   },
//   // {
//   //   title: "Users",
//   //   href: "/dashboard/users",
//   //   icon: Users,
//   // },
//   // {
//   //   title: "Homepage Sections",
//   //   href: "/dashboard/homepage",
//   //   icon: House,
//   // },
//   // {
//   //   title: "Testimonials",
//   //   href: "/dashboard/testimonials",
//   //   icon: BadgeCheck,
//   // },
//   // {
//   //   title:"Orders",
//   //   href: "/dashboard/orders",
//   //   icon: CalendarArrowDown,
//   // },
//   {
//     title:"Blogs",
//     href: "/dashboard/blogs",
//     icon: BookOpenCheck,
//   },
//   // {
//   //   title:"Coupons",
//   //   href: "/dashboard/coupons",
//   //   icon: BadgeDollarSign,
//   // },
//   // {
//   //   title:"Announcement Bar",
//   //   href: "/dashboard/announcements",
//   //   icon: PartyPopper,
//   // },
//   // {
//   //   title:"Faqs",
//   //   href: "/dashboard/faqs",
//   //   icon: TableOfContents,
//   // },
//   // {
//   //   title:"Emails",
//   //   href: "/dashboard/emails",
//   //   icon: MailOpen,
//   // },
//   // {
//   //   title:"Contact Us",
//   //   href: "/dashboard/contact",
//   //   icon: PanelTop ,
//   // },
//   // {
//   //   title:"Shipping Page",
//   //   href: "/dashboard/shipping",
//   //   icon: TruckElectric  ,
//   // },
//   // {
//   //   title:"Reviews",
//   //   href: "/dashboard/reviews",
//   //   icon: Star   ,
//   // }
// ]

// interface DashboardNavProps {
//   setOpen?: (open: boolean) => void
// }

// export function DashboardNav({ setOpen }: DashboardNavProps) {
//   const pathname = usePathname()

//   return (
//     <nav className="h-full py-4 overflow-y-scroll scrollbar-none">
//       <div className="px-3 py-2">
//         {/* <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">Navigation</h2> */}
//         <div className="space-y-1 ">
//           {items.map((item, index) => (
//             <div key={item.href} className="flex flex-col">
//               <Link
//                 href={item.href}
//                 onClick={() => {
//                   if (setOpen) setOpen(false)
//                 }}
//                 className={cn(
//                   "group flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-teal-600 hover:text-white transition-colors",
//                   pathname === item.href ? "bg-teal-600 text-white " : "transparent",
//                 )}
//               >
//                 <item.icon className="mr-2 h-4 w-4" />
//                 <span>{item.title}</span>
//               </Link>
//               {index < items.length - 1 && <Separator className="my-2" />}
//             </div>
//           ))}
//         </div>
//       </div>
//     </nav>
//   )
// }
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Package,
  Layers,
  Tag,
  BookOpenCheck,
  ChevronDown,
  PlusCircle,
  Users,
  ShoppingCart,
  MessageSquare,
  TicketPercent,
  Settings,
  Megaphone,
  ShieldCheck,
  HelpCircle,
  FileText,
  BadgeCheck ,
  Undo2,
  Truck,
  LogOut,
  Star,
  Phone,
} from "lucide-react"
import { Separator } from "@/components/ui/separator"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { useState } from "react"

  // const handleLogout = async () => {
  //   await signOut({ callbackUrl: "/" });
  // };

const items = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },

   {
    title: "Sales",
    href: "/dashboard/sales",
    icon: BadgeCheck,
  },
  {
    title: "Products",
    href: "/dashboard/products",
    icon: Package,
    children: [
      { title: "All Products", href: "/dashboard/products", icon: Package },
      { title: "Add Product", href: "/dashboard/products/new", icon: PlusCircle },
      { title: "Categories", href: "/dashboard/categories", icon: Layers },
      { title: "Brands", href: "/dashboard/brands", icon: Tag },
      { title: "Reviews", href: "/dashboard/reviews", icon: MessageSquare },
      { title: "Coupons", href: "/dashboard/coupons", icon: TicketPercent },
    ],
  },
  {
    title: "Blogs",
    href: "/dashboard/blogs",
    icon: BookOpenCheck,
    children: [
      { title: "All Blogs", href: "/dashboard/blogs", icon: BookOpenCheck },
      { title: "Add Blog", href: "/dashboard/blogs/new", icon: PlusCircle },
      // { title: "Categories", href: "/dashboard/blogs/categories", icon: Layers },
    ],
  },
  {
    title: "Users",
    href: "/dashboard/users",
    icon: Users,
  },
  {
    title: "Orders",
    href: "/dashboard/orders",
    icon: ShoppingCart,
  },
  {
    title: "Settings",
    href: "#",
    icon: Settings,
    children: [
      { title: "Testimonials", href: "/dashboard/testimonials", icon: Star },
      { title: "Contact Us", href: "/dashboard/contact", icon: Phone },
      { title: "Announcements Bar", href: "/dashboard/announcements", icon: Megaphone },
      { title: "Privacy Policy", href: "/dashboard/privacypolicy", icon: ShieldCheck },
      { title: "Terms & Conditions", href: "/dashboard/termsandconditions", icon: FileText },
      // { title: "Return & Refund", href: "/dashboard/settings/return-refund", icon: Undo2 },
      { title: "Shipping Policy", href: "/dashboard/shipping", icon: Truck },
         {
    title:"Add state Location",
    href: "/dashboard/settings",
    icon: BadgeCheck,
  },

         {
    title:"Add store Location",
    href: "/dashboard/storelocation",
    icon: BadgeCheck,
  },
      {
        title: "FAQ", 
        href: "/dashboard/faqs",
        icon: HelpCircle,
      }
    ],
  },
 
  // {
  //   title: "Logout",
  //   href: "/logout",
  //   icon: LogOut,
  // },
]

interface DashboardNavProps {
  setOpen?: (open: boolean) => void
}

export function DashboardNav({ setOpen }: DashboardNavProps) {
  const pathname = usePathname()
  const [openIndex, setOpenIndex] = useState<number | null>(null) // track which dropdown is open

  

  return (
    <nav className="h-full py-4 overflow-y-scroll scrollbar-none">
      <div className="px-3 py-2">
        <div className="space-y-1">
          {items.map((item, index) => {
            if (item.children) {
              const isOpen = openIndex === index
              return (
                <div key={item.href} className="flex flex-col">
                  <Collapsible
                    open={isOpen}
                    onOpenChange={(open) => setOpenIndex(open ? index : null)}
                    className="space-y-1"
                  >
                    <CollapsibleTrigger
                      className={cn(
                        "group flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium hover:bg-teal-600 hover:text-white transition-colors w-full",
                        pathname.startsWith(item.href) ? "bg-teal-600 text-white" : "transparent"
                      )}
                    >
                      <div className="flex items-center">
                        <item.icon className="mr-2 h-4 w-4" />
                        <span>{item.title}</span>
                      </div>
                      <ChevronDown
                        className={cn("h-4 w-4 transition-transform", isOpen ? "rotate-180" : "")}
                      />
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pl-6 space-y-1">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={() => setOpen && setOpen(false)}
                          className={cn(
                            "flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-teal-500 hover:text-white transition-colors",
                            pathname === child.href ? "bg-teal-500 text-white" : "transparent"
                          )}
                        >
                          <child.icon className="mr-2 h-4 w-4" />
                          <span>{child.title}</span>
                        </Link>
                      ))}
                    </CollapsibleContent>
                  </Collapsible>
                  {index < items.length - 1 && <Separator className="my-2" />}
                </div>
              )
            }

            return (
              <div key={item.href} className="flex flex-col">
                <Link
                  href={item.href}
                  onClick={() => setOpen && setOpen(false)}
                  className={cn(
                    "group flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-teal-600 hover:text-white transition-colors",
                    pathname === item.href ? "bg-teal-600 text-white" : "transparent"
                  )}
                >
                  <item.icon className="mr-2 h-4 w-4" />
                  <span>{item.title}</span>
                </Link>
                {index < items.length - 1 && <Separator className="my-2" />}
              </div>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
