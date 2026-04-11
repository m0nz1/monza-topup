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
  query: { 
    enabled: !!id, 
    queryKey: getGetTransactionQueryKey(id), 
    refetchInterval: (query) => query.state.data?.status === 'pending' || query.state.data?.status === 'processing' ? 3000 : false }
  });

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({ title: "ORDER ID COPIED TO CLIPBOARD!", className: "border-[3px] border-black bg-primary text-black rounded-none brutal-shadow font-black uppercase" });
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'success': return { icon: CheckCircle2, color: 'text-black', bg: 'bg-emerald-400', title: 'PAYMENT SUCCESSFUL', desc: 'YOUR ITEM HAS BEEN DELIVERED TO YOUR ACCOUNT.' };
      case 'processing': return { icon: Clock, color: 'text-white', bg: 'bg-blue-600', title: 'PROCESSING ORDER', desc: 'WE ARE SENDING THE ITEM TO YOUR ACCOUNT.' };
      case 'failed': return { icon: XCircle, color: 'text-white', bg: 'bg-destructive', title: 'TRANSACTION FAILED', desc: 'PAYMENT FAILED OR ITEM OUT OF STOCK. PLEASE CONTACT SUPPORT.' };
      case 'pending': return { icon: Clock, color: 'text-white', bg: 'bg-orange-500', title: 'AWAITING PAYMENT', desc: 'PLEASE COMPLETE YOUR PAYMENT.' };
      default: return { icon: Clock, color: 'text-white', bg: 'bg-orange-500', title: 'UNKNOWN STATUS', desc: 'STATUS UNKNOWN.' };
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <Skeleton className="w-48 h-14 border-[3px] border-black rounded-none brutal-shadow mb-8" />
        <Skeleton className="w-full h-80 border-[3px] border-black rounded-none brutal-shadow-lg mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="w-full h-64 border-[3px] border-black rounded-none brutal-shadow" />
          <Skeleton className="w-full h-64 border-[3px] border-black rounded-none brutal-shadow" />
        </div>
      </div>
    );
  }

  if (!t) {
    return (
      <div className="text-center py-24 bg-white border-[3px] border-black brutal-shadow-lg">
        <h2 className="text-4xl font-black mb-6 uppercase">TRANSACTION NOT FOUND</h2>
        <Button onClick={() => setLocation("/transactions")} className="border-[3px] border-black rounded-none bg-primary text-black font-black uppercase brutal-shadow hover-brutal">VIEW ALL TRANSACTIONS</Button>
      </div>
    );
  }

  const statusConfig = getStatusConfig(t.status);
  const StatusIcon = statusConfig.icon;

  return (
    <div className="max-w-3xl mx-auto pb-16">
      <Button variant="outline" className="mb-8 hover:bg-primary font-black uppercase border-[3px] border-black rounded-none brutal-shadow hover-brutal transition-all h-12" onClick={() => setLocation("/transactions")}>
        <ArrowLeft className="w-5 h-5 mr-2" strokeWidth={3} /> BACK TO HISTORY
      </Button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="border-[3px] border-black bg-white rounded-none brutal-shadow-lg overflow-hidden mb-8">
          <div className={`h-4 w-full ${statusConfig.bg} border-b-[3px] border-black`} />
          <CardContent className="p-8 md:p-12 text-center bg-[url('data:image/svg+xml,%3Csvg width=\'20\' height=\'20\' viewBox=\'0 0 20 20\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'%23000000\' fill-opacity=\'0.05\' fill-rule=\'evenodd\'%3E%3Ccircle cx=\'3\' cy=\'3\' r=\'3\'/%3E%3Ccircle cx=\'13\' cy=\'13\' r=\'3\'/%3E%3C/g%3E%3C/svg%3E')]">
            
            <div className={`w-24 h-24 mx-auto rounded-none flex items-center justify-center mb-6 border-[4px] border-black shadow-[6px_6px_0px_#000] ${statusConfig.bg}`}>
              <StatusIcon className={`w-12 h-12 ${statusConfig.color}`} strokeWidth={3} />
            </div>
            
            <h2 className="text-4xl font-black mb-3 uppercase tracking-tighter bg-white px-4 py-1 inline-block border-[3px] border-black brutal-shadow-sm">{statusConfig.title}</h2>
            <p className="font-bold text-lg mb-8 uppercase max-w-md mx-auto">{statusConfig.desc}</p>

            <div className="flex items-center justify-center gap-2 bg-white w-fit mx-auto px-4 py-3 border-[3px] border-black brutal-shadow-sm mb-10">
              <span className="font-bold text-sm uppercase">ORDER ID:</span>
              <span className="font-black text-xl tracking-wider uppercase ml-2 bg-primary px-2">{t.orderId}</span>
              <Button variant="ghost" size="icon" className="h-10 w-10 hover:bg-accent hover:text-white rounded-none border-[2px] border-black ml-4 shadow-[2px_2px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all" onClick={() => copyToClipboard(t.orderId)}>
                {copied ? <CopyCheck className="w-5 h-5" strokeWidth={3} /> : <Copy className="w-5 h-5" strokeWidth={3} />}
              </Button>
            </div>

            <div className="text-center bg-[#fafaf8] border-[3px] border-black p-6 inline-block brutal-shadow-sm transform rotate-1">
              <div className="font-black text-sm uppercase tracking-widest mb-2 border-b-[2px] border-black pb-1">TOTAL PAYMENT</div>
              <div className="text-5xl font-black text-black">{formatRupiah(t.denominationPrice)}</div>
            </div>
            
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="border-[3px] border-black bg-white rounded-none brutal-shadow-lg h-full">
            <CardHeader className="pb-4 border-b-[3px] border-black bg-primary">
              <CardTitle className="text-xl font-black uppercase flex items-center gap-3">
                <Gamepad2 className="w-6 h-6 text-black" strokeWidth={3} /> PRODUCT DETAILS
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="p-6 border-b-[3px] border-black bg-[#fafaf8]">
                <div className="font-black text-xs mb-2 uppercase tracking-widest">GAME / APP</div>
                <div className="font-black text-2xl uppercase leading-tight">{t.productName}</div>
              </div>
              <div className="p-6 border-b-[3px] border-black">
                <div className="font-black text-xs mb-2 uppercase tracking-widest">ITEM PURCHASED</div>
                <div className="font-black text-lg bg-accent text-white border-[2px] border-black px-3 py-1.5 inline-block shadow-[2px_2px_0px_#000]">
                  {t.denominationLabel}
                </div>
              </div>
              <div className="p-6">
                <div className="font-black text-xs mb-3 uppercase tracking-widest">TARGET ACCOUNT</div>
                <div className="flex items-center justify-between mb-3 border-[2px] border-black p-3 bg-white shadow-[2px_2px_0px_#000]">
                  <span className="font-bold text-sm uppercase">ID</span>
                  <span className="font-black text-lg">{t.targetId}</span>
                </div>
                {t.targetServer && (
                  <div className="flex items-center justify-between border-[2px] border-black p-3 bg-white shadow-[2px_2px_0px_#000]">
                    <span className="font-bold text-sm uppercase">SERVER</span>
                    <span className="font-black text-lg">{t.targetServer}</span>
                  </div>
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
          <Card className="border-[3px] border-black bg-white rounded-none brutal-shadow-lg h-full">
            <CardHeader className="pb-4 border-b-[3px] border-black bg-primary">
              <CardTitle className="text-xl font-black uppercase flex items-center gap-3">
                <Receipt className="w-6 h-6 text-black" strokeWidth={3} /> TRANSACTION DETAILS
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="p-6 border-b-[3px] border-black bg-[#fafaf8] flex items-center gap-4">
                <div className="bg-white border-[2px] border-black p-3 shadow-[2px_2px_0px_#000] shrink-0"><Clock className="w-6 h-6 text-black" strokeWidth={3} /></div>
                <div>
                  <div className="font-black text-xs mb-1 uppercase tracking-widest">DATE & TIME</div>
                  <div className="font-bold text-base uppercase">{format(new Date(t.createdAt), "dd MMM yyyy, HH:mm")}</div>
                </div>
              </div>
              <div className="p-6 border-b-[3px] border-black flex items-center gap-4">
                <div className="bg-white border-[2px] border-black p-3 shadow-[2px_2px_0px_#000] shrink-0"><CreditCard className="w-6 h-6 text-black" strokeWidth={3} /></div>
                <div>
                  <div className="font-black text-xs mb-1 uppercase tracking-widest">PAYMENT METHOD</div>
                  <div className="font-black text-base uppercase bg-primary px-2 border-[2px] border-black">{t.paymentMethod.replace('_', ' ')}</div>
                </div>
              </div>
              <div className="p-6 flex items-center gap-4 bg-[#fafaf8]">
                <div className="bg-white border-[2px] border-black p-3 shadow-[2px_2px_0px_#000] shrink-0"><Mail className="w-6 h-6 text-black" strokeWidth={3} /></div>
                <div className="overflow-hidden">
                  <div className="font-black text-xs mb-1 uppercase tracking-widest">CUSTOMER EMAIL</div>
                  <div className="font-bold text-base truncate">{t.customerEmail}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
      
      {t.status === 'pending' && (
        <div className="mt-12 flex justify-center">
          <Button size="lg" className="w-full md:w-auto min-w-[300px] h-16 text-xl font-black uppercase border-[3px] border-black bg-primary text-black hover:bg-primary brutal-shadow hover-brutal transition-all rounded-none">
            COMPLETE PAYMENT NOW
          </Button>
        </div>
      )}
    </div>
  );
}
