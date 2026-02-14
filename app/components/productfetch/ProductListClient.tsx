"use client"
import { useState } from 'react'
import { Cartstore } from '@/lib/store'
import { useQuery } from '@tanstack/react-query'
import { fetchproduct } from '@/lib/api/fetchclient'
import type { Product } from '@/lib/api/fetchclient'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import {Heart, Star, MessageSquare} from 'lucide-react'
import { ShoppingCart } from 'lucide-react';
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'

export default function ProductListClient({
  categoryId,
}: {
  categoryId?: string
}) {
    const addtoCart = Cartstore((state) => state.addtoCart);

  const [openFormFor, setOpenFormFor] = useState<number | null>(null)
  const [ratingMap, setRatingMap] = useState<Record<number, number>>({})
  const [commentMap, setCommentMap] = useState<Record<number, string>>({})

  const { data: products, isLoading, error } = useQuery<Product[]>({
    queryKey: ['products', categoryId], 
    queryFn: () => fetchproduct(categoryId),
  })

  if (isLoading) return <p>Loading...</p>
  if (error) return <p>Error loading products</p>

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {products?.map((product) => {
        const avg = product.reviews && product.reviews.length > 0
          ? Math.round((product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length) * 10) / 10
          : null

        return (
          <div key={product.product_id} className="border rounded-lg shadow-sm p-4 bg-white">
            {product.images?.length > 0 && (
              <div className="relative w-full h-48 mb-3 overflow-hidden rounded">
                <Image src={product.images[0].image_url} alt={product.title} fill className="object-cover" />
              </div>
            )}

            <div className="flex justify-between items-start">
              <div>
                <h2 className="font-semibold text-lg">{product.title}</h2>
                <p className="text-sm text-gray-600">{product.description}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-lg">${product.price}</p>
                <p className="text-sm text-gray-500">{product.category.name}</p>
              </div>
            </div>

            <div className="mt-2 text-sm text-gray-700">
              <p><strong>Seller:</strong> {product.user.name}</p>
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
                  <Link href={`/product/${product.product_id}`} className="text-sm text-slate-600 underline">View</Link>
                  <Button variant="ghost" size="sm" onClick={() => setOpenFormFor(openFormFor === product.product_id ? null : product.product_id)}>
                    <MessageSquare className="mr-2" /> Add
                  </Button>
                </div>
              </div>

              {product.reviews.length > 0 && (
                <div className="mt-3 space-y-2">
                  {product.reviews.slice(0,2).map((r) => (
                    <div key={r.review_id} className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium text-gray-700">
                        {r.user?.name?.split(' ').map(n=>n[0]).slice(0,2).join('')}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div className="text-sm font-semibold">{r.user.name}</div>
                          <div className="text-xs text-gray-400">{formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}</div>
                        </div>
                        <div className="text-sm text-yellow-500 mt-1">{Array.from({length: r.rating}).map((_,i)=>(<Star key={i} size={12}/>))}</div>
                        {r.comment && <div className="text-sm text-gray-700 mt-1">{r.comment}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Inline add comment form */}
              {openFormFor === product.product_id && (
                <div className="mt-3">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="text-sm">Your rating:</div>
                    <div className="flex items-center gap-1">
                      {Array.from({length:5}).map((_,i)=>{
                        const val = i+1
                        return (
                          <button key={i} type="button" onClick={()=>setRatingMap(prev=>({ ...prev, [product.product_id]: val }))} className={`p-1 rounded ${ (ratingMap[product.product_id] ?? 0) >= val ? 'text-yellow-500':'text-gray-300'}`}>
                            <Star />
                          </button>
                        )
                      })}
                    </div>
                  </div>
                  <textarea value={commentMap[product.product_id] ?? ''} onChange={(e)=>setCommentMap(prev=>({ ...prev, [product.product_id]: e.target.value }))} placeholder="Write a short comment..." className="w-full border rounded p-2 mb-2" rows={3}></textarea>
                  <div className="flex items-center gap-2">
                    <Button onClick={async ()=>{
                      const rating = ratingMap[product.product_id] ?? 5
                      const comment = commentMap[product.product_id] ?? ''
                      try{
                        const res = await fetch(`/api/product_posts/${product.product_id}/reviews`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ rating, comment, user_id: null }),
                        })
                        if (res.status === 401) { alert('Please sign in to submit a review'); return }
                        if (!res.ok) throw new Error('Failed')
                        // naive update: reload page fragment by re-fetching via location reload of list page or simply close form
                        setOpenFormFor(null)
                        setCommentMap(prev=>({ ...prev, [product.product_id]: '' }))
                        setRatingMap(prev=>({ ...prev, [product.product_id]: 0 }))
                        // Ideally call query invalidation — but keeping this file self-contained per request
                        alert('Review submitted — refresh to see it')
                      } catch (err) {
                        console.error(err)
                        alert('Error submitting review')
                      }
                    }}>Submit</Button>
                    <Button variant="outline" onClick={()=>{ setOpenFormFor(null); setCommentMap(prev=>({ ...prev, [product.product_id]: '' })); setRatingMap(prev=>({ ...prev, [product.product_id]: 0 })) }}>Cancel</Button>
                  </div>
                </div>
              )}
            </div>

            <div className='flex flex-col mt-4'>
              <Button className="mt-4  w-full" onClick={() => addtoCart(product)}>
               <ShoppingCart className="mr-2"/>
                 add to cart</Button>
              <Button variant="outline" className="mt-2  bg-white text-black w-full">
                <Heart className="mr-2"/>
                add to favorite</Button>

            </div>
          </div>
        )
      })}
    </div>
  )
}
