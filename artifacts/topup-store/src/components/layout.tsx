import { Link, useLocation } from "wouter";
import { ReactNode } from "react";
import { Search, ShoppingCart, User, Menu, Gamepad2, ReceiptText, Home as HomeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const navLinks = [
    { href: "/", label: "Home", icon: HomeIcon },
    { href: "/products", label: "Catalog", icon: Gamepad2 },
    { href: "/cek-pesanan", label: "Cek Pesanan", icon: Search },
    { href: "/transactions", label: "History", icon: ReceiptText },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
              <div className="bg-primary p-1.5 rounded-lg">
                <Gamepad2 className="h-6 w-6 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                TopUp<span className="text-primary">Store</span>
              </span>
            </Link>
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    location === link.href
                      ? "bg-white/10 text-white"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/checkout">
              <Button variant="ghost" size="icon" className="text-white/70 hover:text-white hover:bg-white/10 rounded-full">
                <ShoppingCart className="h-5 w-5" />
              </Button>
            </Link>
            <Button variant="ghost" size="icon" className="text-white/70 hover:text-white hover:bg-white/10 rounded-full">
              <User className="h-5 w-5" />
            </Button>
            
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden text-white/70 hover:text-white hover:bg-white/10 rounded-full">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64 bg-card border-white/10">
                <nav className="flex flex-col gap-2 mt-8">
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                          location === link.href
                            ? "bg-primary/20 text-primary"
                            : "text-white/70 hover:text-white hover:bg-white/5"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        {link.label}
                      </Link>
                    );
                  })}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full relative z-0">
        <div className="absolute inset-0 pointer-events-none overflow-hidden h-[100vh]">
          <div className="absolute -top-[30%] -left-[10%] w-[50%] h-[50%] rounded-full bg-primary/20 blur-[120px]" />
          <div className="absolute top-[20%] -right-[20%] w-[60%] h-[60%] rounded-full bg-accent/10 blur-[120px]" />
        </div>
        <div className="container mx-auto px-4 py-8 relative">
          {children}
        </div>
      </main>

      <footer className="border-t border-white/10 bg-card py-12 mt-auto">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <Link href="/" className="flex items-center gap-2 mb-4">
                <Gamepad2 className="h-6 w-6 text-primary" />
                <span className="font-bold text-xl tracking-tight">
                  TopUp<span className="text-primary">Store</span>
                </span>
              </Link>
              <p className="text-white/60 max-w-sm">
                The fastest and most reliable place to top up your favorite games and digital vouchers in Indonesia.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-white">Quick Links</h4>
              <ul className="space-y-2">
                <li><Link href="/products" className="text-white/60 hover:text-primary transition-colors">Catalog</Link></li>
                <li><Link href="/cek-pesanan" className="text-white/60 hover:text-primary transition-colors">Cek Pesanan</Link></li>
                <li><Link href="/transactions" className="text-white/60 hover:text-primary transition-colors">History</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-white">Support</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-white/60 hover:text-primary transition-colors">FAQ</a></li>
                <li><a href="#" className="text-white/60 hover:text-primary transition-colors">Contact Us</a></li>
                <li><a href="#" className="text-white/60 hover:text-primary transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 mt-12 pt-8 text-center text-white/40 text-sm">
            &copy; {new Date().getFullYear()} TopUp Store. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}