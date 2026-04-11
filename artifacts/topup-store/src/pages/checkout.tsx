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
  { id: "qris", name: "QRIS", icon: "📱", color: "text-blue-400", bg: "bg-blue-400/10" },
  { id: "gopay", name: "GoPay", icon: "🟢", color: "text-emerald-400", bg: "bg-emerald-400/10" },
  { id: "dana", name: "DANA", icon: "🔵", color: "text-blue-500", bg: "bg-blue-500/10" },
  { id: "shopeepay", name: "ShopeePay", icon: "🟠", color: "text-orange-500", bg: "bg-orange-500/10" },
  { id: "bank_transfer", name: "Bank Transfer", icon: "🏦", color: "text-indigo-400", bg: "bg-indigo-400/10" },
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
      toast({ title: "Please enter your email address", variant: "destructive" });
      return;
    }
    if (!email.includes("@")) {
      toast({ title: "Please enter a valid email address", variant: "destructive" });
      return;
    }
    if (!paymentMethod) {
      toast({ title: "Please select a payment method", variant: "destructive" });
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
        toast({ title: "Order placed successfully!", variant: "default" });
        setLocation(`/transactions/${transaction.id}`);
      },
      onError: () => {
        toast({ title: "Failed to place order. Please try again.", variant: "destructive" });
      }
    });
  };

  return (
    <div className="max-w-5xl mx-auto pb-16">
      <div className="mb-8">
        <h1 className="text-3xl font-black tracking-tight mb-2">Checkout</h1>
        <p className="text-white/60">Complete your payment to receive your items instantly.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Form */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="border-white/10 bg-card/50 backdrop-blur-md">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center font-bold">3</div>
                  <div>
                    <CardTitle className="text-xl">Payment Method</CardTitle>
                    <CardDescription className="text-white/60">Choose how you want to pay</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {PAYMENT_METHODS.map((method) => {
                    const isSelected = paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        onClick={() => setPaymentMethod(method.id)}
                        className={`relative p-4 rounded-2xl border text-left transition-all duration-200 flex flex-col items-center justify-center gap-3 min-h-[120px]
                          ${isSelected 
                            ? 'border-primary bg-primary/10 shadow-[0_0_20px_-5px_hsl(var(--primary))] scale-[1.02]' 
                            : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/30'
                          }`}
                      >
                        {isSelected && (
                          <div className="absolute top-3 right-3 text-primary">
                            <ShieldCheck className="w-5 h-5" />
                          </div>
                        )}
                        <div className={`text-2xl ${method.color} ${method.bg} w-12 h-12 rounded-full flex items-center justify-center`}>
                          {method.name.charAt(0)}
                        </div>
                        <div className="font-bold text-sm text-center">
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
            <Card className="border-white/10 bg-card/50 backdrop-blur-md">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center font-bold">4</div>
                  <div>
                    <CardTitle className="text-xl">Contact Info</CardTitle>
                    <CardDescription className="text-white/60">Where should we send your receipt?</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-white/80">Email Address <span className="text-destructive">*</span></Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
                      <Input 
                        id="email" 
                        type="email"
                        placeholder="your@email.com" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10 bg-background/50 border-white/10 focus:border-primary transition-colors h-12"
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
            <Card className="border-primary/30 bg-card/80 backdrop-blur-xl shadow-2xl overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent to-primary" />
              
              <CardHeader className="pb-4 border-b border-white/10 bg-white/5">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <ShoppingCart className="w-5 h-5 text-primary" /> Order Summary
                </CardTitle>
              </CardHeader>
              
              <CardContent className="pt-6 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-muted shrink-0">
                    <img 
                      src={product.imageUrl || `https://ui-avatars.com/api/?name=${product.name}&background=random&size=400`} 
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="text-xs text-primary font-bold uppercase tracking-wider mb-1">{product.publisher}</div>
                    <div className="font-bold leading-tight">{product.name}</div>
                  </div>
                </div>

                <div className="space-y-3 bg-black/20 p-4 rounded-xl border border-white/5">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-white/60">Item</span>
                    <span className="font-bold">{denomination.label}</span>
                  </div>
                  {denomination.bonus && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-white/60">Bonus</span>
                      <span className="font-medium text-emerald-400">+{denomination.bonus}</span>
                    </div>
                  )}
                  <Separator className="bg-white/10 my-2" />
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-white/60">User ID</span>
                    <span className="font-mono bg-white/10 px-2 py-0.5 rounded">{targetId}</span>
                  </div>
                  {targetServer && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-white/60">Server</span>
                      <span className="font-mono bg-white/10 px-2 py-0.5 rounded">{targetServer}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-white/60">Subtotal</span>
                    <span className="font-medium">{formatRupiah(denomination.price)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white/60">Tax & Fees</span>
                    <span className="font-medium text-emerald-400">Free</span>
                  </div>
                  <Separator className="bg-white/10 my-4" />
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold">Total</span>
                    <span className="text-2xl font-black text-primary">{formatRupiah(denomination.price)}</span>
                  </div>
                </div>

                <Button 
                  size="lg" 
                  className="w-full h-14 rounded-xl text-lg font-bold shadow-[0_0_20px_-5px_hsl(var(--primary))] hover:shadow-[0_0_40px_-5px_hsl(var(--primary))] transition-all"
                  onClick={handlePlaceOrder}
                  disabled={createTransaction.isPending}
                >
                  {createTransaction.isPending ? "Processing..." : "Pay Now"} 
                  {!createTransaction.isPending && <ArrowRight className="ml-2 w-5 h-5" />}
                </Button>
                
                <p className="text-xs text-center text-white/40 mt-4 flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Secure SSL Encrypted Payment
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}