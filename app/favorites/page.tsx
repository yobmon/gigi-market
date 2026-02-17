"use client"

import { Favoritesstore } from '@/lib/store'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Image from 'next/image'
import Link from 'next/link'
import { Heart, ShoppingCart, Package, ArrowLeft, Trash2 } from 'lucide-react'
import { Cartstore } from '@/lib/store'

export default function FavoritesPage() {
    const favoriteItems = Favoritesstore((state) => state.favoriteItems)
    const removeFromFavorites = Favoritesstore((state) => state.removeFromFavorites)
    const addtoCart = Cartstore((state) => state.addtoCart)

    const handleRemove = (product: any) => {
        if (confirm(`Remove ${product.title} from favorites?`)) {
            removeFromFavorites(product)
        }
    }

    const handleAddToCart = (product: any) => {
        addtoCart(product)
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <Link href="/dashboard/product">
                                <Button variant="ghost" size="sm" className="gap-2">
                                    <ArrowLeft className="w-4 h-4" />
                                    Back to Products
                                </Button>
                            </Link>
                        </div>
                        <h1 className="text-4xl font-bold text-slate-900">
                            My Favorites
                        </h1>
                        <p className="text-slate-600 mt-2">
                            {favoriteItems.length} {favoriteItems.length === 1 ? 'item' : 'items'} saved
                        </p>
                    </div>
                </div>

                {/* Favorites Grid */}
                {favoriteItems.length === 0 ? (
                    <Card className="border-2 border-dashed">
                        <CardContent className="flex flex-col items-center justify-center py-20">
                            <Heart className="w-16 h-16 text-gray-300 mb-4" />
                            <h3 className="text-xl font-semibold mb-2">No favorites yet</h3>
                            <p className="text-gray-600 mb-6">Start adding products you love!</p>
                            <Link href="/dashboard/product">
                                <Button className="gap-2">
                                    <Package className="w-4 h-4" />
                                    Browse Products
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {favoriteItems.map((product) => {
                            const avg = product.reviews && product.reviews.length > 0
                                ? Math.round((product.reviews.reduce((s: number, r: any) => s + r.rating, 0) / product.reviews.length) * 10) / 10
                                : null

                            return (
                                <Card key={product.product_id} className="hover:shadow-xl transition-all group">
                                    <CardHeader className="p-0 relative">
                                        {product.images?.length > 0 ? (
                                            <div className="relative w-full h-48 bg-gray-100 rounded-t-lg overflow-hidden">
                                                <Image
                                                    src={product.images[0].image_url}
                                                    alt={product.title}
                                                    fill
                                                    className="object-cover group-hover:scale-105 transition-transform"
                                                />
                                                <div className="absolute top-2 right-2">
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        className="gap-1 h-8"
                                                        onClick={() => handleRemove(product)}
                                                    >
                                                        <Trash2 className="w-3 h-3" />
                                                        Remove
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="w-full h-48 bg-gradient-to-br from-gray-200 to-gray-300 rounded-t-lg flex items-center justify-center">
                                                <Package className="w-16 h-16 text-gray-400" />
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

                                        <div className="flex items-center justify-between">
                                            <div className="text-2xl font-bold text-green-600">
                                                ${product.price.toFixed(2)}
                                            </div>
                                            {avg && (
                                                <div className="flex items-center gap-1 text-sm">
                                                    <span className="text-yellow-500">★</span>
                                                    <span className="font-semibold">{avg}</span>
                                                    <span className="text-gray-500">({product.reviews.length})</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <Badge variant="outline">{product.category.name}</Badge>
                                            {product.user?.name && (
                                                <span className="text-xs">by {product.user.name}</span>
                                            )}
                                        </div>

                                        <div className="pt-3 border-t flex gap-2">
                                            <Button
                                                onClick={() => handleAddToCart(product)}
                                                className="flex-1 gap-2"
                                            >
                                                <ShoppingCart className="w-4 h-4" />
                                                Add to Cart
                                            </Button>
                                            <Link href={`/dashboard/product/details/${product.product_id}`} className="flex-1">
                                                <Button variant="outline" className="w-full">
                                                    View Details
                                                </Button>
                                            </Link>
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
