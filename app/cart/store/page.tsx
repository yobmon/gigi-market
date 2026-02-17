
"use client";
import React, { useEffect, useState } from "react";
import { Cartstore } from "@/lib/store";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import Link from "next/dist/client/link";
export default function Cartlist() {
  const cart = Cartstore((s) => s.cartItems);
  const removeFromCart = Cartstore((s) => s.removeFromCart);

  const [quantities, setQuantities] = useState<Record<number, number>>({});

  // Initialize quantities only when new items are added to cart
  useEffect(() => {
    const init: Record<number, number> = {};
    cart?.forEach((p) => {
      // Preserve existing quantity or default to 1
      init[p.product_id] = quantities[p.product_id] ?? 1;
    });
    setQuantities(init);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart?.length]); // Only re-run when cart length changes

  function changeQty(product_id: number, delta: number) {
    setQuantities((q) => ({ ...q, [product_id]: Math.max(1, (q[product_id] ?? 1) + delta) }));
  }

  // Calculate totals with proper rounding to avoid floating-point errors
  const subtotal = cart?.reduce((sum, p) => {
    const qty = quantities[p.product_id] ?? 1;
    const itemTotal = p.price * qty;
    return sum + itemTotal;
  }, 0) ?? 0;

  const shipping = subtotal > 100 || subtotal === 0 ? 0 : 5;
  const tax = Math.round(subtotal * 0.08 * 100) / 100; // Round to 2 decimal places
  const total = Math.round((subtotal + shipping + tax) * 100) / 100; // Round to 2 decimal places

  function handleRemove(productId: number) {
    const item = cart.find((c) => c.product_id === productId);
    if (!item) return;
    if (confirm(`Remove ${item.title} from cart?`)) removeFromCart(item);
  }

  function handleClear() {
    if (!cart?.length) return;
    if (confirm("Clear all items from cart?")) cart.forEach((i) => removeFromCart(i));
  }

  const [loading, setLoading] = useState(false);

  async function handleCheckout() {
    if (!cart?.length) {
      alert("Your cart is empty.");
      return;
    }

    setLoading(true);

    try {
      // Prepare cart items with quantities for the backend
      const items = cart.map((item) => ({
        ...item,
        quantity: quantities[item.product_id] ?? 1,
      }));

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ items }),
      });

      const data = await res.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        console.error("Stripe error:", data.error);
        alert("Something went wrong with checkout. Please try again.");
        setLoading(false);
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Something went wrong with checkout. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="container mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-extrabold">Your Cart</h1>
        <div className="flex items-center gap-3">
          <Badge>{cart?.length ?? 0} items</Badge>
          <Button variant="ghost" size="sm" onClick={handleClear} disabled={!cart?.length}>
            Clear
          </Button>
        </div>
      </div>

      {cart?.length === 0 ? (
        <div className="rounded-lg border p-12 text-center">
          <h3 className="text-lg font-semibold">Your cart is empty</h3>
          <p className="mt-2 text-sm text-muted-foreground">Browse products and add items you love.</p>
          <div className="mt-6">
            <Button size="lg" asChild>
              <Link href="/dashboard/product">Continue shopping</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Items list */}
          <section className="lg:col-span-3 space-y-4">
            {cart.map((product) => (
              <article key={product.product_id} className="flex flex-col md:flex-row gap-4 items-start rounded-lg border p-4 hover:shadow-md transition">
                <div className="relative w-full md:w-48 h-44 rounded overflow-hidden bg-zinc-100 flex items-center justify-center">
                  {product.images?.[0]?.image_url ? (
                    <Image src={product.images[0].image_url} alt={product.title} fill className="object-cover" />
                  ) : (
                    <div className="h-24 w-24 rounded bg-black text-white flex items-center justify-center">Img</div>
                  )}
                </div>

                <div className="flex-1 flex flex-col justify-between w-full">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-semibold text-lg">{product.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{product.description}</p>
                        <div className="mt-2 text-sm">
                          <span className="font-medium">${product.price.toFixed(2)}</span>
                          <span className="ml-3 text-xs text-muted-foreground">• {product.category.name}</span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleRemove(product.product_id)}>Remove</Button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => changeQty(product.product_id, -1)}>-</Button>
                      <div className="px-3 py-1 border rounded text-sm">{quantities[product.product_id] ?? 1}</div>
                      <Button size="sm" variant="outline" onClick={() => changeQty(product.product_id, 1)}>+</Button>
                    </div>

                    <div className="text-sm md:text-base font-medium">Total: ${(product.price * (quantities[product.product_id] ?? 1)).toFixed(2)}</div>
                  </div>
                </div>
              </article>
            ))}
          </section>

          {/* Summary / Payment */}
          <aside className="lg:col-span-1 rounded-lg border p-6 h-fit">
            <h4 className="font-semibold text-lg">Order summary</h4>
            <p className="text-sm text-muted-foreground mt-1">Review and proceed to payment</p>

            <div className="mt-4">
              <div className="flex items-center justify-between text-sm">
                <div>Subtotal</div>
                <div className="font-medium">${subtotal.toFixed(2)}</div>
              </div>
              <div className="flex items-center justify-between text-sm mt-2">
                <div>Shipping</div>
                <div className="font-medium">${shipping.toFixed(2)}</div>
              </div>
              <div className="flex items-center justify-between text-sm mt-2">
                <div>Tax</div>
                <div className="font-medium">${tax.toFixed(2)}</div>
              </div>

              <Separator className="my-4" />

              <div className="flex items-center justify-between text-lg font-semibold">
                <div>Total</div>
                <div>${total.toFixed(2)}</div>
              </div>

              <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); handleCheckout(); }}>
                <Input placeholder="Name on card" required />
                <Input placeholder="Email" type="email" required />
                <div className="text-xs text-muted-foreground">We use secure payments (mocked in demo).</div>
                <div className="mt-3">
                  <Button type="submit" size="lg" className="w-full">Pay ${total.toFixed(2)}</Button>
                </div>
              </form>

              <div className="mt-4 text-center text-xs text-muted-foreground">Have a question? <Button variant="ghost" size="sm">Contact support</Button></div>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}