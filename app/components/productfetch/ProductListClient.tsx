"use client"
import { useState, useMemo } from 'react'
import { Cartstore, Favoritesstore } from '@/lib/store'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchproduct } from '@/lib/api/fetchclient'
import type { Product } from '@/lib/api/fetchclient'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Heart, Star, MessageSquare } from 'lucide-react'
import { ShoppingCart } from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { useSearchParams, useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'
import { AlertCircle } from 'lucide-react'

export default function ProductListClient({
  categoryId,
}: {
  categoryId?: string
}) {
  const addtoCart = Cartstore((state) => state.addtoCart)
  const toggleFavorite = Favoritesstore((state) => state.toggleFavorite)
  const isFavorite = Favoritesstore((state) => state.isFavorite)
  const searchParams = useSearchParams()
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const searchQuery = searchParams.get('search') || ''

  const [openFormFor, setOpenFormFor] = useState<number | null>(null)
  const [ratingMap, setRatingMap] = useState<Record<number, number>>({})
  const [commentMap, setCommentMap] = useState<Record<number, string>>({})
  const [submittingMap, setSubmittingMap] = useState<Record<number, boolean>>({})
  const [expandedMap, setExpandedMap] = useState<Record<number, boolean>>({})
  const [reviewsOpenMap, setReviewsOpenMap] = useState<Record<number, boolean>>({})
  const [authError, setAuthError] = useState<string | null>(null)

  function Stars({ value, size = 14 }: { value: number, size?: number }) {
    return (
      <div className="flex items-center" aria-hidden>
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} style={{ fontSize: size }} className={`${i < value ? 'text-yellow-500' : 'text-gray-300'}`}>
            {i < value ? '★' : '☆'}
          </span>
        ))}
      </div>
    )
  }

  const { data: products, isLoading, error } = useQuery<Product[]>({
    queryKey: ['products', categoryId],
    queryFn: () => fetchproduct(categoryId),
  })

  const queryClient = useQueryClient()

  // Filter products based on search query
  const filteredProducts = useMemo(() => {
    if (!products) return []
    if (!searchQuery.trim()) return products

    const query = searchQuery.toLowerCase()
    return products.filter((product) => {
      return (
        product.title.toLowerCase().includes(query) ||
        product.description?.toLowerCase().includes(query) ||
        product.category.name.toLowerCase().includes(query)
      )
    })
  }, [products, searchQuery])

  if (isLoading) return <p className="text-center py-8">Loading...</p>
  if (error) return <p className="text-center py-8 text-red-500">Error loading products</p>

  return (
    <div>
      {searchQuery && (
        <div className="mb-4 text-sm text-gray-600">
          {filteredProducts.length} result(s) for "{searchQuery}"
        </div>
      )}

      {filteredProducts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-lg font-semibold text-gray-700">No products found</p>
          <p className="text-sm text-gray-500 mt-2">
            {searchQuery ? `Try a different search term` : 'No products available'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const avg = product.reviews && product.reviews.length > 0
              ? Math.round((product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length) * 10) / 10
              : null

            return (
              <div key={product.product_id} className="border rounded-lg shadow-sm p-4 bg-white">
                {product.images?.length > 0 && (
                  <Link href={`/dashboard/product/details/${product.product_id}`} className="block relative w-full h-48 mb-3 overflow-hidden rounded cursor-pointer">
                    <Image src={product.images[0].image_url} alt={product.title} fill className="object-cover hover:scale-105 transition-transform" />
                  </Link>
                )}

                <div className="flex justify-between items-start">
                  <div>
                    <Link href={`/dashboard/product/details/${product.product_id}`} className="hover:underline">
                      <h2 className="font-semibold text-lg">{product.title}</h2>
                    </Link>
                    <p className="text-sm text-gray-600">{product.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">${product.price}</p>
                    <p className="text-sm text-gray-500">{product.category.name}</p>
                  </div>
                </div>

                <div className="mt-2 text-sm text-gray-700">
                  <p><strong>Seller:</strong> {product.user?.name ?? 'Unknown'}</p>
                </div>

                {/* Reviews compact */}
                <div className="mt-3 border-t pt-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-yellow-500">
                        <Star /> <span className="font-semibold">{avg ?? '—'}</span>
                      </div>
                      <div className="text-sm text-gray-500">{product.reviews.length} review(s)</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={() => {
                        if (!session) {
                          setAuthError("Please sign in to add a review");
                          setTimeout(() => setAuthError(null), 3000);
                          return;
                        }
                        setOpenFormFor(openFormFor === product.product_id ? null : product.product_id);
                      }}>
                        <MessageSquare className="mr-2" /> Add
                      </Button>
                    </div>
                  </div>

                  {product.reviews.length > 0 && (
                    <div className="mt-3">
                      {product.reviews.slice(0, 1).map((r) => {
                        const name = r.user?.name ?? (r.user?.id ? `User ${r.user.id.slice(0, 6)}` : 'Unknown')
                        const initials = r.user?.name ? r.user.name.split(' ').map(n => n[0]).slice(0, 2).join('') : (r.user?.id ? r.user.id.slice(0, 2).toUpperCase() : '')
                        const isExpanded = !!expandedMap[r.review_id]
                        const comment = r.comment ?? ''
                        const short = comment.length > 140 ? comment.slice(0, 140) + '...' : comment
                        return (
                          <div key={r.review_id} className="flex items-start gap-3">
                            <div className="flex-shrink-0 w-12 text-yellow-500">
                              <div className="text-sm font-semibold">{r.rating}</div>
                              <Stars value={r.rating} size={14} />
                            </div>

                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium text-gray-700">{initials}</div>
                                  <div className="text-sm font-semibold">{name}</div>
                                </div>
                                <div className="text-xs text-gray-400">{formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}</div>
                              </div>
                              {comment ? (
                                <div className="mt-1">
                                  <div className="text-sm text-gray-700">
                                    {isExpanded ? comment : short}
                                    {comment.length > 140 && (
                                      <button onClick={() => setExpandedMap(prev => ({ ...prev, [r.review_id]: !prev[r.review_id] }))} className="text-xs text-blue-600 ml-2">
                                        {isExpanded ? 'Show less' : 'See more'}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ) : null}
                            </div>
                          </div>
                        )
                      })}

                      {/* See all reviews button -> popout panel */}
                      {product.reviews.length > 1 && (
                        <div className="mt-2">
                          <button onClick={() => setReviewsOpenMap(prev => ({ ...prev, [product.product_id]: !prev[product.product_id] }))} className="text-sm text-blue-600">
                            {reviewsOpenMap[product.product_id] ? 'Hide reviews' : `See all ${product.reviews.length} reviews`}
                          </button>
                          {reviewsOpenMap[product.product_id] && (
                            <div className="mt-2 p-3 bg-white border rounded shadow max-h-64 overflow-auto">
                              {product.reviews.map((ra) => {
                                const rname = ra.user?.name ?? (ra.user?.id ? `User ${ra.user.id.slice(0, 6)}` : 'Unknown')
                                const rinitials = ra.user?.name ? ra.user.name.split(' ').map(n => n[0]).slice(0, 2).join('') : (ra.user?.id ? ra.user.id.slice(0, 2).toUpperCase() : '')
                                const risExpanded = !!expandedMap[ra.review_id]
                                const rcomment = ra.comment ?? ''
                                const rshort = rcomment.length > 300 ? rcomment.slice(0, 300) + '...' : rcomment
                                return (
                                  <div key={ra.review_id} className="flex items-start gap-3 py-2 border-b last:border-b-0">
                                    <div className="flex-shrink-0 w-12 text-yellow-500">
                                      <div className="text-sm font-semibold">{ra.rating}</div>
                                      <Stars value={ra.rating} size={14} />
                                    </div>
                                    <div className="flex-1">
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium text-gray-700">{rinitials}</div>
                                          <div className="text-sm font-semibold">{rname}</div>
                                        </div>
                                        <div className="text-xs text-gray-400">{formatDistanceToNow(new Date(ra.created_at), { addSuffix: true })}</div>
                                      </div>
                                      {rcomment ? (
                                        <div className="mt-1 text-sm text-gray-700">
                                          {risExpanded ? rcomment : rshort}
                                          {rcomment.length > 300 && (
                                            <button onClick={() => setExpandedMap(prev => ({ ...prev, [ra.review_id]: !prev[ra.review_id] }))} className="text-xs text-blue-600 ml-2">
                                              {risExpanded ? 'Show less' : 'See more'}
                                            </button>
                                          )}
                                        </div>
                                      ) : null}
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  {openFormFor === product.product_id && (
                    <div className="mt-3">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="text-sm">Your rating:</div>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => {
                            const val = i + 1
                            return (
                              <button key={i} type="button" onClick={() => setRatingMap(prev => ({ ...prev, [product.product_id]: val }))} className={`p-1 rounded ${(ratingMap[product.product_id] ?? 0) >= val ? 'text-yellow-500' : 'text-gray-300'}`}>
                                <Star />
                              </button>
                            )
                          })}
                        </div>
                      </div>
                      <textarea value={commentMap[product.product_id] ?? ''} onChange={(e) => setCommentMap(prev => ({ ...prev, [product.product_id]: e.target.value }))} placeholder="Write a short comment..." className="w-full border rounded p-2 mb-2" rows={3}></textarea>
                      <div className="flex items-center gap-2">
                        <Button onClick={async () => {
                          const rating = ratingMap[product.product_id] ?? 5
                          const comment = commentMap[product.product_id] ?? ''
                          setSubmittingMap(prev => ({ ...prev, [product.product_id]: true }))
                          try {
                            const res = await fetch(`/api/review/post`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ product_id: product.product_id, rating, comment }),
                            })
                            if (res.status === 401) {
                              setAuthError('Please sign in to submit a review');
                              setSubmittingMap(prev => ({ ...prev, [product.product_id]: false }));
                              return
                            }

                            const json = await res.json().catch(() => null)
                            if (!res.ok) {
                              const msg = json?.error ?? 'Failed to submit review'
                              throw new Error(msg)
                            }

                            const review = json?.review
                            if (review) {
                              // update cached product list to include/update this review
                              try {
                                queryClient.setQueryData<Product[] | undefined>(['products', categoryId], (old) => {
                                  if (!old) return old
                                  return old.map(p => {
                                    if (p.product_id !== product.product_id) return p
                                    const existingIndex = p.reviews.findIndex(r => r.user?.id === review.user?.id)
                                    let newReviews = [...p.reviews]
                                    if (existingIndex >= 0) {
                                      newReviews[existingIndex] = review
                                    } else {
                                      newReviews = [review, ...newReviews]
                                    }
                                    return { ...p, reviews: newReviews }
                                  })
                                })
                              } catch (e) {
                                // fallback: invalidate
                                try { queryClient.invalidateQueries({ queryKey: ['products', categoryId] }) } catch (_) { }
                              }
                            } else {
                              try { queryClient.invalidateQueries({ queryKey: ['products', categoryId] }) } catch (_) { }
                            }

                            setOpenFormFor(null)
                            setCommentMap(prev => ({ ...prev, [product.product_id]: '' }))
                            setRatingMap(prev => ({ ...prev, [product.product_id]: 0 }))
                            alert('Review submitted')
                          } catch (err: any) {
                            console.error(err)
                            alert(err?.message ?? 'Error submitting review')
                          } finally {
                            setSubmittingMap(prev => ({ ...prev, [product.product_id]: false }))
                          }
                        }}>
                          {submittingMap[product.product_id] ? 'Submitting...' : 'Submit'}
                        </Button>
                        <Button variant="outline" onClick={() => { setOpenFormFor(null); setCommentMap(prev => ({ ...prev, [product.product_id]: '' })); setRatingMap(prev => ({ ...prev, [product.product_id]: 0 })) }}>Cancel</Button>
                      </div>
                    </div>
                  )}
                </div>

                <div className='flex flex-col mt-4 gap-2'>
                  {authError && (
                    <div className="flex items-center gap-2 p-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded animate-in fade-in slide-in-from-top-1">
                      <AlertCircle className="h-3 w-3" />
                      <span>{authError}</span>
                      <button onClick={() => router.push('/login')} className="ml-auto font-bold underline">Login</button>
                    </div>
                  )}
                  <Button className="w-full" onClick={() => {
                    if (!session) {
                      setAuthError("Please sign in to add items to cart");
                      setTimeout(() => setAuthError(null), 3000);
                      return;
                    }
                    addtoCart(product)
                  }}>
                    <ShoppingCart className="mr-2" />
                    Add to Cart
                  </Button>

                  <Button
                    variant="outline"
                    className={`w-full transition-colors ${isFavorite(product.product_id)
                      ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'
                      : 'bg-white text-black hover:bg-gray-50'
                      }`}
                    onClick={() => toggleFavorite(product)}
                  >
                    <Heart
                      className={`mr-2 ${isFavorite(product.product_id) ? 'fill-red-600' : ''
                        }`}
                    />
                    {isFavorite(product.product_id) ? 'Remove from Favorites' : 'Add to Favorites'}
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
