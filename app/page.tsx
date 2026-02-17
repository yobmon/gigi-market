"use client";

import Image from "next/image";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
type Product = {
  id: string;
  name: string;
  price: string;
  tag?: string;
  desc?: string;
};

const sampleProducts: Product[] = [
  { id: "1", name: "Recycled Tote Bag", price: "$24", tag: "Eco" },
  { id: "2", name: "Bamboo Tableware Set", price: "$39", tag: "Best Seller" },
  { id: "3", name: "Organic Cotton Shirt", price: "$29", tag: "New" },
  { id: "4", name: "Solar Lantern", price: "$54", tag: "Popular" },
];

function Avatar({ initials = "GC", size = 56 }: { initials?: string; size?: number }) {
  const bg = "linear-gradient(135deg, #111827 0%, #374151 100%)";
  return (
    <div
      style={{ background: bg }}
      className={`rounded-full inline-flex items-center justify-center text-white font-semibold`}
      aria-hidden
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" xmlns="http://www.w3.org/2000/svg" className="rounded-full">
        <rect width={size} height={size} rx={Math.round(size / 6)} fill="url(#g)" />
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#111827" />
            <stop offset="1" stopColor="#4B5563" />
          </linearGradient>
        </defs>
        <text x="50%" y="54%" textAnchor="middle" fill="white" fontSize={Math.round(size / 2.8)} fontFamily="monospace" dominantBaseline="middle">
          {initials}
        </text>
      </svg>
    </div>
  );
}

