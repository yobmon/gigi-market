"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Truck, ShieldCheck, Star, ShoppingBag, ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-white text-slate-950 font-sans selection:bg-slate-200">


      <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">

          <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => router.push("/")}>
            <div className="relative h-10 w-10 overflow-hidden rounded-full border border-slate-200">
              <Image src="/gigi-logo.png" alt="GiGi Market Logo" fill className="object-cover" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">GiGi Market</span>
          </div>


          <nav className="hidden md:flex gap-8 items-center font-medium text-sm text-slate-600">
            <Link href="/dashboard/product" className="hover:text-slate-900 transition-colors">Shop</Link>
            <Link href="#collections" className="hover:text-slate-900 transition-colors">Collections</Link>
            <Link href="#about" className="hover:text-slate-900 transition-colors">About</Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.push("/login")} className="text-slate-600 hover:text-slate-900">
              Sign In
            </Button>
            <Button onClick={() => router.push("/dashboard/product")} className="rounded-full bg-slate-900 text-white hover:bg-slate-800 px-6 shadow-lg shadow-slate-200">
              Get Started
            </Button>
          </div>
        </div>
      </header>

      <section className="relative pt-12 pb-20 lg:pt-24 overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-16">


            <div className="flex-1 space-y-8 text-center lg:text-left z-10">
              <div className="inline-flex items-center px-3 py-1 rounded-full border border-slate-200 bg-slate-50 text-slate-600 text-xs font-medium uppercase tracking-wider mb-2">
                <span className="w-2 h-2 rounded-full bg-slate-900 mr-2 animate-pulse"></span>
                New Arrivals 2026
              </div>

              <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] text-slate-900">
                GiGi Market <br />
                <span className="text-slate-500">Elevate your Lifestyle.</span>
              </h1>

              <p className="text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-light">
                Curated essentials for the modern minimalist. From premium fashion to smart home decor, discover quality that speaks for itself.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-2">
                <Button onClick={() => router.push("/dashboard/product")} size="lg" className="rounded-full text-base px-8 h-14 bg-slate-900 text-white hover:bg-slate-800 shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1">
                  Start Shopping <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
                <Button variant="outline" size="lg" className="rounded-full text-base px-8 h-14 border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300 transition-all">
                  View Lookbook
                </Button>
              </div>

              <div className="pt-10 flex flex-wrap justify-center lg:justify-start gap-8 text-slate-500 text-sm font-medium border-t border-slate-100 mt-8">
                <div className="flex items-center gap-2"><Truck className="w-4 h-4 text-slate-900" /> Free Global Shipping</div>
                <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-slate-900" /> Secure Payment</div>
                <div className="flex items-center gap-2"><Star className="w-4 h-4 text-slate-900" /> 4.9/5 Customer Rating</div>
              </div>
            </div>

            {/* Hero Image */}
            <div className="flex-1 relative w-full h-[500px] lg:h-[700px] mr-0 lg:-mr-20">
              <div className="relative h-full w-full">
                {/* Decorative background circle */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-tr from-slate-100/50 to-transparent rounded-full blur-3xl -z-10"></div>

                <Image
                  src="/shopinggirl.png"
                  alt="Modern Shopping Experience"
                  fill
                  className="object-contain z-10 drop-shadow-2xl hover:scale-[1.02] transition-transform duration-700 ease-out"
                  priority
                />

                {/* Floating cards */}
                <div className="absolute top-20 right-10 lg:right-40 bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-white/50 animate-bounce delay-1000 duration-[3000ms]">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center"><ShoppingBag className="w-5 h-5 text-slate-800" /></div>
                    <div>
                      <p className="text-xs text-slate-500 font-medium">New Collection</p>
                      <p className="text-sm font-bold text-slate-900">Summer '26</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- FEATURED COLLECTIONS --- */}
      <section id="collections" className="py-24 bg-slate-50/50 border-t border-slate-100">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
            <div className="max-w-xl">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight text-slate-900">Curated Collections</h2>
              <p className="text-slate-600 text-lg font-light">Handpicked items designated to elevate every aspect of your daily lifestyle.</p>
            </div>
            <Button variant="link" className="text-slate-900 underline-offset-4 hover:underline hidden md:flex" onClick={() => router.push("/dashboard/product")}>
              View All Categories <ArrowUpRight className="ml-1 w-4 h-4" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 auto-rows-[300px]">

            {/* 1. Fashion - Large Card */}
            <div className="md:col-span-2 lg:col-span-2 md:row-span-2 relative group overflow-hidden rounded-[2rem] bg-white shadow-sm hover:shadow-xl transition-all duration-500 cursor-pointer">
              <Image src="/itemscoll1_cloth.png" alt="Fashion" fill className="object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-8 md:p-10 text-white">
                <h3 className="text-3xl font-bold mb-2 translate-y-2 group-hover:translate-y-0 transition-transform duration-500">Trendy Fashion</h3>
                <p className="opacity-90 mb-6 text-sm md:text-base font-light translate-y-2 group-hover:translate-y-0 transition-transform duration-500 delay-75">Upgrade your wardrobe with our latest sustainable picks.</p>
                <Button className="w-fit rounded-full bg-white text-black hover:bg-slate-100 border-none translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 delay-100">
                  Shop Fashion
                </Button>
              </div>
            </div>

            {/* 2. Beauty - Standard */}
            <div className="relative group overflow-hidden rounded-[2rem] bg-white shadow-sm hover:shadow-xl transition-all duration-500 cursor-pointer">
              <Image src="/itemcoll5_makeup.png" alt="Beauty" fill className="object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
              <div className="absolute bottom-6 left-6 right-6">
                <div className="bg-white/90 backdrop-blur-md p-5 rounded-2xl shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                  <h3 className="font-bold text-slate-900">Beauty & Glam</h3>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-slate-500 font-medium">Top Rated</span>
                    <div className="h-8 w-8 rounded-full bg-slate-900 flex items-center justify-center"><ArrowRight className="w-4 h-4 text-white" /></div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Home - Standard */}
            <div className="md:col-span-1 lg:col-span-1 border border-slate-100 relative group overflow-hidden rounded-[2rem] bg-white shadow-sm hover:shadow-xl transition-all duration-500 cursor-pointer flex flex-col items-center justify-center text-center p-6">
              <div className="relative w-full h-48 mb-4">
                <Image src="/itemscoll3_home.png" alt="Home" fill className="object-contain group-hover:scale-110 transition-transform duration-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Modern Home</h3>
              <p className="text-sm text-slate-500 mt-2 mb-4">Decor for every room</p>
              <Button variant="outline" size="sm" className="rounded-full border-slate-200 group-hover:bg-slate-900 group-hover:text-white transition-colors">Browse</Button>
            </div>

            {/* 4. Electronics - Standard */}
            <div className="relative group overflow-hidden rounded-[2rem] bg-slate-900 shadow-sm hover:shadow-xl transition-all duration-500 cursor-pointer">
              <Image src="/itemcoll7_electronics.png" alt="Tech" fill className="object-cover opacity-80 group-hover:opacity-60 transition-opacity duration-500" />
              <div className="absolute inset-0 flex flex-col justify-between p-8">
                <div className="self-end bg-white/10 backdrop-blur-md rounded-full px-3 py-1 text-xs font-medium text-white border border-white/20">Tech</div>
                <div className="text-white">
                  <h3 className="text-2xl font-bold mb-1">Electronics</h3>
                  <p className="text-slate-300 text-sm">Smart devices for you</p>
                </div>
              </div>
            </div>

            {/* 5. Furniture - Standard */}
            <div className="relative group overflow-hidden rounded-[2rem] bg-white shadow-sm hover:shadow-xl transition-all duration-500 cursor-pointer">
              <Image src="/itemscoll4_furniture.png" alt="Furniture" fill className="object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-8 text-white">
                <h3 className="font-bold text-xl mb-1">Furniture</h3>
                <span className="text-xs font-medium text-slate-300 uppercase tracking-widest">Minimalist</span>
              </div>
            </div>

          </div>

          <div className="mt-12 text-center md:hidden">
            <Button variant="outline" className="w-full rounded-full h-12 border-slate-300" onClick={() => router.push("/dashboard/product")}>
              View All Categories
            </Button>
          </div>
        </div>
      </section>

      {/* --- NEWSLETTER / FOOTER PREVIEW --- */}
      <section className="py-24 bg-white border-t border-slate-100">
        <div className="container mx-auto px-6 text-center max-w-2xl">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Join the GiGi Community</h2>
          <p className="text-slate-600 mb-8 font-light text-lg">Subscribe for exclusive drops, early access to sales, and curated style tips delivered to your inbox.</p>
          <div className="flex gap-2 max-w-sm mx-auto">
            <input type="email" placeholder="Enter your email" className="flex-1 h-12 px-5 rounded-full bg-slate-50 border border-slate-200 focus:outline-none focus:border-slate-400 transition-colors placeholder:text-slate-400 text-sm" />
            <Button className="h-12 rounded-full px-8 bg-slate-900 hover:bg-slate-800 text-white shadow-lg">Subscribe</Button>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-slate-950 text-slate-400 py-16">
        <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">

          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="h-8 w-8 rounded-full bg-white flex items-center justify-center font-bold text-slate-900 text-sm">G</div>
              <span className="text-xl font-bold text-white">GiGi Market</span>
            </div>
            <p className="max-w-xs text-sm leading-relaxed mb-6 text-slate-500">
              GiGi Market is your premier destination for high-quality, sustainable goods. We believe in style that doesn't compromise on ethics.
            </p>
            <div className="flex gap-4">
              {/* Social placeholders */}
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 cursor-pointer transition-colors text-white text-xs">IG</div>
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 cursor-pointer transition-colors text-white text-xs">TW</div>
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 cursor-pointer transition-colors text-white text-xs">FB</div>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-white mb-6">Shop</h4>
            <ul className="space-y-4 text-sm">
              <li className="hover:text-white cursor-pointer transition-colors">New Arrivals</li>
              <li className="hover:text-white cursor-pointer transition-colors">Bestsellers</li>
              <li className="hover:text-white cursor-pointer transition-colors">Fashion</li>
              <li className="hover:text-white cursor-pointer transition-colors">Home Decor</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-6">Company</h4>
            <ul className="space-y-4 text-sm">
              <li className="hover:text-white cursor-pointer transition-colors">About Us</li>
              <li className="hover:text-white cursor-pointer transition-colors">Careers</li>
              <li className="hover:text-white cursor-pointer transition-colors">Privacy Policy</li>
              <li className="hover:text-white cursor-pointer transition-colors">Terms of Service</li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-6 mt-16 pt-8 border-t border-white/5 text-center text-xs text-slate-600">
          &copy; {new Date().getFullYear()} GiGi Market. All rights reserved.
        </div>
      </footer>

    </div>
  );
}
