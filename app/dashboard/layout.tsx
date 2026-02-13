'use client'

import { AppSidebar } from "@/components/app-sidebar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { CirclePlus } from "lucide-react"

import { ShoppingCart, Heart, Search, User } from "lucide-react"
import Link from "next/link"
import { Cartstore } from "@/lib/store"
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cartCount = Cartstore((state) => state.cartItems.length)

  const favoritesCount = 5 // Example

  return (
    <SidebarProvider>
      <AppSidebar />

      <SidebarInset>
        {/* HEADER */}
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          {/* Sidebar trigger */}
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-6" />
          </div>

          {/* SEARCH */}
          <div className="flex flex-1 items-center justify-center">
            <div className="relative w-full max-w-md">
              <input
                type="text"
                placeholder="Search for products..."
                className="w-full rounded-2xl border border-gray-200 bg-gray-100 px-6 py-3 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Button
                size="sm"
                className="absolute right-1 top-1.5 flex items-center  rounded-xl px-1"
              >
                <Search className="w-4 h-4" />
                Search
              </Button>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex items-center gap-3">
            <Link href="/product/upload">
            <Button variant="outline" className="relative  flex h-10 w-10 items-center justify-center hover:bg-muted/50">
              <CirclePlus className="w-5 h-5" />
              add product
              </Button>
               </Link>
            <Link href="/cart/store">
            <Button
              variant="ghost"
              className="relative flex h-10 w-5 items-center justify-center rounded-full hover:bg-muted/50"
              aria-label="Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-4 w-4 rounded-full p-0 text-xs">
                  {cartCount}
                </Badge>
              )}
            </Button>
            </Link>
            <Button
              variant="ghost"
              className="relative flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted/50"
              aria-label="Favorites"
            >
              <Heart className="w-5 h-5" />
              {favoritesCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-4 w-4 rounded-full p-0 text-xs">
                  {favoritesCount}
                </Badge>
              )}
            </Button>
         

            <Button variant="default" className="ml-2 flex items-center gap-2 px-4 py-2">
              <User className="w-4 h-4" />
              Sign Up
            </Button>
          </div>
        </header>

        <main className="flex flex-1 flex-col gap-4 p-4">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}

