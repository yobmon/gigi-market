"use client"

import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import Link from 'next/link'
import {
  Users,
  Package,
  ShoppingCart,
  DollarSign,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  Star,
  Ban,
  Clock,
  ArrowRight,
  Activity,
  BarChart3,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

interface DashboardData {
  overview: {
    totalUsers: number
    totalProducts: number
    totalOrders: number
    totalRevenue: number
    pendingApprovals: number
    activeProducts: number
    bannedUsers: number
    averageRating: number
  }
  recentUsers: Array<{
    id: string
    name: string
    email: string
    role: string
    createdAt: string
    banned: boolean
    _count: {
      products: number
      ordersAsBuyer: number
    }
  }>
  recentOrders: Array<{
    order_id: number
    amount: number
    status: string
    created_at: string
    buyer: { name: string; email: string }
    seller: { name: string; email: string }
    product: { title: string; price: number }
  }>
  topCategories: Array<{
    name: string
    productCount: number
  }>
  productsByStatus: Array<{
    status: string
    count: number
  }>
  ordersByStatus: Array<{
    status: string
    count: number
  }>
  revenueByMonth: Array<{
    month: string
    revenue: number
    orders: number
  }>
  topSellers: Array<{
    id: string
    name: string
    email: string
    totalOrders: number
    totalProducts: number
    totalRevenue: number
  }>
  recentReviews: Array<{
    review_id: number
    rating: number
    comment: string | null
    created_at: string
    user: { name: string; email: string }
    product: { title: string }
  }>
}

import { authClient } from '@/lib/auth-client'
import { useRouter } from 'next/navigation'

export default function AdminDashboard() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  const { data, isLoading, error } = useQuery<DashboardData>({
    queryKey: ['admin-dashboard'],
    queryFn: async () => {
      const res = await fetch('/api/admin/dashboard')
      if (!res.ok) {
        if (res.status === 401) throw new Error('Unauthorized')
        throw new Error('Failed to fetch dashboard data')
      }
      return res.json()
    },
    refetchInterval: 30000, // Refresh every 30 seconds
    enabled: !!session && session.user.role === 'admin',
  })

  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Activity className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-lg font-semibold">Checking session...</p>
        </div>
      </div>
    )
  }

  if (!session || session.user.role !== 'admin') {
    router.push('/login')
    return null
  }


  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Activity className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-lg font-semibold">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-600" />
          <p className="text-lg font-semibold text-red-600">Error loading dashboard</p>
          <p className="text-sm text-gray-500 mt-2">{(error as Error).message}</p>
        </div>
      </div>
    )
  }

  if (!data) return null

  const { overview } = data

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-medium text-slate-500" suppressHydrationWarning>
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
            <h1 className="text-4xl font-bold text-slate-900">
              Admin Dashboard
            </h1>
            <p className="text-slate-600 mt-2">Monitor and manage your platform activities</p>
          </div>
          <Link href="/admin/approval">
            <Button size="lg" className="gap-2">
              <AlertCircle className="w-5 h-5" />
              Pending Approvals ({overview.pendingApprovals})
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Users</CardTitle>
              <Users className="w-5 h-5 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{overview.totalUsers.toLocaleString()}</div>
              {overview.bannedUsers > 0 && (
                <p className="text-xs text-red-600 mt-2 flex items-center gap-1">
                  <Ban className="w-3 h-3" />
                  {overview.bannedUsers} banned
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Products</CardTitle>
              <Package className="w-5 h-5 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{overview.totalProducts.toLocaleString()}</div>
              <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                {overview.activeProducts} active
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-slate-500 hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Orders</CardTitle>
              <ShoppingCart className="w-5 h-5 text-slate-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{overview.totalOrders.toLocaleString()}</div>
              <p className="text-xs text-gray-500 mt-2">All time</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-yellow-500 hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Revenue</CardTitle>
              <DollarSign className="w-5 h-5 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">${overview.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                From paid orders
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-orange-500" />
                Pending Approvals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-orange-600">{overview.pendingApprovals}</div>
              <p className="text-sm text-gray-600 mt-2">Products awaiting review</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500" />
                Average Rating
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-yellow-600">
                {overview.averageRating.toFixed(1)}
              </div>
              <div className="flex items-center gap-1 mt-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < Math.round(overview.averageRating)
                      ? 'fill-yellow-500 text-yellow-500'
                      : 'text-gray-300'
                      }`}
                  />
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                Active Products
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-green-600">{overview.activeProducts}</div>
              <p className="text-sm text-gray-600 mt-2">Approved & listed</p>
            </CardContent>
          </Card>
        </div>

        {/* Revenue Chart */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              Revenue Trends
            </CardTitle>
            <CardDescription>Monthly revenue over the last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.revenueByMonth.slice().reverse()}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200" />
                  <XAxis
                    dataKey="month"
                    className="text-xs"
                    tick={{ fill: '#64748b' }}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: '#64748b' }}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      padding: '12px'
                    }}
                    formatter={(value: any) => [`$${Number(value).toFixed(2)}`, 'Revenue']}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Charts and Data Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Categories */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle>Top Categories</CardTitle>
              <CardDescription>Most popular product categories</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.topCategories.map((category, index) => (
                  <div key={category.name} className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-600 text-white font-bold text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium">{category.name}</span>
                        <span className="text-sm text-gray-600">{category.productCount} products</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-slate-600 h-2 rounded-full transition-all"
                          style={{
                            width: `${(category.productCount / data.topCategories[0].productCount) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Product Status Breakdown */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle>Product Status</CardTitle>
              <CardDescription>Distribution by status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {data.productsByStatus.map((item) => (
                  <div key={item.status} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Badge
                        variant={
                          item.status === 'active' ? 'default' : item.status === 'sold' ? 'secondary' : 'destructive'
                        }
                      >
                        {item.status}
                      </Badge>
                      <span className="font-medium capitalize">{item.status}</span>
                    </div>
                    <span className="text-2xl font-bold">{item.count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Order Status */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle>Order Status</CardTitle>
              <CardDescription>Current order distribution</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {data.ordersByStatus.map((item) => (
                  <div key={item.status} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Badge
                        variant={
                          item.status === 'PAID' ? 'default' : item.status === 'PENDING' ? 'secondary' : 'destructive'
                        }
                      >
                        {item.status}
                      </Badge>
                      <span className="font-medium">{item.status}</span>
                    </div>
                    <span className="text-2xl font-bold">{item.count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Top Sellers */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle>Top Sellers</CardTitle>
              <CardDescription>Highest revenue generators</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {data.topSellers.slice(0, 5).map((seller, index) => (
                  <div key={seller.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 text-white font-bold text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{seller.name}</p>
                      <p className="text-xs text-gray-500 truncate">{seller.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">${seller.totalRevenue.toFixed(2)}</p>
                      <p className="text-xs text-gray-500">{seller.totalOrders} orders</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Users */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle>Recent Users</CardTitle>
              <CardDescription>Latest user registrations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {data.recentUsers.slice(0, 5).map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium truncate">{user.name}</p>
                        {user.banned && <Badge variant="destructive" className="text-xs">Banned</Badge>}
                        {user.role === 'admin' && <Badge className="text-xs">Admin</Badge>}
                      </div>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                    <div className="text-right text-xs text-gray-500">
                      <p>{user._count.products} products</p>
                      <p>{user._count.ordersAsBuyer} orders</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Orders */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Latest transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {data.recentOrders.slice(0, 5).map((order) => (
                  <div key={order.order_id} className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{order.product.title}</p>
                        <p className="text-xs text-gray-500">Buyer: {order.buyer.name}</p>
                      </div>
                      <Badge
                        variant={
                          order.status === 'PAID' ? 'default' : order.status === 'PENDING' ? 'secondary' : 'destructive'
                        }
                      >
                        {order.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-400">
                        {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
                      </span>
                      <span className="font-bold text-green-600">${order.amount.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Reviews */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Recent Reviews</CardTitle>
            <CardDescription>Latest customer feedback</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.recentReviews.slice(0, 6).map((review) => (
                <div key={review.review_id} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{review.product.title}</p>
                      <p className="text-xs text-gray-500">{review.user.name}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                      <span className="font-bold">{review.rating}</span>
                    </div>
                  </div>
                  {review.comment && (
                    <p className="text-sm text-gray-700 line-clamp-2 mb-2">{review.comment}</p>
                  )}
                  <p className="text-xs text-gray-400">
                    {formatDistanceToNow(new Date(review.created_at), { addSuffix: true })}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
