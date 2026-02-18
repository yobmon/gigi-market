import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'

export async function GET() {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        });

        if (!session || session.user.role !== 'admin') {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        interface TopSeller {
            id: string
            name: string
            email: string
            _count: {
                products: number
                ordersAsSeller: number
            }
            ordersAsSeller: {
                amount: number
            }[]
        }

        interface CategoryWithCount {
            name: string
            _count: {
                products: number
            }
        }

        interface StatusGroup {
            status: string
            _count: number
        }

        // Get all statistics in parallel for better performance
        const [
            totalUsers,
            totalProducts,
            totalOrders,
            totalRevenue,
            pendingApprovals,
            activeProducts,
            bannedUsers,
            recentUsers,
            recentOrders,
            topCategories,
            productsByStatus,
            ordersByStatus,
            revenueByMonth,
            topSellers,
            recentReviews,
            averageRating,
        ] = await Promise.all([
            // Total counts
            prisma.user.count(),
            prisma.product.count(),
            prisma.order.count(),

            // Total revenue
            prisma.order.aggregate({
                where: { status: 'PAID' },
                _sum: { amount: true },
            }),

            // Pending approvals
            prisma.product.count({
                where: { approvalstatus: 'pending' },
            }),

            // Active products
            prisma.product.count({
                where: { status: 'active', approvalstatus: 'approved' },
            }),

            // Banned users
            prisma.user.count({
                where: { banned: true },
            }),

            // Recent users (last 10)
            prisma.user.findMany({
                take: 10,
                orderBy: { createdAt: 'desc' },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    createdAt: true,
                    banned: true,
                    _count: {
                        select: {
                            products: true,
                            ordersAsBuyer: true,
                        },
                    },
                },
            }),

            // Recent orders (last 10)
            prisma.order.findMany({
                take: 10,
                orderBy: { created_at: 'desc' },
                include: {
                    buyer: { select: { name: true, email: true } },
                    seller: { select: { name: true, email: true } },
                    product: { select: { title: true, price: true } },
                },
            }),

            // Top categories by product count
            prisma.category.findMany({
                include: {
                    _count: {
                        select: { products: true },
                    },
                },
                orderBy: {
                    products: {
                        _count: 'desc',
                    },
                },
                take: 5,
            }),

            // Products by status
            prisma.product.groupBy({
                by: ['status'],
                _count: true,
            }),

            // Orders by status
            prisma.order.groupBy({
                by: ['status'],
                _count: true,
            }),

            // Revenue by month (last 6 months)
            prisma.$queryRaw`
        SELECT 
          TO_CHAR(created_at, 'Mon YYYY') as month,
          SUM(amount) as revenue,
          COUNT(*) as orders
        FROM "Order"
        WHERE status = 'PAID'
          AND created_at >= NOW() - INTERVAL '6 months'
        GROUP BY TO_CHAR(created_at, 'Mon YYYY'), DATE_TRUNC('month', created_at)
        ORDER BY DATE_TRUNC('month', created_at) DESC
        LIMIT 6
      `,

            // Top sellers by revenue
            prisma.user.findMany({
                where: {
                    ordersAsSeller: {
                        some: {
                            status: 'PAID',
                        },
                    },
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    _count: {
                        select: {
                            ordersAsSeller: true,
                            products: true,
                        },
                    },
                    ordersAsSeller: {
                        where: { status: 'PAID' },
                        select: {
                            amount: true,
                        },
                    },
                },
                take: 10,
            }),

            // Recent reviews
            prisma.review.findMany({
                take: 10,
                orderBy: { created_at: 'desc' },
                include: {
                    user: { select: { name: true, email: true } },
                    product: { select: { title: true } },
                },
            }),

            // Average rating
            prisma.review.aggregate({
                _avg: { rating: true },
            }),
        ])

        // Calculate top sellers revenue
        const topSellersWithRevenue = (topSellers as unknown as TopSeller[]).map((seller) => ({
            id: seller.id,
            name: seller.name,
            email: seller.email,
            totalOrders: seller._count.ordersAsSeller,
            totalProducts: seller._count.products,
            totalRevenue: seller.ordersAsSeller.reduce((sum, order) => sum + order.amount, 0),
        })).sort((a, b) => b.totalRevenue - a.totalRevenue)

        // Format the response
        const dashboardData = {
            overview: {
                totalUsers,
                totalProducts,
                totalOrders,
                totalRevenue: totalRevenue._sum.amount || 0,
                pendingApprovals,
                activeProducts,
                bannedUsers,
                averageRating: averageRating._avg.rating || 0,
            },
            recentUsers,
            recentOrders,
            topCategories: (topCategories as unknown as CategoryWithCount[]).map((cat) => ({
                name: cat.name,
                productCount: cat._count.products,
            })),
            productsByStatus: (productsByStatus as unknown as StatusGroup[]).map((item) => ({
                status: item.status,
                count: item._count,
            })),
            ordersByStatus: (ordersByStatus as unknown as StatusGroup[]).map((item) => ({
                status: item.status,
                count: item._count,
            })),
            revenueByMonth: (revenueByMonth as any[]).map((entry) => ({
                month: entry.month,
                revenue: entry.revenue || 0,
                orders: Number(entry.orders), // Convert BigInt to Number
            })),
            topSellers: topSellersWithRevenue,
            recentReviews,
        }

        return NextResponse.json(dashboardData)
    } catch (error) {
        console.error('Admin dashboard API error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch dashboard data' },
            { status: 500 }
        )
    }
}
