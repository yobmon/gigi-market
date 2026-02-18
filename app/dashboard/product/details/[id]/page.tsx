"use client"

import { useQuery } from '@tanstack/react-query'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Heart, ShoppingCart, ArrowLeft, Star, User } from 'lucide-react'
import { Cartstore, Favoritesstore } from '@/lib/store'
import { formatDistanceToNow } from 'date-fns'
import { authClient } from '@/lib/auth-client'
import { useState } from 'react'
import { AlertCircle } from 'lucide-react'

interface ProductDetails {
    product_id: number
    title: string
    description: string
    price: number
    category: { name: string }
    status: string
    created_at: string
    user: { id: string; name: string; image?: string }
    images: { image_url: string }[]
    reviews: {
        review_id: number
        rating: number
        comment: string
        created_at: string
        user: { id: string; name: string; image?: string }
    }[]
}

export default function ProductDetailsPage() {
    const { id } = useParams()
    const router = useRouter()
    const addtoCart = Cartstore((state) => state.addtoCart)
    const toggleFavorite = Favoritesstore((state) => state.toggleFavorite)
    const isFavorite = Favoritesstore((state) => state.isFavorite)
    const { data: session } = authClient.useSession()
    const [authError, setAuthError] = useState<string | null>(null)

    const { data: product, isLoading, error } = useQuery<ProductDetails>({
        queryKey: ['product', id],
        queryFn: async () => {
            const res = await fetch(`/api/product/${id}`)
            if (!res.ok) {
                if (res.status === 404) throw new Error('Product not found')
                throw new Error('Failed to fetch product')
            }
            return res.json()
        },
        enabled: !!id,
    })

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading product details...</p>
                </div>
            </div>
        )
    }

    if (error || !product) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
                <h2 className="text-2xl font-bold text-slate-800">Product Not Found</h2>
                <p className="text-slate-600">The product you are looking for does not exist or has been removed.</p>
                <Button onClick={() => router.back()} variant="outline">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
                </Button>
            </div>
        )
    }

    const averageRating = product.reviews.length > 0
        ? (product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length).toFixed(1)
        : null

    // Helper to construct Product object for store (matching store type)
    // We need to cast or ensure type compatibility, store expects Product type with specific fields
    const storeProduct: any = {
        ...product,
        // Ensure required fields for store
    }

    return (
        <div className="max-w-6xl mx-auto p-4 space-y-8">
            <Button variant="ghost" className="mb-4" onClick={() => router.back()}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Image Gallery */}
                <div className="space-y-4">
                    <div className="relative aspect-square w-full bg-gray-100 rounded-xl overflow-hidden shadow-sm">
                        {product.images?.[0] ? (
                            <Image
                                src={product.images[0].image_url}
                                alt={product.title}
                                fill
                                className="object-cover"
                                priority
                            />
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-400">
                                No Image Available
                            </div>
                        )}
                    </div>
                    {/* Creating a grid for additional images if any */}
                    {product.images?.length > 1 && (
                        <div className="grid grid-cols-4 gap-2">
                            {product.images.slice(1).map((img, i) => (
                                <div key={i} className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden border hover:border-slate-400 cursor-pointer">
                                    <Image src={img.image_url} alt={`${product.title} ${i + 2}`} fill className="object-cover" />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Product Info */}
                <div className="space-y-6">
                    <div>
                        <div className="flex items-center justify-between">
                            <Badge variant="outline" className="mb-2 uppercase tracking-wide text-xs font-semibold text-slate-500">
                                {product.category.name}
                            </Badge>
                            {product.status === 'sold' && <Badge variant="destructive">Sold Out</Badge>}
                        </div>

                        <h1 className="text-3xl font-bold text-slate-900 mb-2">{product.title}</h1>

                        <div className="flex items-center gap-4 text-sm text-slate-600 mb-4">
                            <div className="flex items-center gap-1">
                                <User className="h-4 w-4" />
                                <span>{product.user.name}</span>
                            </div>
                            <Separator orientation="vertical" className="h-4" />
                            <span>{formatDistanceToNow(new Date(product.created_at), { addSuffix: true })}</span>
                            {averageRating && (
                                <>
                                    <Separator orientation="vertical" className="h-4" />
                                    <div className="flex items-center gap-1 text-yellow-500 font-medium">
                                        <Star className="h-4 w-4 fill-current" />
                                        <span>{averageRating} ({product.reviews.length} reviews)</span>
                                    </div>
                                </>
                            )}
                        </div>

                        <p className="text-3xl font-bold text-slate-900 mb-6">${product.price.toFixed(2)}</p>

                        <div className="prose prose-slate max-w-none text-slate-600 mb-8">
                            <p>{product.description}</p>
                        </div>

                        <div className="flex flex-col gap-3">
                            {authError && (
                                <div className="flex items-center gap-2 p-3 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg animate-in fade-in slide-in-from-top-1">
                                    <AlertCircle className="h-4 w-4" />
                                    <span>{authError}</span>
                                    <button onClick={() => router.push('/login')} className="ml-auto font-bold underline">Login</button>
                                </div>
                            )}
                            <div className="flex flex-col sm:flex-row gap-3">
                                <Button
                                    size="lg"
                                    className="flex-1 gap-2 bg-slate-900 hover:bg-slate-800"
                                    onClick={() => {
                                        if (!session) {
                                            setAuthError("Please sign in to add items to cart");
                                            setTimeout(() => setAuthError(null), 3000);
                                            return;
                                        }
                                        addtoCart(storeProduct)
                                    }}
                                    disabled={product.status === 'sold'}
                                >
                                    <ShoppingCart className="h-5 w-5" />
                                    {product.status === 'sold' ? 'Sold Out' : 'Add to Cart'}
                                </Button>
                                <Button
                                    size="lg"
                                    variant="outline"
                                    className={`flex-1 gap-2 ${isFavorite(product.product_id) ? 'text-red-600 bg-red-50 border-red-200 hover:bg-red-100' : ''}`}
                                    onClick={() => {
                                        if (!session) {
                                            setAuthError("Please sign in to save items");
                                            setTimeout(() => setAuthError(null), 3000);
                                            return;
                                        }
                                        toggleFavorite(storeProduct)
                                    }}
                                >
                                    <Heart className={`h-5 w-5 ${isFavorite(product.product_id) ? 'fill-current' : ''}`} />
                                    {isFavorite(product.product_id) ? 'Saved' : 'Save for Later'}
                                </Button>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            <Separator className="my-8" />

            {/* Reviews Section */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900">Customer Reviews</h2>
                {product.reviews.length === 0 ? (
                    <p className="text-slate-500 italic">No reviews yet. Be the first to review!</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {product.reviews.map((review) => (
                            <div key={review.review_id} className="bg-slate-50 p-6 rounded-xl space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs uppercase">
                                            {review.user.name.slice(0, 2)}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-sm text-slate-900">{review.user.name}</p>
                                            <p className="text-xs text-slate-500">{formatDistanceToNow(new Date(review.created_at), { addSuffix: true })}</p>
                                        </div>
                                    </div>
                                    <div className="flex text-yellow-400">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'fill-current' : 'text-gray-300'}`} />
                                        ))}
                                    </div>
                                </div>
                                <p className="text-slate-700 text-sm">{review.comment}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
