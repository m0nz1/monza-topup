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
      case 'success': return { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/20' };
      case 'processing': return { icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10 border-blue-500/20' };
      case 'failed': return { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10 border-destructive/20' };
      default: return { icon: Clock, color: 'text-orange-500', bg: 'bg-orange-500/10 border-orange-500/20' };
    }
  };

  // Sort descending
  const sortedTransactions = transactions ? [...transactions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) : [];

  return (
    <div className="max-w-4xl mx-auto pb-16">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight mb-2">Transaction History</h1>
          <p className="text-white/60">View all your past topups and purchases.</p>
        </div>
        <Link href="/cek-pesanan">
          <Button variant="outline" className="border-white/10 hover:bg-white/5">
            <Search className="w-4 h-4 mr-2" /> Track Specific Order
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}
        </div>
      ) : sortedTransactions.length === 0 ? (
        <div className="text-center py-24 bg-card/30 border border-white/5 rounded-3xl">
          <Receipt className="w-16 h-16 text-white/20 mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-2">No transactions yet</h3>
          <p className="text-white/60 mb-6">Looks like you haven't made any purchases.</p>
          <Link href="/products">
            <Button size="lg" className="font-bold">Browse Catalog</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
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
                  <Card className="border-white/10 bg-card/40 hover:bg-card/80 transition-colors cursor-pointer group">
                    <CardContent className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6">
                      <div className="flex items-center gap-4 w-full sm:w-auto">
                        <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                          <Gamepad2 className="w-7 h-7 text-white/50" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-white/50 mb-1">{t.orderId} • {format(new Date(t.createdAt), "MMM d, yyyy")}</div>
                          <h3 className="font-bold text-lg leading-tight truncate text-white group-hover:text-primary transition-colors">{t.productName}</h3>
                          <div className="text-sm text-white/70">{t.denominationLabel}</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between w-full sm:w-auto gap-6 sm:gap-8 border-t sm:border-t-0 border-white/10 pt-4 sm:pt-0">
                        <div className="text-left sm:text-right">
                          <div className="text-xs text-white/50 mb-1">Amount</div>
                          <div className="font-bold text-white text-lg">{formatRupiah(t.denominationPrice)}</div>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          <Badge className={`px-3 py-1.5 text-xs border ${statusClass.bg} ${statusClass.color} hover:bg-transparent`}>
                            <StatusIcon className="w-3.5 h-3.5 mr-1.5" />
                            <span className="capitalize">{t.status}</span>
                          </Badge>
                          <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-primary transition-colors hidden sm:block" />
                        </div>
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