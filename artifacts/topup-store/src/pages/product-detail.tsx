import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Gamepad2, Info, ShoppingCart, Zap, Search, CheckCircle2, Loader2 } from "lucide-react";
import { useGetProduct, getGetProductQueryKey } from "@workspace/api-client-react";
import { useCheckout } from "../lib/checkout-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { Denomination } from "@workspace/api-client-react";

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
  const [nickname, setNickname] = useState<string | null>(null);
  const [checkingNick, setCheckingNick] = useState(false);

  const isML = product?.categorySlug === "mobile_legends" || product?.name?.toLowerCase().includes("mobile legends");
  const isFF = product?.categorySlug === "free_fire" || product?.name?.toLowerCase().includes("free fire");
  const isEwallet = ["ewallet", "gopay", "dana", "ovo", "shopeepay"].some(
    s => product?.categorySlug?.includes(s) || product?.name?.toLowerCase().includes(s)
  );
  const isPulsa = product?.categorySlug?.includes("pulsa") || product?.name?.toLowerCase().includes("pulsa");

  const showZoneId = isML;
  const showNote = isEwallet || isPulsa;
  const noteLabel = isPulsa ? "NOMOR TELEPON" : "NOMOR HP / AKUN";

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  const checkNicknameML = async () => {
    if (!targetId || !targetServer) {
      toast({ title: "MASUKKAN USER ID DAN ZONE ID", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black uppercase" });
      return;
    }
    setCheckingNick(true);
    setNickname(null);
    try {
      const res = await fetch(`https://api.isan.eu.org/nickname/ml?id=${targetId}&server=${targetServer}`);
      const data = await res.json();
      if (data?.name) {
        setNickname(data.name);
      } else {
        toast({ title: "NICKNAME TIDAK DITEMUKAN", description: "Pastikan User ID dan Zone ID benar.", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black uppercase" });
      }
    } catch {
      toast({ title: "GAGAL CEK NICKNAME", description: "Coba lagi beberapa saat.", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black uppercase" });
    } finally {
      setCheckingNick(false);
    }
  };

  const checkNicknameFF = async () => {
    if (!targetId) {
      toast({ title: "MASUKKAN USER ID", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black uppercase" });
      return;
    }
    setCheckingNick(true);
    setNickname(null);
    try {
      const res = await fetch(`https://api.isan.eu.org/nickname/ff?id=${targetId}`);
      const data = await res.json();
      if (data?.name) {
        setNickname(data.name);
      } else {
        toast({ title: "NICKNAME TIDAK DITEMUKAN", description: "Pastikan User ID benar.", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black uppercase" });
      }
    } catch {
      toast({ title: "GAGAL CEK NICKNAME", description: "Coba lagi beberapa saat.", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black uppercase" });
    } finally {
      setCheckingNick(false);
    }
  };

  const handleCheckout = () => {
    if (!product) return;
    if (!selectedDenom) {
      toast({ title: "SELECT A DENOMINATION", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black uppercase" });
      return;
    }
    if (!targetId) {
      toast({ title: "ENTER YOUR GAME ID", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black uppercase" });
      return;
    }
    setCheckoutData({ product, denomination: selectedDenom, targetId, targetServer });
    setLocation("/checkout");
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Skeleton className="w-full aspect-[4/3] border-[3px] border-black rounded-none brutal-shadow" />
          <Skeleton className="h-48 border-[3px] border-black rounded-none brutal-shadow" />
        </div>
        <div className="lg:col-span-2 space-y-6">
          <Skeleton className="h-64 border-[3px] border-black rounded-none brutal-shadow" />
          <Skeleton className="h-96 border-[3px] border-black rounded-none brutal-shadow" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-24 bg-white border-[3px] border-black brutal-shadow-lg">
        <h2 className="text-4xl font-black mb-6 uppercase">PRODUCT NOT FOUND</h2>
        <Button onClick={() => setLocation("/products")} className="border-[3px] border-black rounded-none bg-primary text-black font-black uppercase brutal-shadow hover-brutal">BACK TO CATALOG</Button>
      </div>
    );
  }

  const NicknameResult = () => nickname ? (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 bg-emerald-400 border-[3px] border-black p-4 brutal-shadow-sm"
    >
      <CheckCircle2 className="w-6 h-6 text-black shrink-0" strokeWidth={3} />
      <div>
        <div className="text-xs font-black uppercase">NICKNAME DITEMUKAN</div>
        <div className="text-xl font-black uppercase">{nickname}</div>
      </div>
    </motion.div>
  ) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-16">
      {/* Left Column */}
      <div className="lg:col-span-1 space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Card className="border-[3px] border-black bg-white rounded-none brutal-shadow-lg overflow-hidden">
            <div className="relative bg-primary p-8 border-b-[3px] border-black">
              <img 
                src={product.imageUrl || `https://ui-avatars.com/api/?name=${product.name}&background=random&size=400`} 
                alt={product.name}
                className="w-full h-auto object-cover border-[3px] border-black brutal-shadow-sm relative z-20 grayscale hover:grayscale-0 transition-all duration-300"
              />
            </div>
            <CardContent className="p-6 relative z-20">
              <div className="bg-black text-primary font-black text-sm uppercase tracking-wider px-2 py-1 inline-block mb-3 border-[2px] border-black shadow-[2px_2px_0px_#FFE135]">
                {product.publisher}
              </div>
              <h1 className="text-3xl font-black mb-4 leading-tight uppercase">{product.name}</h1>
              <div className="flex flex-wrap gap-2 mb-6">
                <div className="bg-[#fafaf8] border-[2px] border-black font-bold uppercase text-xs px-2 py-1 shadow-[2px_2px_0px_#000] flex items-center"><Gamepad2 className="w-4 h-4 mr-1" /> {product.category}</div>
                <div className="bg-primary border-[2px] border-black font-bold uppercase text-xs px-2 py-1 shadow-[2px_2px_0px_#000] flex items-center"><Zap className="w-4 h-4 mr-1" /> INSTANT</div>
              </div>
              <div className="space-y-4 font-bold text-sm">
                <p className="leading-relaxed border-l-[4px] border-primary pl-4">{product.description}</p>
                <div className="bg-accent text-white p-4 border-[3px] border-black flex gap-3 brutal-shadow-sm">
                  <Info className="w-6 h-6 shrink-0" />
                  <p className="text-sm font-bold uppercase tracking-tight">
                    MAKE SURE YOUR GAME ID IS CORRECT. PURCHASES WITH WRONG IDS ARE NON-REFUNDABLE.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Right Column */}
      <div className="lg:col-span-2 space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
          <Card className="border-[3px] border-black bg-white rounded-none brutal-shadow-lg">
            <CardHeader className="pb-4 border-b-[3px] border-black bg-primary">
              <div className="flex items-center gap-4">
                <div className="bg-black text-primary w-10 h-10 flex items-center justify-center font-black text-xl border-[2px] border-black shadow-[2px_2px_0px_#fff]">1</div>
                <div>
                  <CardTitle className="text-2xl font-black uppercase">ENTER ACCOUNT INFO</CardTitle>
                  <CardDescription className="text-black font-bold uppercase">FIND YOUR ID IN YOUR GAME PROFILE</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* User ID — selalu muncul */}
                <div className="space-y-3">
                  <Label htmlFor="targetId" className="font-black uppercase text-base">
                    {showNote ? "NOMOR HP / AKUN" : "USER ID / GAME ID"} <span className="text-destructive text-xl leading-none">*</span>
                  </Label>
                  <Input 
                    id="targetId" 
                    placeholder={showNote ? "e.g. 08123456789" : "e.g. 12345678"} 
                    value={targetId}
                    onChange={(e) => { setTargetId(e.target.value); setNickname(null); }}
                    className="bg-[#fafaf8] border-[3px] border-black rounded-none brutal-shadow-sm focus:ring-0 h-14 font-black text-lg"
                  />
                </div>

                {/* Zone ID — hanya ML */}
                {showZoneId && (
                  <div className="space-y-3">
                    <Label htmlFor="targetServer" className="font-black uppercase text-base">ZONE / SERVER ID <span className="text-destructive text-xl leading-none">*</span></Label>
                    <Input 
                      id="targetServer" 
                      placeholder="e.g. 1234" 
                      value={targetServer}
                      onChange={(e) => { setTargetServer(e.target.value); setNickname(null); }}
                      className="bg-[#fafaf8] border-[3px] border-black rounded-none brutal-shadow-sm focus:ring-0 h-14 font-black text-lg"
                    />
                  </div>
                )}

                {/* Kolom tambahan untuk produk lain yg bukan ewallet/pulsa/ML/FF */}
                {!showZoneId && !showNote && !isFF && (
                  <div className="space-y-3">
                    <Label htmlFor="targetServer" className="font-black uppercase text-base">ZONE / SERVER ID <span className="text-gray-500 text-xs font-bold">(IF APPLICABLE)</span></Label>
                    <Input 
                      id="targetServer" 
                      placeholder="e.g. 1234" 
                      value={targetServer}
                      onChange={(e) => setTargetServer(e.target.value)}
                      className="bg-[#fafaf8] border-[3px] border-black rounded-none brutal-shadow-sm focus:ring-0 h-14 font-black text-lg"
                    />
                  </div>
                )}
              </div>

              {/* Cek Nickname ML */}
              {isML && (
                <div className="mt-6 space-y-3">
                  <Button
                    type="button"
                    onClick={checkNicknameML}
                    disabled={checkingNick || !targetId || !targetServer}
                    className="h-12 px-6 rounded-none border-[3px] border-black bg-black text-primary font-black uppercase brutal-shadow hover-brutal transition-all flex items-center gap-2"
                  >
                    {checkingNick ? <><Loader2 className="w-4 h-4 animate-spin" /> CHECKING...</> : <><Search className="w-4 h-4" /> CEK NICKNAME</>}
                  </Button>
                  <NicknameResult />
                </div>
              )}

              {/* Cek Nickname FF */}
              {isFF && (
                <div className="mt-6 space-y-3">
                  <Button
                    type="button"
                    onClick={checkNicknameFF}
                    disabled={checkingNick || !targetId}
                    className="h-12 px-6 rounded-none border-[3px] border-black bg-black text-primary font-black uppercase brutal-shadow hover-brutal transition-all flex items-center gap-2"
                  >
                    {checkingNick ? <><Loader2 className="w-4 h-4 animate-spin" /> CHECKING...</> : <><Search className="w-4 h-4" /> CEK NICKNAME</>}
                  </Button>
                  <NicknameResult />
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
          <Card className="border-[3px] border-black bg-white rounded-none brutal-shadow-lg overflow-visible">
            <CardHeader className="pb-4 border-b-[3px] border-black bg-primary">
              <div className="flex items-center gap-4">
                <div className="bg-black text-primary w-10 h-10 flex items-center justify-center font-black text-xl border-[2px] border-black shadow-[2px_2px_0px_#fff]">2</div>
                <div>
                  <CardTitle className="text-2xl font-black uppercase">SELECT TOPUP AMOUNT</CardTitle>
                  <CardDescription className="text-black font-bold uppercase">CHOOSE HOW MUCH YOU WANT TO BUY</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                {product.denominations.map((denom) => {
                  const isSelected = selectedDenom?.id === denom.id;
                  return (
                    <button
                      key={denom.id}
                      onClick={() => setSelectedDenom(denom)}
                      className={`relative p-4 md:p-5 border-[3px] text-left transition-all duration-100 flex flex-col justify-between min-h-[120px] rounded-none group
                        ${isSelected 
                          ? 'border-black bg-primary shadow-[2px_2px_0px_#000] translate-x-[2px] translate-y-[2px]' 
                          : 'border-black bg-[#fafaf8] shadow-[4px_4px_0px_#000] hover:bg-white hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_#000]'
                        }`}
                    >
                      {isSelected && (
                        <div className="absolute -top-3 -right-3 w-8 h-8 bg-black border-[2px] border-black flex items-center justify-center shadow-[2px_2px_0px_#fff] rotate-12">
                          <Check className="text-primary w-5 h-5" strokeWidth={4} />
                        </div>
                      )}
                      <div>
                        <div className="font-black text-lg md:text-xl leading-tight mb-2 uppercase">{denom.label}</div>
                        {denom.bonus && (
                          <div className="text-xs font-black uppercase inline-flex items-center bg-emerald-400 px-2 py-1 text-black border-[2px] border-black shadow-[2px_2px_0px_#000] mb-2 -rotate-2">
                            +{denom.bonus} BONUS
                          </div>
                        )}
                      </div>
                      <div className={`text-base font-black mt-auto ${isSelected ? 'text-black' : 'text-gray-600 group-hover:text-black'}`}>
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
        <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }} className="sticky bottom-4 z-40 mt-8">
          <div className="bg-white border-[4px] border-black p-4 md:p-6 shadow-[8px_8px_0px_0px_#000] flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="hidden md:flex bg-primary w-14 h-14 items-center justify-center border-[3px] border-black brutal-shadow-sm">
                <ShoppingCart className="w-8 h-8 text-black" strokeWidth={3} />
              </div>
              <div className="flex-1">
                <div className="text-sm font-black uppercase bg-black text-white inline-block px-2 mb-1">TOTAL PAYMENT</div>
                <div className="text-3xl md:text-4xl font-black text-black">
                  {selectedDenom ? formatRupiah(selectedDenom.price) : "IDR 0"}
                </div>
              </div>
            </div>
            <Button 
              size="lg" 
              className="w-full md:w-auto h-16 px-10 rounded-none border-[3px] border-black bg-primary text-black hover:bg-primary/90 text-xl font-black uppercase brutal-shadow hover-brutal transition-all"
              onClick={handleCheckout}
              disabled={!selectedDenom || !targetId}
            >
              BUY NOW <Zap className="ml-2 w-6 h-6" strokeWidth={3} />
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function Check(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}