export default function Home() {


  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [email, setEmail] = React.useState("");

  function handleNewsletter(e: React.FormEvent) {
    e.preventDefault();
    // placeholder - later wire to API
    console.log("subscribe:", email);
    alert(`Thanks — subscribed ${email}`);
    setEmail("");
  }

  return (
    <main className="min-h-screen bg-white text-black antialiased">
      <header className="container mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-md border border-black/10 bg-black text-white font-bold px-3 py-2">GM</div>
          <span className="font-semibold text-lg">GiGi Market</span>
        </div>

        <nav className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard/product")}>Explore</Button>
          <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard/product")}>Sell</Button>
          <Button variant="outline" size="sm" onClick={() => router.push("/login")}>Sign in</Button>
        </nav>
      </header>
      <section className="relative bg-gradient-to-br from-white to-neutral-100">
        <div className="container mx-auto px-6 py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="mb-4">NEW</Badge>
              <h1 className="text-5xl md:text-6xl font-extrabold leading-tight">
                Welcome to GiGi Market — Your Premium Shopping Destination
              </h1>
              <p className="mt-6 text-lg text-muted-foreground max-w-2xl">
                Discover thoughtfully sourced products. Post and sell with ease — we make online shopping beautiful and simple.
              </p>

              <div className="mt-8 flex gap-4 flex-wrap">
                <Button size="lg">Explore products</Button>
                <Button variant="outline" size="lg">Start Selling</Button>
              </div>

              <div className="mt-10 flex items-center gap-4">
                <Input
                  placeholder="Find eco products, e.g., 'solar lantern'"
                  className="max-w-md"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <Button>Search</Button>
              </div>

              <div className="mt-8 flex items-center gap-6">
                <div className="flex items-center gap-3">
                  <Avatar initials="GC" size={44} />
                  <div>
                    <div className="font-semibold">Built with GitHub Copilot</div>
                    <div className="text-sm text-muted-foreground">AI-assisted design & implementation</div>
                  </div>
                </div>

                <div className="flex gap-4 text-sm text-muted-foreground">
                  <div>Free returns • Secure payments • Eco-friendly verified</div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <div className="w-full max-w-2xl rounded-3xl border border-black/6 bg-black text-white p-8 shadow-2xl">
                <div className="h-72 w-full rounded-2xl bg-gradient-to-br from-neutral-800 to-neutral-900 flex items-center justify-center">
                  <svg width="240" height="240" viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="240" height="240" rx="32" fill="white" fillOpacity="0.05" />
                    <path d="M60 180L180 60" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M60 120L120 60" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className="mt-6">
                  <h3 className="font-semibold text-lg">Handpicked Collections</h3>
                  <p className="text-sm text-muted-foreground mt-1">Curated by experts — sustainable choices spotlighted for you.</p>
                  <div className="mt-4 flex gap-2">
                    <Button variant="ghost">View collection</Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-6 py-16">
        <h2 className="text-3xl font-semibold mb-6">Explore categories</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {[
            { name: "Home", subtitle: "Décor & essentials" },
            { name: "Fashion", subtitle: "Organic materials" },
            { name: "Outdoors", subtitle: "Solar & gear" },
            { name: "Kitchen", subtitle: "Zero waste" },
          ].map((c) => (
            <div key={c.name} className="rounded-lg border p-6 flex flex-col gap-3 hover:shadow-md transition">
              <div className="h-24 w-full rounded-md bg-zinc-100 flex items-center justify-center font-medium">{c.name}</div>
              <div className="text-sm text-muted-foreground">{c.subtitle}</div>
              <div className="mt-auto">
                <Button variant="ghost" size="sm">Shop</Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-neutral-50 py-12">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-semibold mb-6">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-lg border p-6">
              <div className="font-semibold">1. Post</div>
              <p className="text-sm text-muted-foreground mt-2">Create a listing with images, price and description in minutes.</p>
            </div>
            <div className="rounded-lg border p-6">
              <div className="font-semibold">2. Connect</div>
              <p className="text-sm text-muted-foreground mt-2">Message buyers, answer questions, and build trust with reviews.</p>
            </div>
            <div className="rounded-lg border p-6">
              <div className="font-semibold">3. Ship & Earn</div>
              <p className="text-sm text-muted-foreground mt-2">Ship with tracking and receive secure payouts quickly.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container mx-auto px-6 py-16">
        <h2 className="text-3xl font-semibold mb-6">What people say</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: "Asha", job: "Maker", quote: "Selling here helped me reach customers who care about sustainable goods." },
            { name: "Leo", job: "Buyer", quote: "Great curation and I love the checkout flow — simple yet fast." },
            { name: "Maya", job: "Shop owner", quote: "I can post products quickly and manage orders easily." },
          ].map((t) => (
            <blockquote key={t.name} className="rounded-lg border p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-full bg-zinc-900 text-white w-12 h-12 flex items-center justify-center font-medium">{t.name[0]}</div>
                <div>
                  <div className="font-semibold">{t.name}</div>
                  <div className="text-sm text-muted-foreground">{t.job}</div>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">“{t.quote}”</p>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Product Grid */}
      <section className="container mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold">Popular products</h2>
          <Button variant="ghost">See all</Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {sampleProducts.map((p) => (
            <article key={p.id} className="rounded-lg border p-4 flex flex-col gap-3">
              <div className="h-36 w-full rounded-md bg-zinc-100 flex items-center justify-center">
                <div className="h-20 w-20 rounded-lg bg-black/80 text-white flex items-center justify-center text-sm font-medium">Img</div>
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-medium">{p.name}</h3>
                  {p.tag && <Badge>{p.tag}</Badge>}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{p.desc ?? "Handmade, sustainably sourced"}</p>
              </div>

              <div className="flex items-center justify-between mt-4">
                <div className="font-semibold">{p.price}</div>
                <Button size="sm">Buy</Button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-black text-white py-12">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-semibold">Stay updated</h3>
            <p className="text-sm text-neutral-300 mt-2">Get exclusive drops, discounts and seller tips in your inbox.</p>
          </div>

          <form onSubmit={handleNewsletter} className="flex gap-3 w-full max-w-lg">
            <Input
              type="email"
              placeholder="Your email"
              className="bg-white text-black"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button type="submit">Subscribe</Button>
          </form>
        </div>
      </section>

      <footer className="border-t mt-12 py-8">
        <div className="container mx-auto px-6 text-sm text-muted-foreground flex items-center justify-between">
          <div>© {new Date().getFullYear()} GiGi Market — Built with care</div>
          <div className="flex gap-4">
            <Button variant="ghost" size="sm">Privacy</Button>
            <Button variant="ghost" size="sm">Terms</Button>
          </div>
        </div>
      </footer>
    </main>
  );
}
