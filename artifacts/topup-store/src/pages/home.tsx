import { Link } from "wouter";
import { motion } from "framer-motion";
import { Zap, Shield, Clock, TrendingUp, Search } from "lucide-react";
import { useListProducts, useListCategories, useGetTransactionStats, getListProductsQueryKey, getListCategoriesQueryKey, getGetTransactionStatsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: products, isLoading: loadingProducts } = useListProducts(undefined, { query: { queryKey: getListProductsQueryKey() } });
  const { data: categories, isLoading: loadingCategories } = useListCategories({ query: { queryKey: getListCategoriesQueryKey() } });
  const { data: stats } = useGetTransactionStats({ query: { queryKey: getGetTransactionStatsQueryKey() } });

  const popularProducts = products?.filter((p) => p.isPopular).slice(0, 8);
  const mlProduct = products?.find(p => p.name.toLowerCase().includes("mobile legends"));
  const ffProduct = products?.find(p => p.name.toLowerCase().includes("free fire"));

  return (
    <div className="flex flex-col gap-16 pb-16">
      {/* Hero */}
      <section className="relative pt-8 pb-16 md:pt-16 md:pb-24 border-[3px] border-black bg-primary brutal-shadow-lg overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(black_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center px-8 md:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-6"
          >
            <div className="inline-flex items-center gap-1.5 w-fit border-[3px] border-black bg-white px-3 py-1 font-black text-sm uppercase brutal-shadow">
              <Zap className="h-4 w-4" fill="currentColor" /> NO 1 FASTEST TOPUP IN INDONESIA
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-[1.0] uppercase">
              LEVEL UP YOUR <br />
              <span className="bg-white px-2 border-[3px] border-black inline-block mt-2 brutal-shadow">GAMING</span>
            </h1>
            <p className="text-xl font-bold max-w-lg leading-relaxed bg-white/80 p-2 border-[3px] border-black brutal-shadow-sm">
              Instant delivery, secure payments, and the best prices for your favorite games.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Link href="/products">
                <Button size="lg" className="h-14 px-8 text-lg font-black uppercase rounded-none border-[3px] border-black bg-accent text-white hover:bg-accent/90 brutal-shadow hover-brutal transition-all">
                  BROWSE CATALOG
                </Button>
              </Link>
              <Link href="/cek-pesanan">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg font-black uppercase rounded-none border-[3px] border-black bg-white hover:bg-white brutal-shadow hover-brutal transition-all">
                  <Search className="mr-2 h-5 w-5" strokeWidth={3} />
                  TRACK ORDER
                </Button>
              </Link>
            </div>

            {stats && (
              <div className="flex items-center gap-8 mt-8 pt-8 border-t-[3px] border-black">
                <div className="bg-white border-[3px] border-black p-3 brutal-shadow-sm">
                  <div className="text-3xl font-black">{stats.totalTransactions.toLocaleString()}+</div>
                  <div className="text-sm font-black uppercase">ORDERS COMPLETED</div>
                </div>
                <div className="bg-white border-[3px] border-black p-3 brutal-shadow-sm">
                  <div className="text-3xl font-black">99.9%</div>
                  <div className="text-sm font-black uppercase">SUCCESS RATE</div>
                </div>
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="relative bg-white border-[3px] border-black p-6 brutal-shadow-lg">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="h-40 bg-accent border-[3px] border-black p-4 flex flex-col justify-end relative overflow-hidden brutal-shadow hover-brutal transition-all">
                    <span className="relative z-10 font-black text-white text-xl uppercase tracking-tighter" style={{WebkitTextStroke: "1px black"}}>MOBILE LEGENDS</span>
                  </div>
                  <div className="h-32 bg-destructive border-[3px] border-black p-4 flex flex-col justify-end relative overflow-hidden brutal-shadow hover-brutal transition-all">
                    <span className="relative z-10 font-black text-white text-xl uppercase tracking-tighter" style={{WebkitTextStroke: "1px black"}}>VALORANT</span>
                  </div>
                </div>
                <div className="space-y-4 pt-8">
                  <div className="h-32 bg-blue-500 border-[3px] border-black p-4 flex flex-col justify-end relative overflow-hidden brutal-shadow hover-brutal transition-all">
                    <span className="relative z-10 font-black text-white text-xl uppercase tracking-tighter" style={{WebkitTextStroke: "1px black"}}>PUBG MOBILE</span>
                  </div>
                  <div className="h-40 bg-emerald-500 border-[3px] border-black p-4 flex flex-col justify-end relative overflow-hidden brutal-shadow hover-brutal transition-all">
                    <span className="relative z-10 font-black text-white text-xl uppercase tracking-tighter" style={{WebkitTextStroke: "1px black"}}>GENSHIN</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Recommended */}
      <section className="space-y-8 mt-8">
        <div className="flex items-center justify-between border-b-[3px] border-black pb-4">
          <h2 className="text-4xl font-black uppercase flex items-center gap-3">
            <div className="bg-accent p-2 border-[3px] border-black brutal-shadow-sm">
              <Zap className="h-8 w-8 text-white" strokeWidth={3} />
            </div>
            RECOMMENDED
          </h2>
        </div>

        {loadingProducts ? (
          <div className="grid grid-cols-2 gap-4 md:gap-6">
            <Skeleton className="aspect-[3/4] border-[3px] border-black rounded-none brutal-shadow" />
            <Skeleton className="aspect-[3/4] border-[3px] border-black rounded-none brutal-shadow" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:gap-6">
            {/* Mobile Legends */}
            <Link href={`/products/${mlProduct?.id ?? ""}`}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
              >
                <Card className="group border-[3px] border-black bg-black rounded-none brutal-shadow hover-brutal transition-all cursor-pointer overflow-hidden">
                  <CardContent className="p-0">
                    <div className="aspect-[3/4] relative overflow-hidden bg-blue-900">
                      <img
                        src={mlProduct?.imageUrl || `https://ui-avatars.com/api/?name=Mobile+Legends&background=1a3a8f&color=fff&size=400`}
                        alt="Mobile Legends"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                      <div className="absolute top-2 right-2 z-20 bg-primary text-black border-[2px] border-black font-black px-2 py-0.5 text-xs shadow-[2px_2px_0px_0px_#000]">HOT</div>
                      <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
                        <div className="text-[10px] font-black uppercase tracking-wider bg-primary text-black inline-block px-1.5 py-0.5 border border-black mb-1">MOONTON</div>
                        <h3 className="font-black text-sm leading-tight uppercase text-white drop-shadow-[1px_1px_0px_#000]">MOBILE LEGENDS: BANG BANG</h3>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </Link>

            {/* Free Fire */}
            <Link href={`/products/${ffProduct?.id ?? ""}`}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
              >
                <Card className="group border-[3px] border-black bg-black rounded-none brutal-shadow hover-brutal transition-all cursor-pointer overflow-hidden">
                  <CardContent className="p-0">
                    <div className="aspect-[3/4] relative overflow-hidden bg-orange-900">
                      <img
                        src={ffProduct?.imageUrl || `https://ui-avatars.com/api/?name=Free+Fire&background=ff6600&color=fff&size=400`}
                        alt="Free Fire"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                      <div className="absolute top-2 right-2 z-20 bg-primary text-black border-[2px] border-black font-black px-2 py-0.5 text-xs shadow-[2px_2px_0px_0px_#000]">HOT</div>
                      <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
                        <div className="text-[10px] font-black uppercase tracking-wider bg-primary text-black inline-block px-1.5 py-0.5 border border-black mb-1">GARENA</div>
                        <h3 className="font-black text-sm leading-tight uppercase text-white drop-shadow-[1px_1px_0px_#000]">FREE FIRE</h3>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </Link>
          </div>
        )}
      </section>

      {/* Popular Right Now */}
      <section className="space-y-8 mt-8">
        <div className="flex items-center justify-between border-b-[3px] border-black pb-4">
          <div className="space-y-1">
            <h2 className="text-4xl font-black uppercase flex items-center gap-3">
              <div className="bg-primary p-2 border-[3px] border-black brutal-shadow-sm"><TrendingUp className="h-8 w-8" strokeWidth={3} /></div> POPULAR RIGHT NOW
            </h2>
          </div>
          <Link href="/products">
            <Button variant="outline" className="hidden sm:flex font-black uppercase border-[3px] border-black rounded-none brutal-shadow hover-brutal transition-all">
              VIEW ALL
            </Button>
          </Link>
        </div>

        {loadingProducts ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="aspect-[3/4] border-[3px] border-black rounded-none brutal-shadow" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {popularProducts?.map((product, i) => (
              <Link key={product.id} href={`/products/${product.id}`}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="group border-[3px] border-black bg-black rounded-none brutal-shadow hover-brutal transition-all cursor-pointer overflow-hidden">
                    <CardContent className="p-0">
                      <div className="aspect-[3/4] relative overflow-hidden bg-gray-800">
                        <img
                          src={product.imageUrl || `https://ui-avatars.com/api/?name=${product.name}&background=random&size=400`}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                        {product.isPopular && (
                          <div className="absolute top-2 right-2 z-20 bg-primary text-black border-[2px] border-black font-black px-2 py-0.5 text-xs shadow-[2px_2px_0px_0px_#000]">HOT</div>
                        )}
                        {product.isNew && (
                          <div className="absolute top-2 left-2 z-20 bg-blue-500 text-white border-[2px] border-black font-black px-2 py-0.5 text-xs shadow-[2px_2px_0px_0px_#000]">NEW</div>
                        )}
                        <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
                          <div className="text-[10px] font-black uppercase tracking-wider bg-primary text-black inline-block px-1.5 py-0.5 border border-black mb-1">{product.publisher}</div>
                          <h3 className="font-black text-sm leading-tight uppercase text-white line-clamp-2 drop-shadow-[1px_1px_0px_#000]">{product.name}</h3>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="space-y-8 mt-8 border-[3px] border-black bg-white p-6 md:p-8 brutal-shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary border-l-[3px] border-b-[3px] border-black translate-x-16 -translate-y-16 rotate-45"></div>
        <h2 className="text-3xl font-black uppercase inline-block border-b-[3px] border-black pb-1 mb-4 relative z-10">CATEGORIES</h2>
        {loadingCategories ? (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-40 border-[3px] border-black rounded-none shrink-0 brutal-shadow" />
            ))}
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide relative z-10">
            {categories?.map((cat, i) => (
              <Link key={cat.id} href={`/products?category=${cat.slug}`}>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="shrink-0"
                >
                  <div className="px-6 py-4 rounded-none border-[3px] border-black bg-[#fafaf8] brutal-shadow hover-brutal transition-all flex items-center gap-3 cursor-pointer">
                    <span className="text-2xl drop-shadow-[1px_1px_0px_#000]">{cat.icon}</span>
                    <div>
                      <div className="font-black uppercase">{cat.name}</div>
                      <div className="text-xs font-bold bg-primary border-black border px-1 inline-block mt-1">{cat.productCount} PRODUCTS</div>
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Features */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <Card className="bg-primary rounded-none border-[3px] border-black p-6 flex flex-col items-start gap-4 brutal-shadow hover-brutal transition-all">
          <div className="bg-white border-[3px] border-black p-3 brutal-shadow-sm">
            <Zap className="h-8 w-8" strokeWidth={3} />
          </div>
          <div>
            <h3 className="font-black text-xl uppercase mb-2 bg-white px-1 inline-block border-[2px] border-black">INSTANT DELIVERY</h3>
            <p className="font-bold text-black text-sm">Your items are delivered to your account instantly after payment.</p>
          </div>
        </Card>
        <Card className="bg-accent rounded-none border-[3px] border-black p-6 flex flex-col items-start gap-4 brutal-shadow hover-brutal transition-all">
          <div className="bg-white border-[3px] border-black p-3 brutal-shadow-sm text-black">
            <Shield className="h-8 w-8" strokeWidth={3} />
          </div>
          <div>
            <h3 className="font-black text-xl uppercase mb-2 bg-white px-1 inline-block border-[2px] border-black text-black">SECURE PAYMENT</h3>
            <p className="font-bold text-white text-sm">Multiple safe payment options for your convenience.</p>
          </div>
        </Card>
        <Card className="bg-emerald-400 rounded-none border-[3px] border-black p-6 flex flex-col items-start gap-4 brutal-shadow hover-brutal transition-all">
          <div className="bg-white border-[3px] border-black p-3 brutal-shadow-sm text-black">
            <Clock className="h-8 w-8" strokeWidth={3} />
          </div>
          <div>
            <h3 className="font-black text-xl uppercase mb-2 bg-white px-1 inline-block border-[2px] border-black text-black">24/7 SUPPORT</h3>
            <p className="font-bold text-black text-sm">Our customer service team is always ready to help you.</p>
          </div>
        </Card>
      </section>
    </div>
  );
}