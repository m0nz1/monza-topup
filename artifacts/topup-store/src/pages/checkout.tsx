import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ShoppingCart, ShieldCheck, Mail, CreditCard, Gamepad2, ArrowRight } from "lucide-react";
import { useCheckout } from "../lib/checkout-store";
import { useCreateTransaction } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";

const PAYMENT_METHODS = [
  { id: "qris", name: "QRIS", icon: "QR", color: "text-black", bg: "bg-blue-400" },
  { id: "gopay", name: "GoPay", icon: "GP", color: "text-black", bg: "bg-emerald-400" },
  { id: "dana", name: "DANA", icon: "DA", color: "text-white", bg: "bg-blue-600" },
  { id: "shopeepay", name: "ShopeePay", icon: "SP", color: "text-white", bg: "bg-orange-500" },
  { id: "bank_transfer", name: "Bank Transfer", icon: "BT", color: "text-white", bg: "bg-indigo-600" },
];

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { product, denomination, targetId, targetServer, clearCheckoutData } = useCheckout();
  
  const [email, setEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");

  const createTransaction = useCreateTransaction();

  // If accessed directly without data, redirect to products
  if (!product || !denomination) {
    setLocation("/products");
    return null;
  }

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  const handlePlaceOrder = () => {
    if (!email) {
      toast({ title: "ENTER YOUR EMAIL ADDRESS", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black uppercase" });
      return;
    }
    if (!email.includes("@")) {
      toast({ title: "ENTER A VALID EMAIL ADDRESS", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black uppercase" });
      return;
    }
    if (!paymentMethod) {
      toast({ title: "SELECT A PAYMENT METHOD", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black uppercase" });
      return;
    }

    createTransaction.mutate({
      data: {
        productId: product.id,
        denominationId: denomination.id,
        targetId,
        targetServer: targetServer || null,
        paymentMethod,
        customerEmail: email
      }
    }, {
      onSuccess: (transaction) => {
        clearCheckoutData();
        toast({ title: "ORDER PLACED SUCCESSFULLY!", variant: "default", className: "border-[3px] border-black bg-primary text-black rounded-none brutal-shadow font-black uppercase" });
        setLocation(`/transactions/${transaction.id}`);
      },
      onError: () => {
        toast({ title: "FAILED TO PLACE ORDER", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black uppercase" });
      }
    });
  };

  return (
    <div className="max-w-5xl mx-auto pb-16">
      <div className="mb-8 border-b-[4px] border-black pb-4">
        <h1 className="text-4xl font-black tracking-tight mb-2 uppercase">CHECKOUT</h1>
        <p className="font-bold text-lg bg-primary px-2 py-1 inline-block border-[2px] border-black brutal-shadow-sm uppercase">COMPLETE YOUR PAYMENT TO RECEIVE YOUR ITEMS INSTANTLY.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Form */}
        <div className="lg:col-span-2 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="border-[3px] border-black bg-white rounded-none brutal-shadow-lg">
              <CardHeader className="pb-4 border-b-[3px] border-black bg-primary">
                <div className="flex items-center gap-4">
                  <div className="bg-black text-primary w-10 h-10 flex items-center justify-center font-black text-xl border-[2px] border-black shadow-[2px_2px_0px_#fff]">3</div>
                  <div>
                    <CardTitle className="text-2xl font-black uppercase">PAYMENT METHOD</CardTitle>
                    <CardDescription className="text-black font-bold uppercase">CHOOSE HOW YOU WANT TO PAY</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 md:p-8">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {PAYMENT_METHODS.map((method) => {
                    const isSelected = paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        onClick={() => setPaymentMethod(method.id)}
                        className={`relative p-4 border-[3px] text-left transition-all duration-100 flex flex-col items-center justify-center gap-4 min-h-[140px] rounded-none group
                          ${isSelected 
                            ? 'border-black bg-primary shadow-[2px_2px_0px_#000] translate-x-[2px] translate-y-[2px]' 
                            : 'border-black bg-[#fafaf8] shadow-[4px_4px_0px_#000] hover:bg-white hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_#000]'
                          }`}
                      >
                        {isSelected && (
                          <div className="absolute top-2 right-2 text-black bg-white rounded-full p-1 border-[2px] border-black">
                            <ShieldCheck className="w-4 h-4" strokeWidth={3} />
                          </div>
                        )}
                        <div className={`text-xl font-black ${method.color} ${method.bg} w-14 h-14 flex items-center justify-center border-[2px] border-black brutal-shadow-sm group-hover:-translate-y-1 transition-transform`}>
                          {method.icon}
                        </div>
                        <div className="font-black text-sm uppercase text-center w-full">
                          {method.name}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <Card className="border-[3px] border-black bg-white rounded-none brutal-shadow-lg">
              <CardHeader className="pb-4 border-b-[3px] border-black bg-primary">
                <div className="flex items-center gap-4">
                  <div className="bg-black text-primary w-10 h-10 flex items-center justify-center font-black text-xl border-[2px] border-black shadow-[2px_2px_0px_#fff]">4</div>
                  <div>
                    <CardTitle className="text-2xl font-black uppercase">CONTACT INFO</CardTitle>
                    <CardDescription className="text-black font-bold uppercase">WHERE SHOULD WE SEND YOUR RECEIPT?</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 md:p-8">
                <div className="space-y-4">
                  <div className="space-y-3">
                    <Label htmlFor="email" className="font-black uppercase text-base">EMAIL ADDRESS <span className="text-destructive text-xl leading-none">*</span></Label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-black" strokeWidth={3} />
                      <Input 
                        id="email" 
                        type="email"
                        placeholder="your@email.com" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-14 bg-[#fafaf8] border-[3px] border-black rounded-none brutal-shadow-sm focus:ring-0 focus:shadow-[1px_1px_0px_#000] focus:translate-x-[1px] focus:translate-y-[1px] transition-all h-14 font-black text-lg"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="sticky top-24"
          >
            <Card className="border-[3px] border-black bg-white rounded-none brutal-shadow-lg">
              <CardHeader className="pb-4 border-b-[3px] border-black bg-[#fafaf8]">
                <CardTitle className="flex items-center gap-3 text-xl font-black uppercase">
                  <ShoppingCart className="w-6 h-6 text-black" strokeWidth={3} /> ORDER SUMMARY
                </CardTitle>
              </CardHeader>
              
              <CardContent className="p-0">
                <div className="p-6 border-b-[3px] border-black">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-primary border-[3px] border-black shrink-0 brutal-shadow-sm overflow-hidden">
                      <img 
                        src={product.imageUrl || `https://ui-avatars.com/api/?name=${product.name}&background=random&size=400`} 
                        alt={product.name}
                        className="w-full h-full object-cover grayscale"
                      />
                    </div>
                    <div>
                      <div className="text-xs text-white bg-black font-black uppercase tracking-wider px-1 inline-block mb-1 border-[2px] border-black">{product.publisher}</div>
                      <div className="font-black text-lg leading-tight uppercase">{product.name}</div>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-accent text-white border-b-[3px] border-black space-y-3">
                  <div className="flex justify-between items-center text-sm font-bold uppercase">
                    <span>ITEM</span>
                    <span className="font-black bg-white text-black px-2 py-1 border-[2px] border-black shadow-[2px_2px_0px_#000]">{denomination.label}</span>
                  </div>
                  {denomination.bonus && (
                    <div className="flex justify-between items-center text-sm font-bold uppercase">
                      <span>BONUS</span>
                      <span className="font-black bg-primary text-black px-2 py-1 border-[2px] border-black shadow-[2px_2px_0px_#000]">+{denomination.bonus}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-sm font-bold uppercase mt-4 pt-4 border-t-[2px] border-black border-dashed">
                    <span>USER ID</span>
                    <span className="font-black bg-white text-black px-2 py-1 border-[2px] border-black shadow-[2px_2px_0px_#000]">{targetId}</span>
                  </div>
                  {targetServer && (
                    <div className="flex justify-between items-center text-sm font-bold uppercase">
                      <span>SERVER</span>
                      <span className="font-black bg-white text-black px-2 py-1 border-[2px] border-black shadow-[2px_2px_0px_#000]">{targetServer}</span>
                    </div>
                  )}
                </div>

                <div className="p-6 space-y-4 bg-[#fafaf8]">
                  <div className="flex justify-between items-center font-bold uppercase">
                    <span>SUBTOTAL</span>
                    <span className="font-black">{formatRupiah(denomination.price)}</span>
                  </div>
                  <div className="flex justify-between items-center font-bold uppercase">
                    <span>TAX & FEES</span>
                    <span className="font-black bg-emerald-400 px-2 py-0.5 border-[2px] border-black">FREE</span>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t-[3px] border-black mt-2">
                    <span className="text-2xl font-black uppercase">TOTAL</span>
                    <span className="text-3xl font-black bg-primary px-2 border-[2px] border-black brutal-shadow-sm">{formatRupiah(denomination.price)}</span>
                  </div>
                </div>

                <div className="p-6 border-t-[3px] border-black bg-white">
                  <Button 
                    size="lg" 
                    className="w-full h-16 rounded-none border-[3px] border-black bg-primary text-black hover:bg-primary/90 text-xl font-black uppercase brutal-shadow hover-brutal transition-all"
                    onClick={handlePlaceOrder}
                    disabled={createTransaction.isPending}
                  >
                    {createTransaction.isPending ? "PROCESSING..." : "PAY NOW"} 
                    {!createTransaction.isPending && <ArrowRight className="ml-2 w-6 h-6" strokeWidth={3} />}
                  </Button>
                  
                  <p className="text-xs font-bold text-center mt-4 flex items-center justify-center gap-2 uppercase">
                    <ShieldCheck className="w-4 h-4" strokeWidth={3} /> SECURE SSL ENCRYPTED PAYMENT
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}