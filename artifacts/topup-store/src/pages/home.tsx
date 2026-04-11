import { Link } from "wouter";
import { motion } from "framer-motion";
import { Zap, Shield, Clock, TrendingUp, Search } from "lucide-react";
import { useListProducts, useListCategories, useGetTransactionStats, getListProductsQueryKey, getListCategoriesQueryKey, getGetTransactionStatsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const { data: products, isLoading: loadingProducts } = useListProducts(undefined, { query: { queryKey: getListProductsQueryKey() } });
  const { data: categories, isLoading: loadingCategories } = useListCategories({ query: { queryKey: getListCategoriesQueryKey() } });
  const { data: stats } = useGetTransactionStats({ query: { queryKey: getGetTransactionStatsQueryKey() } });

  const popularProducts = products?.filter((p) => p.isPopular).slice(0, 8);

  return (
    <div className="flex flex-col gap-16 pb-16">
      <section className="relative pt-12 pb-24 md:pt-24 md:pb-32 overflow-hidden">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-6"
          >
            <Badge variant="outline" className="w-fit border-primary/50 text-primary bg-primary/10">
              <Zap className="h-3.5 w-3.5 mr-1" /> Fastest TopUp in Indonesia
            </Badge>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-[1.1]">
              Level Up Your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                Gaming Experience
              </span>
            </h1>
            <p className="text-lg text-white/70 max-w-lg leading-relaxed">
              Instant delivery, secure payments, and the best prices for your favorite games and digital vouchers.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Link href="/products">
                <Button size="lg" className="h-14 px-8 text-base font-bold rounded-full shadow-[0_0_40px_-10px_hsl(var(--primary))] hover:shadow-[0_0_60px_-10px_hsl(var(--primary))] transition-all">
                  Browse Catalog
                </Button>
              </Link>
              <Link href="/cek-pesanan">
                <Button size="lg" variant="outline" className="h-14 px-8 text-base font-bold rounded-full border-white/10 hover:bg-white/5">
                  <Search className="mr-2 h-5 w-5" />
                  Track Order
                </Button>
              </Link>
            </div>
            
            {stats && (
              <div className="flex items-center gap-8 mt-8 pt-8 border-t border-white/10">
                <div>
                  <div className="text-3xl font-black text-white">{stats.totalTransactions.toLocaleString()}+</div>
                  <div className="text-sm text-white/50 font-medium">Orders Completed</div>
                </div>
                <div>
                  <div className="text-3xl font-black text-white">99.9%</div>
                  <div className="text-sm text-white/50 font-medium">Success Rate</div>
                </div>
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-accent/20 rounded-[40px] blur-3xl" />
            <div className="relative bg-card/50 backdrop-blur-xl border border-white/10 rounded-[32px] p-8 shadow-2xl">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="h-40 rounded-2xl bg-gradient-to-br from-primary/80 to-primary/40 p-4 flex flex-col justify-end relative overflow-hidden group">
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                    <span className="relative z-10 font-bold text-white text-lg">Mobile Legends</span>
                  </div>
                  <div className="h-32 rounded-2xl bg-gradient-to-br from-accent/80 to-accent/40 p-4 flex flex-col justify-end relative overflow-hidden group">
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                    <span className="relative z-10 font-bold text-white text-lg">Valorant</span>
                  </div>
                </div>
                <div className="space-y-4 pt-8">
                  <div className="h-32 rounded-2xl bg-gradient-to-br from-blue-500/80 to-blue-500/40 p-4 flex flex-col justify-end relative overflow-hidden group">
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                    <span className="relative z-10 font-bold text-white text-lg">PUBG Mobile</span>
                  </div>
                  <div className="h-40 rounded-2xl bg-gradient-to-br from-emerald-500/80 to-emerald-500/40 p-4 flex flex-col justify-end relative overflow-hidden group">
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                    <span className="relative z-10 font-bold text-white text-lg">Genshin</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="space-y-8">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold flex items-center gap-2">
              <TrendingUp className="h-8 w-8 text-primary" /> Popular Right Now
            </h2>
            <p className="text-white/60">Top choices from our community</p>
          </div>
          <Link href="/products">
            <Button variant="ghost" className="hidden sm:flex text-primary hover:text-primary/80 hover:bg-primary/10">
              View All Products
            </Button>
          </Link>
        </div>

        {loadingProducts ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />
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
                  <Card className="group h-full border-white/10 bg-card/50 hover:bg-card hover:border-primary/50 transition-all duration-300 overflow-hidden cursor-pointer">
                    <CardContent className="p-0">
                      <div className="aspect-[4/5] relative overflow-hidden bg-muted">
                        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent z-10" />
                        <img 
                          src={product.imageUrl || `https://ui-avatars.com/api/?name=${product.name}&background=random&size=400`} 
                          alt={product.name}
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                        />
                        {product.isNew && (
                          <Badge className="absolute top-3 left-3 z-20 bg-accent text-white">NEW</Badge>
                        )}
                      </div>
                      <div className="p-5 relative z-20 -mt-12">
                        <div className="text-xs text-primary font-semibold mb-1 uppercase tracking-wider">{product.publisher}</div>
                        <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors line-clamp-1">{product.name}</h3>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-8">
        <h2 className="text-2xl font-bold">Categories</h2>
        {loadingCategories ? (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-40 rounded-xl shrink-0" />
            ))}
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {categories?.map((cat, i) => (
              <Link key={cat.id} href={`/products?category=${cat.slug}`}>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="shrink-0 group"
                >
                  <div className="px-6 py-4 rounded-xl border border-white/10 bg-card/50 hover:bg-primary/10 hover:border-primary/30 transition-all flex items-center gap-3">
                    <span className="text-2xl">{cat.icon}</span>
                    <div>
                      <div className="font-bold text-white group-hover:text-primary transition-colors">{cat.name}</div>
                      <div className="text-xs text-white/50">{cat.productCount} Products</div>
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <Card className="bg-card/50 border-white/10 p-6 flex items-start gap-4">
          <div className="bg-primary/20 p-3 rounded-xl text-primary">
            <Zap className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg mb-1">Instant Delivery</h3>
            <p className="text-sm text-white/60">Your items are delivered to your account instantly after payment.</p>
          </div>
        </Card>
        <Card className="bg-card/50 border-white/10 p-6 flex items-start gap-4">
          <div className="bg-accent/20 p-3 rounded-xl text-accent">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg mb-1">Secure Payment</h3>
            <p className="text-sm text-white/60">Multiple safe payment options for your convenience.</p>
          </div>
        </Card>
        <Card className="bg-card/50 border-white/10 p-6 flex items-start gap-4">
          <div className="bg-emerald-500/20 p-3 rounded-xl text-emerald-500">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg mb-1">24/7 Support</h3>
            <p className="text-sm text-white/60">Our customer service team is always ready to help you.</p>
          </div>
        </Card>
      </section>
    </div>
  );
}