"use client"

import { useEffect, Suspense } from 'react'
import { Cartstore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { CheckCircle, ArrowRight, Loader2 } from 'lucide-react'
import { useSearchParams } from 'next/navigation'

function SuccessContent() {
    const clearCart = Cartstore((state) => state.clearCart)
    const searchParams = useSearchParams()
    const sessionId = searchParams.get('session_id')

    useEffect(() => {
        if (sessionId) {
            clearCart()

            // Confirm payment with backend to update order status
            fetch('/api/checkout/confirm', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ session_id: sessionId })
            }).then(res => res.json())
                .then(data => {
                    if (data.updatedCount) {
                        console.log('Payment confirmed and order updated!');
                    }
                })
                .catch(err => console.error('Error confirming payment:', err));
        }
    }, [sessionId, clearCart])

    return (
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
                <CheckCircle className="h-10 w-10 text-green-600" />
            </div>

            <h1 className="mt-6 text-2xl font-bold text-gray-900">Payment Successful!</h1>
            <p className="mt-2 text-gray-600">
                Thank you for your purchase. Your order has been confirmed.
            </p>

            {sessionId && (
                <p className="mt-4 text-xs text-gray-400 font-mono break-all">
                    Session ID: {sessionId}
                </p>
            )}

            <div className="mt-8 space-y-3">
                <Link href="/dashboard/product">
                    <Button className="w-full gap-2 bg-slate-900 hover:bg-slate-800">
                        Continue Shopping
                        <ArrowRight className="h-4 w-4" />
                    </Button>
                </Link>

                <Link href="/orders">
                    <Button variant="outline" className="w-full">
                        View My Orders
                    </Button>
                </Link>
            </div>
        </div>
    )
}

export default function SuccessPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <Suspense fallback={
                <div className="flex flex-col items-center">
                    <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                    <p className="mt-2 text-gray-500">Verifying payment...</p>
                </div>
            }>
                <SuccessContent />
            </Suspense>
        </div>
    )
}
