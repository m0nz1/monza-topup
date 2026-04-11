import { Link } from "wouter";
import { motion } from "framer-motion";
import { Search, Receipt, Clock, CheckCircle2, XCircle, ChevronRight, Gamepad2 } from "lucide-react";
import { useListTransactions, getListTransactionsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function Transactions() {
  const { data: transactions, isLoading } = useListTransactions({ 
    query: { queryKey: getListTransactionsQueryKey() } 
  });

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'success': return { icon: CheckCircle2, color: 'text-black', bg: 'bg-emerald-400' };
      case 'processing': return { icon: Clock, color: 'text-white', bg: 'bg-blue-600' };
      case 'failed': return { icon: XCircle, color: 'text-white', bg: 'bg-destructive' };
      default: return { icon: Clock, color: 'text-white', bg: 'bg-orange-500' };
    }
  };

  // Sort descending
  const sortedTransactions = transactions ? [...transactions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) : [];

  return (
    <div className="max-w-4xl mx-auto pb-16">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 border-b-[4px] border-black pb-4 gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight mb-2 uppercase">TRANSACTION HISTORY</h1>
          <p className="font-bold text-lg bg-primary px-2 py-1 inline-block border-[2px] border-black brutal-shadow-sm uppercase">VIEW ALL YOUR PAST TOPUPS AND PURCHASES.</p>
        </div>
        <Link href="/cek-pesanan">
          <Button variant="outline" className="border-[3px] border-black rounded-none font-black uppercase brutal-shadow hover-brutal h-12 bg-white">
            <Search className="w-5 h-5 mr-2" strokeWidth={3} /> TRACK SPECIFIC ORDER
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-32 w-full border-[3px] border-black rounded-none brutal-shadow" />)}
        </div>
      ) : sortedTransactions.length === 0 ? (
        <div className="text-center py-24 bg-white border-[3px] border-black brutal-shadow-lg">
          <div className="bg-primary border-[3px] border-black w-24 h-24 flex items-center justify-center mx-auto mb-6 brutal-shadow-sm">
            <Receipt className="w-12 h-12 text-black" strokeWidth={3} />
          </div>
          <h3 className="text-3xl font-black uppercase mb-2 bg-white inline-block">NO TRANSACTIONS YET</h3>
          <p className="font-bold text-lg mb-8 uppercase">LOOKS LIKE YOU HAVEN'T MADE ANY PURCHASES.</p>
          <Link href="/products">
            <Button size="lg" className="border-[3px] border-black bg-primary text-black hover:bg-primary/90 font-black uppercase rounded-none brutal-shadow hover-brutal transition-all h-14 px-8 text-lg">BROWSE CATALOG</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedTransactions.map((t, i) => {
            const StatusIcon = getStatusConfig(t.status).icon;
            const statusClass = getStatusConfig(t.status);

            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.05, 0.5) }}
              >
                <Link href={`/transactions/${t.id}`}>
                  <Card className="border-[3px] border-black bg-white rounded-none brutal-shadow hover-brutal transition-all cursor-pointer group">
                    <CardContent className="p-0 flex flex-col sm:flex-row">
                      
                      <div className="p-6 flex-1 flex flex-col sm:flex-row items-start sm:items-center gap-6">
                        <div className="w-16 h-16 bg-primary border-[3px] border-black flex items-center justify-center shrink-0 brutal-shadow-sm group-hover:-translate-y-1 transition-transform">
                          <Gamepad2 className="w-8 h-8 text-black" strokeWidth={3} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap gap-2 mb-2">
                            <span className="text-xs font-black uppercase bg-black text-white px-2 py-0.5 border-[2px] border-black">{t.orderId}</span>
                            <span className="text-xs font-bold uppercase bg-[#fafaf8] border-[2px] border-black px-2 py-0.5">{format(new Date(t.createdAt), "MMM d, yyyy")}</span>
                          </div>
                          <h3 className="font-black text-xl leading-tight truncate uppercase mb-1">{t.productName}</h3>
                          <div className="text-sm font-bold uppercase">{t.denominationLabel}</div>
                        </div>
                      </div>

                      <div className="p-6 bg-[#fafaf8] border-t-[3px] sm:border-t-0 sm:border-l-[3px] border-black flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-4 sm:w-48 shrink-0">
                        <div className="text-left sm:text-right">
                          <div className="text-xs font-black uppercase mb-1">AMOUNT</div>
                          <div className="font-black text-xl">{formatRupiah(t.denominationPrice)}</div>
                        </div>
                        
                        <div className={`px-3 py-1 font-black text-xs uppercase border-[2px] border-black flex items-center shadow-[2px_2px_0px_#000] ${statusClass.bg} ${statusClass.color}`}>
                          <StatusIcon className="w-4 h-4 mr-1.5" strokeWidth={3} />
                          <span>{t.status}</span>
                        </div>
                      </div>

                      <div className="hidden sm:flex bg-black w-12 items-center justify-center text-white group-hover:bg-primary group-hover:text-black transition-colors">
                        <ChevronRight className="w-8 h-8" strokeWidth={4} />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}