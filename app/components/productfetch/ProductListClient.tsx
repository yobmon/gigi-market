'use client'
import { Cartstore } from '@/lib/store'
import { useQuery } from '@tanstack/react-query'
import { fetchproduct } from '@/lib/api/fetchclient'
import type { Product } from '@/lib/api/fetchclient'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import {Heart} from 'lucide-react'
import { ShoppingCart } from 'lucide-react';
import Link from 'next/link'

import { CirclePlus } from 'lucide-react';

export default function ProductListClient({
  categoryId,
}: {
  categoryId?: string
}) {
    const addtoCart = Cartstore((state) => state.addtoCart);


  const { data: products, isLoading, error } = useQuery<Product[]>({
    queryKey: ['products', categoryId], 
    queryFn: () => fetchproduct(categoryId),
  })

  if (isLoading) return <p>Loading...</p>
  if (error) return <p>Error loading products</p>

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {products?.map((product) => (
        <div
          key={product.product_id}
          className="border rounded-lg shadow-sm p-4"
        >
          {product.images?.length > 0 && (
            <div className="relative w-full h-48 mb-3 overflow-hidden rounded">
              <Image
                src={product.images[0].image_url}
                alt={product.title}
                fill
                className="object-cover"
              />
            </div>
          )}

          <h2 className="font-semibold text-lg">{product.title}</h2>
          <p className="text-sm text-gray-600">{product.description}</p>

          <div className="mt-2 text-sm">
            <p><strong>Price:</strong> ${product.price}</p>
            <p><strong>Category:</strong> {product.category.name}</p>
            <p><strong>Seller:</strong> {product.user.name}</p>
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
      ))}
    </div>
  )
}
