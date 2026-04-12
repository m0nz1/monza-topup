import { useState } from "react";
import { Link, useSearch } from "wouter";
import { motion } from "framer-motion";
import { Search, Filter } from "lucide-react";
import { useListProducts, useListCategories, getListProductsQueryKey, getListCategoriesQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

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
      <div className="space-y-4 border-b-[4px] border-black pb-6 bg-primary p-6 border-[3px] brutal-shadow-lg">
        <h1 className="text-5xl md:text-6xl font-black tracking-tight uppercase">GAME CATALOG</h1>
        <p className="font-bold text-xl bg-white px-2 py-1 inline-block border-[2px] border-black brutal-shadow-sm">FIND YOUR GAMES AND TOP UP INSTANTLY.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-black" strokeWidth={3} />
          <Input 
            placeholder="SEARCH GAMES..." 
            className="pl-14 h-14 bg-white border-[3px] border-black rounded-none font-black uppercase brutal-shadow text-lg focus:ring-0 focus:outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {categories && (
          <div className="w-full md:w-auto overflow-x-auto pb-2 scrollbar-hide">
            <div className="flex gap-2 min-w-max">
              <button
                onClick={() => setActiveCategory("all")}
                className={`py-3 px-5 font-black uppercase text-sm border-[3px] border-black transition-all ${
                  activeCategory === "all"
                    ? "bg-primary brutal-shadow translate-x-[-2px] translate-y-[-2px]"
                    : "bg-white hover:bg-primary brutal-shadow hover-brutal"
                }`}
              >
                ALL PRODUCT
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`py-3 px-5 font-black uppercase text-sm border-[3px] border-black transition-all flex items-center gap-2 ${
                    activeCategory === cat.slug
                      ? "bg-primary brutal-shadow translate-x-[-2px] translate-y-[-2px]"
                      : "bg-white hover:bg-primary brutal-shadow hover-brutal"
                  }`}
                >
                  <span className="drop-shadow-[1px_1px_0px_#000]">{cat.icon}</span> {cat.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {loadingProducts ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
          {[...Array(12)].map((_, i) => (
            <Skeleton key={i} className="aspect-[3/4] border-[3px] border-black rounded-none brutal-shadow" />
          ))}
        </div>
      ) : filteredProducts?.length === 0 ? (
        <div className="text-center py-24 bg-white border-[3px] border-black brutal-shadow-lg">
          <div className="bg-primary border-[3px] border-black w-24 h-24 flex items-center justify-center mx-auto mb-6 brutal-shadow-sm">
            <Search className="h-12 w-12 text-black" strokeWidth={3} />
          </div>
          <h3 className="text-3xl font-black uppercase mb-2 bg-white inline-block">NO PRODUCTS FOUND</h3>
          <p className="font-bold text-lg mb-8">Try adjusting your search or category filter.</p>
          <Button 
            className="border-[3px] border-black bg-white text-black hover:bg-primary font-black uppercase rounded-none brutal-shadow hover-brutal transition-all h-14 px-8 text-lg"
            onClick={() => { setSearch(""); setActiveCategory("all"); }}
          >
            CLEAR FILTERS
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
    </div>
  );
}