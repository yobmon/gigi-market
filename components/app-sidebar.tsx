"use client"

import * as React from "react"
import Image from "next/image"
import { GalleryVerticalEnd } from "lucide-react"
import { useQuery } from "@tanstack/react-query"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarRail,
} from "@/components/ui/sidebar"

import { fetchcategory } from "@/lib/api/fetchcategory"
import type { Category } from "@/lib/api/fetchcategory"
import Link from "next/link"
export function AppSidebar(
  props: React.ComponentProps<typeof Sidebar>
) {
  const {
    data: categories,
    isLoading,
    error,
  } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: fetchcategory,
  })

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="/">
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex size-8 items-center justify-center rounded-lg overflow-hidden">
                  <div className="relative h-full w-full">
                    <Image src="/gigi-logo.png" alt="GiGi Market" fill className="object-cover" />
                  </div>
                </div>
                <div className="flex flex-col leading-none">
                  <span className="font-medium">GiGi Market</span>

                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* ---------- CONTENT ---------- */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {/* CATEGORY ROOT ITEM */}
            <SidebarMenuItem>
              <SidebarMenuButton>
                Categories
              </SidebarMenuButton>

              <SidebarMenuSub>
                {/* ALL PRODUCTS ITEM */}
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton asChild>
                    <Link href="/dashboard/product">
                      All Products
                    </Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>

                {isLoading && (
                  <SidebarMenuSubItem>
                    <span className="text-sm text-muted-foreground">
                      Loading...
                    </span>
                  </SidebarMenuSubItem>
                )}

                {/* Error */}
                {error && (
                  <SidebarMenuSubItem>
                    <span className="text-sm text-red-500">
                      Failed to load categories
                    </span>
                  </SidebarMenuSubItem>
                )}

                {/* Categories */}
                {categories?.map((category) => (
                  <SidebarMenuSubItem key={category.category_id}>
                    <SidebarMenuSubButton asChild>
                      <Link
                        href={`/dashboard/product/${category.category_id}`}
                      >
                        {category.name}
                      </Link  >
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                ))}
              </SidebarMenuSub>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  )
}
