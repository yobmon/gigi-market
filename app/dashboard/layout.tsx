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

import { ShoppingCart, Heart, Search, User, LogOut } from "lucide-react"
import Link from "next/link"
import { Cartstore, Favoritesstore } from "@/lib/store"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cartCount = Cartstore((state) => state.cartItems.length)
  const favoritesCount = Favoritesstore((state) => state.favoriteItems.length)
  const [searchQuery, setSearchQuery] = useState("")
  const router = useRouter()
  const { data: session } = authClient.useSession()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      // Navigate to products page with search query
      router.push(`/dashboard/product?search=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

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
            <form onSubmit={handleSearch} className="relative w-full max-w-md">
              <input
                type="text"
                placeholder="Search for products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-2xl border border-gray-200 bg-gray-100 px-6 py-3 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Button
                type="submit"
                size="sm"
                className="absolute right-1 top-1.5 flex items-center gap-1 rounded-xl px-3"
              >
                <Search className="w-4 h-4" />
                <span className="hidden sm:inline">Search</span>
              </Button>
            </form>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex items-center gap-2 md:gap-3">
            <Link href="/product/upload">
              <Button
                variant="outline"
                className="flex items-center gap-2 h-10 px-3 md:px-4 hover:bg-muted/50"
              >
                <CirclePlus className="w-5 h-5" />
                <span className="hidden md:inline">Add Product</span>
              </Button>
            </Link>

            <Link href="/cart/store">
              <Button
                variant="ghost"
                className="relative flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted/50"
                aria-label="Cart"
              >
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs flex items-center justify-center">
                    {cartCount}
                  </Badge>
                )}
              </Button>
            </Link>

            <Link href="/favorites">
              <Button
                variant="ghost"
                className="relative flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted/50"
                aria-label="Favorites"
              >
                <Heart className="w-5 h-5" />
                {favoritesCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs flex items-center justify-center">
                    {favoritesCount}
                  </Badge>
                )}
              </Button>
            </Link>

            {session ? (
              <div className="flex items-center gap-2">
                <div className="hidden md:flex flex-col items-end mr-1">
                  <span className="text-xs font-bold text-slate-900 leading-tight">{session.user.name}</span>
                  <span className="text-[10px] text-slate-500 leading-tight">{session.user.email}</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 gap-2 px-3 border-red-100 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200"
                  onClick={async () => {
                    await authClient.signOut();
                    router.push('/login');
                  }}
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden lg:inline">Sign Out</span>
                </Button>
              </div>
            ) : (
              <>
                <Link href="/signup">
                  <Button variant="default" className="ml-2 hidden sm:flex items-center gap-2 px-4 py-2">
                    <User className="w-4 h-4" />
                    Sign Up
                  </Button>
                </Link>

                <Link href="/signup">
                  <Button variant="default" className="ml-2 sm:hidden flex h-10 w-10 items-center justify-center rounded-full">
                    <User className="w-4 h-4" />
                  </Button>
                </Link>
              </>
            )}
          </div>
        </header>

        <main className="flex flex-1 flex-col gap-4 p-4">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}


