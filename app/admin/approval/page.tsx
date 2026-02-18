"use client"

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import Image from 'next/image'
import {
  CheckCircle,
  XCircle,
  ArrowLeft,
  Package,
  User,
  DollarSign,
  Tag,
  Clock,
  AlertCircle,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { useState } from 'react'

interface PendingProduct {
  product_id: number
  title: string
  description: string | null
  price: number
  created_at: string
  user: {
    name: string
  }
  category: {
    name: string
  }
  images: Array<{
    image_url: string
    sort_order: number
  }>
}

import { authClient } from '@/lib/auth-client'
import { useRouter } from 'next/navigation'

export default function ApprovalPage() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const queryClient = useQueryClient()
  const [processingId, setProcessingId] = useState<number | null>(null)

  const { data: products, isLoading, error } = useQuery<PendingProduct[]>({
    queryKey: ['pending-products'],
    queryFn: async () => {
      const res = await fetch('/api/admin/pending')
      if (!res.ok) {
        if (res.status === 401) throw new Error('Unauthorized')
        throw new Error('Failed to fetch pending products')
      }
      return res.json()
    },
    enabled: !!session && session.user.role === 'admin',
  })

  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Clock className="w-12 h-12 animate-pulse mx-auto mb-4 text-blue-600" />
          <p className="text-lg font-semibold">Checking session...</p>
        </div>
      </div>
    )
  }

  if (!session || session.user.role !== 'admin') {
    router.push('/login')
    return null
  }


  const updateStatusMutation = useMutation({
    mutationFn: async ({ productId, status }: { productId: number; status: 'approved' | 'rejected' }) => {
      const res = await fetch(`/api/admin/approval/${productId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approvalstatus: status }),
      })
      if (!res.ok) throw new Error('Failed to update status')
      return res.json()
    },
    onMutate: ({ productId }) => {
      setProcessingId(productId)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-products'] })
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
      setProcessingId(null)
    },
    onError: (error) => {
      console.error('Error updating status:', error)
      alert('Failed to update product status')
      setProcessingId(null)
    },
  })

  const handleApprove = (productId: number) => {
    if (confirm('Approve this product?')) {
      updateStatusMutation.mutate({ productId, status: 'approved' })
    }
  }

  const handleReject = (productId: number) => {
    if (confirm('Reject this product? This action cannot be undone.')) {
      updateStatusMutation.mutate({ productId, status: 'rejected' })
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Package className="w-12 h-12 animate-pulse mx-auto mb-4 text-blue-600" />
              <p className="text-lg font-semibold">Loading pending products...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-600" />
              <p className="text-lg font-semibold text-red-600">Error loading products</p>
              <p className="text-sm text-gray-500 mt-2">{(error as Error).message}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Link href="/admin/dashboard">
                <Button variant="ghost" size="sm" className="gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Dashboard
                </Button>
              </Link>
            </div>
            <h1 className="text-4xl font-bold text-slate-900">
              Product Approvals
            </h1>
            <p className="text-slate-600 mt-2">Review and approve pending products</p>
          </div>
          <div className="flex items-center gap-3">
            <Card className="border-l-4 border-l-orange-500">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Clock className="w-8 h-8 text-orange-500" />
                  <div>
                    <p className="text-sm text-gray-600">Pending</p>
                    <p className="text-2xl font-bold">{products?.length || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Products Grid */}
        {!products || products.length === 0 ? (
          <Card className="border-2 border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-20">
              <CheckCircle className="w-16 h-16 text-green-500 mb-4" />
              <h3 className="text-xl font-semibold mb-2">All caught up!</h3>
              <p className="text-gray-600">No pending products to review</p>
              <Link href="/admin/dashboard">
                <Button className="mt-6" variant="outline">
                  Back to Dashboard
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => {
              const isProcessing = processingId === product.product_id

              return (
                <Card
                  key={product.product_id}
                  className={`hover:shadow-xl transition-all ${isProcessing ? 'opacity-50 pointer-events-none' : ''
                    }`}
                >
                  <CardHeader className="p-0">
                    {product.images.length > 0 ? (
                      <div className="relative w-full h-48 bg-gray-100 rounded-t-lg overflow-hidden">
                        <Image
                          src={product.images[0].image_url}
                          alt={product.title}
                          fill
                          className="object-cover"
                        />
                        <div className="absolute top-2 right-2">
                          <Badge className="bg-orange-500">Pending Review</Badge>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-48 bg-gradient-to-br from-gray-200 to-gray-300 rounded-t-lg flex items-center justify-center">
                        <Package className="w-16 h-16 text-gray-400" />
                        <div className="absolute top-2 right-2">
                          <Badge className="bg-orange-500">Pending Review</Badge>
                        </div>
                      </div>
                    )}
                  </CardHeader>

                  <CardContent className="p-4 space-y-3">
                    <div>
                      <h3 className="font-bold text-lg line-clamp-1">{product.title}</h3>
                      {product.description && (
                        <p className="text-sm text-gray-600 line-clamp-2 mt-1">
                          {product.description}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <DollarSign className="w-4 h-4 text-green-600" />
                        <span className="font-bold text-green-600 text-lg">
                          ${product.price.toFixed(2)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <User className="w-4 h-4" />
                        <span>Seller: {product.user.name}</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Tag className="w-4 h-4" />
                        <Badge variant="outline">{product.category.name}</Badge>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <Clock className="w-4 h-4" />
                        <span>
                          {formatDistanceToNow(new Date(product.created_at), { addSuffix: true })}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t flex gap-2">
                      <Button
                        onClick={() => handleApprove(product.product_id)}
                        disabled={isProcessing}
                        className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </Button>
                      <Button
                        onClick={() => handleReject(product.product_id)}
                        disabled={isProcessing}
                        variant="destructive"
                        className="flex-1 gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
