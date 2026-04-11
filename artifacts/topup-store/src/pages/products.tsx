import { useState } from "react";
import { Link, useSearch } from "wouter";
import { motion } from "framer-motion";
import { Search, Filter } from "lucide-react";
import { useListProducts, useListCategories, getListProductsQueryKey, getListCategoriesQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Products() {
  const searchString = useSearch();
  const urlParams = new URLSearchParams(searchString);
  const categoryParam = urlParams.get("category") || "all";

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState(categoryParam);

  const { data: products, isLoading: loadingProducts } = useListProducts(
    activeCategory !== "all" ? { category: activeCategory } : undefined,
    { query: { queryKey: getListProductsQueryKey(activeCategory !== "all" ? { category: activeCategory } : undefined) } }
  );
  
  const { data: categories } = useListCategories({ query: { queryKey: getListCategoriesQueryKey() } });

  const filteredProducts = products?.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.publisher.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-8 pb-16">
      <div className="space-y-4">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight">Game Catalog</h1>
        <p className="text-white/60 text-lg">Find your favorite games and top up instantly.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
          <Input 
            placeholder="Search games..." 
            className="pl-10 h-12 bg-card/50 border-white/10 rounded-xl"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {categories && (
          <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full md:w-auto overflow-x-auto pb-2 scrollbar-hide">
            <TabsList className="bg-card/50 border border-white/10 p-1 h-auto rounded-xl inline-flex min-w-max">
              <TabsTrigger value="all" className="rounded-lg py-2 px-4 data-[state=active]:bg-primary data-[state=active]:text-white">
                All Games
              </TabsTrigger>
              {categories.map(cat => (
                <TabsTrigger 
                  key={cat.id} 
                  value={cat.slug}
                  className="rounded-lg py-2 px-4 data-[state=active]:bg-primary data-[state=active]:text-white whitespace-nowrap"
                >
                  <span className="mr-2 opacity-70">{cat.icon}</span> {cat.name}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        )}
      </div>

      {loadingProducts ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
          {[...Array(12)].map((_, i) => (
            <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />
          ))}
        </div>
      ) : filteredProducts?.length === 0 ? (
        <div className="text-center py-24 bg-card/30 border border-white/5 rounded-3xl">
          <div className="bg-white/5 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="h-10 w-10 text-white/40" />
          </div>
          <h3 className="text-2xl font-bold mb-2">No products found</h3>
          <p className="text-white/60">Try adjusting your search or category filter.</p>
          <Button 
            variant="outline" 
            className="mt-6 border-white/10"
            onClick={() => { setSearch(""); setActiveCategory("all"); }}
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
          {filteredProducts?.map((product, i) => (
            <Link key={product.id} href={`/products/${product.id}`}>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: Math.min(i * 0.05, 0.5) }}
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
                      {product.isPopular && (
                        <Badge className="absolute top-3 right-3 z-20 bg-primary text-white border-none shadow-lg">HOT</Badge>
                      )}
                    </div>
                    <div className="p-4 relative z-20 -mt-8">
                      <div className="text-[10px] text-primary font-bold mb-1 uppercase tracking-wider">{product.publisher}</div>
                      <h3 className="font-bold text-base leading-tight group-hover:text-primary transition-colors line-clamp-2">{product.name}</h3>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}