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
      case 'success': return { icon: CheckCircle2, color: 'text-black', bg: 'bg-emerald-400' };
      case 'processing': return { icon: Clock, color: 'text-white', bg: 'bg-blue-600' };
      case 'failed': return { icon: XCircle, color: 'text-white', bg: 'bg-destructive' };
      default: return { icon: Clock, color: 'text-white', bg: 'bg-orange-500' };
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-16 pt-8">
      <div className="text-center space-y-6 mb-12">
        <div className="inline-flex items-center justify-center w-24 h-24 bg-primary border-[4px] border-black shadow-[6px_6px_0px_#000] mb-4 transform -rotate-3">
          <Search className="w-12 h-12 text-black" strokeWidth={4} />
        </div>
        <h1 className="text-5xl md:text-6xl font-black tracking-tight uppercase">TRACK YOUR ORDER</h1>
        <p className="font-bold text-xl max-w-xl mx-auto bg-white border-[3px] border-black p-3 brutal-shadow-sm uppercase">
          ENTER YOUR ORDER ID OR EMAIL ADDRESS TO CHECK THE STATUS OF YOUR PURCHASE.
        </p>
      </div>

      <Card className="border-[4px] border-black bg-accent rounded-none brutal-shadow-lg mb-16 relative overflow-visible">
        <div className="absolute -top-4 -right-4 bg-primary text-black font-black uppercase px-4 py-2 border-[3px] border-black shadow-[4px_4px_0px_#000] rotate-6 z-10">
          FIND IT NOW!
        </div>
        <CardContent className="p-8 md:p-12">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-6">
            <div className="relative flex-1">
              <Receipt className="absolute left-5 top-1/2 -translate-y-1/2 h-8 w-8 text-black" strokeWidth={3} />
              <Input 
                placeholder="ENTER ORDER ID OR EMAIL..." 
                className="pl-16 h-20 bg-white border-[4px] border-black focus:border-black focus:ring-0 text-xl font-black uppercase rounded-none brutal-shadow focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-[2px_2px_0px_#000] transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button type="submit" size="lg" className="h-20 px-10 text-2xl font-black uppercase rounded-none border-[4px] border-black bg-primary text-black hover:bg-primary shadow-[6px_6px_0px_0px_#000] hover:shadow-[2px_2px_0px_0px_#000] hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
              TRACK
            </Button>
          </form>
        </CardContent>
      </Card>

      {hasSearched && (
        <div className="space-y-8">
          <h2 className="text-3xl font-black uppercase flex items-center gap-4 border-b-[4px] border-black pb-4">
            SEARCH RESULTS <span className="bg-primary text-black px-3 py-1 border-[3px] border-black brutal-shadow-sm">{filteredTransactions.length}</span>
          </h2>

          {isLoading ? (
            <div className="space-y-6">
              {[1, 2].map(i => <Skeleton key={i} className="h-32 w-full border-[4px] border-black rounded-none brutal-shadow" />)}
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="text-center py-20 bg-white border-[4px] border-black brutal-shadow-lg">
              <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-6" strokeWidth={3} />
              <h3 className="text-3xl font-black mb-4 uppercase bg-black text-white inline-block px-4 py-1 border-[2px] border-black">NO ORDERS FOUND</h3>
              <p className="font-bold text-xl uppercase">WE COULDN'T FIND ANY ORDERS MATCHING YOUR SEARCH.</p>
            </div>
          ) : (
            <div className="space-y-6">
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
                      <Card className="border-[3px] border-black bg-white rounded-none brutal-shadow hover-brutal transition-all cursor-pointer group">
                        <CardContent className="p-0 flex flex-col sm:flex-row">
                          <div className="p-6 flex-1 flex flex-col sm:flex-row items-start sm:items-center gap-6">
                            <div className="w-16 h-16 bg-accent border-[3px] border-black flex items-center justify-center shrink-0 brutal-shadow-sm group-hover:-translate-y-1 transition-transform">
                              <Gamepad2 className="w-8 h-8 text-white" strokeWidth={3} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap gap-2 mb-2">
                                <span className="text-xs font-black uppercase bg-black text-white px-2 py-0.5 border-[2px] border-black">{t.orderId}</span>
                                <span className="text-xs font-bold uppercase bg-[#fafaf8] border-[2px] border-black px-2 py-0.5">{format(new Date(t.createdAt), "MMM d, yyyy")}</span>
                              </div>
                              <h3 className="font-black text-2xl leading-tight truncate uppercase mb-1">{t.productName}</h3>
                              <div className="text-base font-bold uppercase">{t.denominationLabel}</div>
                            </div>
                          </div>

                          <div className="p-6 bg-[#fafaf8] border-t-[3px] sm:border-t-0 sm:border-l-[3px] border-black flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-4 sm:w-56 shrink-0">
                            <div className="text-left sm:text-right">
                              <div className="text-xs font-black uppercase mb-1">AMOUNT</div>
                              <div className="font-black text-2xl text-black bg-primary px-2 border-[2px] border-black">{formatRupiah(t.denominationPrice)}</div>
                            </div>
                            
                            <div className={`px-4 py-1.5 font-black text-sm uppercase border-[3px] border-black flex items-center shadow-[2px_2px_0px_#000] ${statusClass.bg} ${statusClass.color}`}>
                              <StatusIcon className="w-5 h-5 mr-2" strokeWidth={3} />
                              <span>{t.status}</span>
                            </div>
                          </div>

                          <div className="hidden sm:flex bg-black w-16 items-center justify-center text-white group-hover:bg-primary group-hover:text-black border-l-[3px] border-black transition-colors">
                            <ChevronRight className="w-10 h-10" strokeWidth={4} />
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