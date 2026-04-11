import { Link, useParams, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Receipt, Clock, CheckCircle2, XCircle, ArrowLeft, Gamepad2, ShieldCheck, Mail, CreditCard, Copy, CopyCheck } from "lucide-react";
import { useGetTransaction, getGetTransactionQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";

export default function TransactionDetail() {
  const params = useParams();
  const id = Number(params.id);
  const [, setLocation] = useLocation();
  const [copied, setCopied] = useState(false);

  const { data: t, isLoading } = useGetTransaction(id, { 
    query: { enabled: !!id, queryKey: getGetTransactionQueryKey(id), refetchInterval: (data) => data?.status === 'pending' || data?.status === 'processing' ? 3000 : false } 
  });

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({ title: "Order ID copied to clipboard!" });
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'success': return { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/20', title: 'Payment Successful', desc: 'Your item has been delivered to your account.' };
      case 'processing': return { icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10 border-blue-500/20', title: 'Processing Order', desc: 'We are sending the item to your account.' };
      case 'failed': return { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10 border-destructive/20', title: 'Transaction Failed', desc: 'Payment failed or item out of stock. Please contact support.' };
      case 'pending': return { icon: Clock, color: 'text-orange-500', bg: 'bg-orange-500/10 border-orange-500/20', title: 'Awaiting Payment', desc: 'Please complete your payment.' };
      default: return { icon: Clock, color: 'text-orange-500', bg: 'bg-orange-500/10 border-orange-500/20', title: 'Unknown Status', desc: 'Status unknown.' };
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <Skeleton className="w-32 h-10 mb-8" />
        <Skeleton className="w-full h-64 rounded-3xl mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="w-full h-48 rounded-2xl" />
          <Skeleton className="w-full h-48 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!t) {
    return (
      <div className="text-center py-24">
        <h2 className="text-2xl font-bold mb-2">Transaction not found</h2>
        <Button onClick={() => setLocation("/transactions")}>View All Transactions</Button>
      </div>
    );
  }

  const statusConfig = getStatusConfig(t.status);
  const StatusIcon = statusConfig.icon;

  return (
    <div className="max-w-3xl mx-auto pb-16">
      <Button variant="ghost" className="mb-6 hover:bg-white/5" onClick={() => setLocation("/transactions")}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to History
      </Button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="border-white/10 bg-card/50 backdrop-blur-xl shadow-2xl overflow-hidden mb-8">
          <div className={`h-2 w-full ${statusConfig.bg.split(' ')[0]} bg-opacity-100`} />
          <CardContent className="p-8 md:p-10 text-center">
            <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6 ${statusConfig.bg}`}>
              <StatusIcon className={`w-10 h-10 ${statusConfig.color}`} />
            </div>
            <h2 className={`text-2xl font-black mb-2 ${statusConfig.color}`}>{statusConfig.title}</h2>
            <p className="text-white/60 mb-8">{statusConfig.desc}</p>

            <div className="flex items-center justify-center gap-2 bg-black/20 w-fit mx-auto px-4 py-2 rounded-xl border border-white/5 mb-8">
              <span className="text-white/40 text-sm">Order ID:</span>
              <span className="font-mono font-bold tracking-wider">{t.orderId}</span>
              <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10 ml-2" onClick={() => copyToClipboard(t.orderId)}>
                {copied ? <CopyCheck className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-white/60" />}
              </Button>
            </div>

            <div className="text-center">
              <div className="text-white/50 text-sm mb-1">Total Payment</div>
              <div className="text-4xl font-black text-primary">{formatRupiah(t.denominationPrice)}</div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="border-white/10 bg-card/50 backdrop-blur-md h-full">
            <CardHeader className="pb-4 border-b border-white/5 bg-white/5">
              <CardTitle className="text-lg flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-primary" /> Product Details
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div>
                <div className="text-white/50 text-xs mb-1">Game / App</div>
                <div className="font-bold text-lg">{t.productName}</div>
              </div>
              <div>
                <div className="text-white/50 text-xs mb-1">Item Purchased</div>
                <div className="font-medium bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg inline-block">
                  {t.denominationLabel}
                </div>
              </div>
              <Separator className="bg-white/10" />
              <div>
                <div className="text-white/50 text-xs mb-1">Target Account</div>
                <div className="font-mono text-sm">ID: <span className="text-white font-bold">{t.targetId}</span></div>
                {t.targetServer && (
                  <div className="font-mono text-sm mt-1">Server: <span className="text-white font-bold">{t.targetServer}</span></div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card className="border-white/10 bg-card/50 backdrop-blur-md h-full">
            <CardHeader className="pb-4 border-b border-white/5 bg-white/5">
              <CardTitle className="text-lg flex items-center gap-2">
                <Receipt className="w-5 h-5 text-primary" /> Transaction Details
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="bg-white/5 p-2 rounded-lg"><Clock className="w-4 h-4 text-white/50" /></div>
                <div>
                  <div className="text-white/50 text-xs">Date & Time</div>
                  <div className="font-medium text-sm">{format(new Date(t.createdAt), "dd MMM yyyy, HH:mm")}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-white/5 p-2 rounded-lg"><CreditCard className="w-4 h-4 text-white/50" /></div>
                <div>
                  <div className="text-white/50 text-xs">Payment Method</div>
                  <div className="font-medium text-sm uppercase">{t.paymentMethod.replace('_', ' ')}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-white/5 p-2 rounded-lg"><Mail className="w-4 h-4 text-white/50" /></div>
                <div>
                  <div className="text-white/50 text-xs">Customer Email</div>
                  <div className="font-medium text-sm">{t.customerEmail}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
      
      {t.status === 'pending' && (
        <div className="mt-8 flex justify-center">
          <Button size="lg" className="w-full md:w-auto min-w-[200px] h-14 text-lg font-bold shadow-[0_0_20px_-5px_hsl(var(--primary))]">
            Complete Payment Now
          </Button>
        </div>
      )}
    </div>
  );
}