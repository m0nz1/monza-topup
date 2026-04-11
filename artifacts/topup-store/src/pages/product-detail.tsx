import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Gamepad2, Info, ShoppingCart, ShieldCheck, Zap } from "lucide-react";
import { useGetProduct, getGetProductQueryKey } from "@workspace/api-client-react";
import { useCheckout } from "../lib/checkout-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { Denomination } from "@workspace/api-client-react/src/generated/api.schemas";

export default function ProductDetail() {
  const params = useParams();
  const id = Number(params.id);
  const [, setLocation] = useLocation();
  const { setCheckoutData } = useCheckout();

  const { data: product, isLoading } = useGetProduct(id, { 
    query: { enabled: !!id, queryKey: getGetProductQueryKey(id) } 
  });

  const [selectedDenom, setSelectedDenom] = useState<Denomination | null>(null);
  const [targetId, setTargetId] = useState("");
  const [targetServer, setTargetServer] = useState("");

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  const handleCheckout = () => {
    if (!product) return;
    if (!selectedDenom) {
      toast({ title: "Please select a denomination", variant: "destructive" });
      return;
    }
    if (!targetId) {
      toast({ title: "Please enter your Game ID", variant: "destructive" });
      return;
    }

    setCheckoutData({
      product,
      denomination: selectedDenom,
      targetId,
      targetServer
    });
    setLocation("/checkout");
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Skeleton className="w-full aspect-square rounded-3xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
        <div className="lg:col-span-2 space-y-6">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-24">
        <h2 className="text-2xl font-bold mb-2">Product not found</h2>
        <Button onClick={() => setLocation("/products")}>Back to Catalog</Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-16">
      {/* Left Column: Product Info */}
      <div className="lg:col-span-1 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="border-white/10 bg-card/50 backdrop-blur-md overflow-hidden">
            <div className="aspect-[4/3] relative bg-muted p-6 flex items-center justify-center">
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent z-10" />
              <img 
                src={product.imageUrl || `https://ui-avatars.com/api/?name=${product.name}&background=random&size=400`} 
                alt={product.name}
                className="w-full h-full object-cover absolute inset-0 opacity-40 blur-xl"
              />
              <img 
                src={product.imageUrl || `https://ui-avatars.com/api/?name=${product.name}&background=random&size=400`} 
                alt={product.name}
                className="w-3/4 max-w-[200px] h-auto object-cover rounded-2xl shadow-2xl relative z-20 transform -rotate-2"
              />
            </div>
            <CardContent className="p-6 relative z-20">
              <div className="text-primary font-bold text-sm uppercase tracking-wider mb-1">
                {product.publisher}
              </div>
              <h1 className="text-3xl font-black mb-4 leading-tight">{product.name}</h1>
              
              <div className="flex flex-wrap gap-2 mb-6">
                <Badge variant="secondary" className="bg-white/5 border-white/10"><Gamepad2 className="w-3 h-3 mr-1" /> {product.category}</Badge>
                <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20"><Zap className="w-3 h-3 mr-1" /> Instant</Badge>
              </div>

              <div className="space-y-4 text-sm text-white/70">
                <p>{product.description}</p>
                <div className="bg-white/5 rounded-xl p-4 border border-white/10 flex gap-3 text-white/80">
                  <Info className="w-5 h-5 text-primary shrink-0" />
                  <p className="text-xs leading-relaxed">
                    Make sure your Game ID is correct. Purchases with wrong IDs are non-refundable.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Right Column: Order Form */}
      <div className="lg:col-span-2 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="border-white/10 bg-card/50 backdrop-blur-md">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center font-bold">1</div>
                <div>
                  <CardTitle className="text-xl">Enter Account Info</CardTitle>
                  <CardDescription className="text-white/60">Find your ID in your game profile</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="targetId" className="text-white/80">User ID / Game ID <span className="text-destructive">*</span></Label>
                  <Input 
                    id="targetId" 
                    placeholder="e.g. 12345678" 
                    value={targetId}
                    onChange={(e) => setTargetId(e.target.value)}
                    className="bg-background/50 border-white/10 focus:border-primary transition-colors h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="targetServer" className="text-white/80">Zone / Server ID <span className="text-white/40 text-xs font-normal">(if applicable)</span></Label>
                  <Input 
                    id="targetServer" 
                    placeholder="e.g. 1234" 
                    value={targetServer}
                    onChange={(e) => setTargetServer(e.target.value)}
                    className="bg-background/50 border-white/10 focus:border-primary transition-colors h-12"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card className="border-white/10 bg-card/50 backdrop-blur-md">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center font-bold">2</div>
                <div>
                  <CardTitle className="text-xl">Select Topup Amount</CardTitle>
                  <CardDescription className="text-white/60">Choose how much you want to buy</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {product.denominations.map((denom) => {
                  const isSelected = selectedDenom?.id === denom.id;
                  return (
                    <button
                      key={denom.id}
                      onClick={() => setSelectedDenom(denom)}
                      className={`relative p-4 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between min-h-[100px] overflow-hidden
                        ${isSelected 
                          ? 'border-primary bg-primary/10 shadow-[0_0_20px_-5px_hsl(var(--primary))] scale-[1.02]' 
                          : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/30'
                        }`}
                    >
                      {isSelected && (
                        <div className="absolute -top-6 -right-6 w-12 h-12 bg-primary rotate-45" />
                      )}
                      <div>
                        <div className="font-bold text-lg leading-tight mb-1">
                          {denom.label}
                        </div>
                        {denom.bonus && (
                          <div className="text-xs text-emerald-400 font-medium mb-2 inline-flex items-center bg-emerald-400/10 px-2 py-0.5 rounded text-emerald-400 border border-emerald-400/20">
                            +{denom.bonus}
                          </div>
                        )}
                      </div>
                      <div className={`text-sm font-semibold mt-auto ${isSelected ? 'text-primary' : 'text-white/60'}`}>
                        {formatRupiah(denom.price)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Sticky Checkout Bar */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="sticky bottom-4 z-40 mt-8"
        >
          <div className="bg-card/90 backdrop-blur-xl border border-white/10 p-4 md:p-6 rounded-[2rem] shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="hidden md:flex bg-primary/20 w-12 h-12 rounded-full items-center justify-center">
                <ShoppingCart className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <div className="text-sm text-white/60 font-medium">Total Payment</div>
                <div className="text-2xl font-black text-white">
                  {selectedDenom ? formatRupiah(selectedDenom.price) : "-"}
                </div>
              </div>
            </div>
            
            <Button 
              size="lg" 
              className="w-full md:w-auto h-14 px-8 rounded-2xl text-lg font-bold shadow-[0_0_30px_-5px_hsl(var(--primary))] hover:shadow-[0_0_50px_-5px_hsl(var(--primary))] transition-all"
              onClick={handleCheckout}
              disabled={!selectedDenom || !targetId}
            >
              Buy Now <Zap className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}