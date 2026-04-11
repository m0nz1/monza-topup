import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Search, Receipt, Clock, CheckCircle2, XCircle, ChevronRight, Gamepad2, AlertCircle } from "lucide-react";
import { useListTransactions, getListTransactionsQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function OrderLookup() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  
  const { data: transactions, isLoading } = useListTransactions({ 
    query: { queryKey: getListTransactionsQueryKey() } 
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setHasSearched(true);
  };

  const filteredTransactions = hasSearched && transactions 
    ? transactions.filter(t => 
        t.orderId.toLowerCase().includes(searchQuery.toLowerCase()) || 
        t.customerEmail.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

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

  return (
    <div className="max-w-3xl mx-auto pb-16 pt-8">
      <div className="text-center space-y-4 mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/20 text-primary mb-2">
          <Search className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-black tracking-tight">Track Your Order</h1>
        <p className="text-white/60 text-lg max-w-lg mx-auto">
          Enter your Order ID or Email address to check the status of your purchase.
        </p>
      </div>

      <Card className="border-white/10 bg-card/50 backdrop-blur-xl shadow-2xl overflow-hidden mb-12">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent to-primary" />
        <CardContent className="p-8 md:p-10">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Receipt className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
              <Input 
                placeholder="Enter Order ID (e.g. ORD-...) or Email" 
                className="pl-12 h-14 bg-background/80 border-white/10 focus:border-primary text-lg rounded-xl"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button type="submit" size="lg" className="h-14 px-8 text-lg font-bold rounded-xl shadow-[0_0_20px_-5px_hsl(var(--primary))]">
              Track Order
            </Button>
          </form>
        </CardContent>
      </Card>

      {hasSearched && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            Search Results <Badge variant="secondary">{filteredTransactions.length}</Badge>
          </h2>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2].map(i => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="text-center py-16 bg-card/30 border border-white/5 rounded-3xl">
              <AlertCircle className="w-12 h-12 text-white/20 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">No orders found</h3>
              <p className="text-white/60">We couldn't find any orders matching your search.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTransactions.map((t, i) => {
                const StatusIcon = getStatusConfig(t.status).icon;
                const statusClass = getStatusConfig(t.status);

                return (
                  <motion.div
                    key={t.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Link href={`/transactions/${t.id}`}>
                      <Card className="border-white/10 bg-card/40 hover:bg-card/80 transition-colors cursor-pointer group">
                        <CardContent className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6">
                          <div className="flex items-center gap-4 w-full sm:w-auto">
                            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                              <Gamepad2 className="w-6 h-6 text-white/50" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-xs text-white/50 mb-1">{t.orderId} • {format(new Date(t.createdAt), "MMM d, yyyy")}</div>
                              <h3 className="font-bold text-lg leading-tight truncate">{t.productName}</h3>
                              <div className="text-sm text-white/70">{t.denominationLabel}</div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between w-full sm:w-auto gap-6 sm:gap-8">
                            <div className="text-left sm:text-right">
                              <div className="text-xs text-white/50 mb-1">Amount</div>
                              <div className="font-bold text-primary">{formatRupiah(t.denominationPrice)}</div>
                            </div>
                            
                            <Badge className={`px-3 py-1 text-xs border ${statusClass.bg} ${statusClass.color} hover:bg-transparent`}>
                              <StatusIcon className="w-3 h-3 mr-1.5" />
                              <span className="capitalize">{t.status}</span>
                            </Badge>

                            <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-primary transition-colors hidden sm:block" />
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
      )}
    </div>
  );
}