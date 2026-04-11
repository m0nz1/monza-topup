import { Link, useLocation } from "wouter";
import { ReactNode } from "react";
import { Search, ShoppingCart, User, Menu, Gamepad2, ReceiptText, Home as HomeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const navLinks = [
    { href: "/", label: "HOME", icon: HomeIcon },
    { href: "/products", label: "CATALOG", icon: Gamepad2 },
    { href: "/cek-pesanan", label: "TRACK ORDER", icon: Search },
    { href: "/transactions", label: "HISTORY", icon: ReceiptText },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#fafaf8] text-black font-sans">
      <header className="sticky top-0 z-50 w-full border-b-[3px] border-black bg-primary">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 transition-transform hover:-translate-y-0.5 active:translate-y-0">
              <div className="bg-black p-1.5 border-2 border-black shadow-[2px_2px_0px_white]">
                <Gamepad2 className="h-6 w-6 text-primary" />
              </div>
              <span className="font-black text-2xl tracking-tighter uppercase">
                TOPUP<span className="text-white drop-shadow-[1px_1px_0px_black]">STORE</span>
              </span>
            </Link>
            <nav className="hidden md:flex items-center gap-4 ml-4">
              {navLinks.map((link) => {
                const isActive = location === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-1 font-black text-sm uppercase tracking-wider transition-all border-2 border-transparent
                      ${isActive
                        ? "border-black bg-white shadow-[2px_2px_0px_0px_#000]"
                        : "hover:border-black hover:bg-white hover:shadow-[2px_2px_0px_0px_#000] -translate-y-0.5"
                      }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/checkout">
              <Button variant="outline" size="icon" className="rounded-none border-2 border-black bg-white hover:bg-primary shadow-[2px_2px_0px_0px_#000] hover:shadow-[1px_1px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] transition-all">
                <ShoppingCart className="h-5 w-5" />
              </Button>
            </Link>
            <Button variant="outline" size="icon" className="rounded-none border-2 border-black bg-white hover:bg-primary shadow-[2px_2px_0px_0px_#000] hover:shadow-[1px_1px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] transition-all">
              <User className="h-5 w-5" />
            </Button>
            
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="md:hidden rounded-none border-2 border-black bg-white hover:bg-primary shadow-[2px_2px_0px_0px_#000] hover:shadow-[1px_1px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] transition-all">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64 bg-white border-l-[3px] border-black rounded-none">
                <nav className="flex flex-col gap-4 mt-8">
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    const isActive = location === link.href;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={`flex items-center gap-3 px-4 py-3 font-black uppercase text-sm border-2 transition-all
                          ${isActive
                            ? "bg-primary border-black shadow-[4px_4px_0px_0px_#000]"
                            : "bg-white border-black hover:bg-primary hover:shadow-[4px_4px_0px_0px_#000] -translate-y-1"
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

      <main className="flex-1 w-full relative z-0 border-b-[3px] border-black">
        {/* Brutalist background patterns */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-5" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23000000' fill-opacity='1' fill-rule='evenodd'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3Ccircle cx='13' cy='13' r='3'/%3E%3C/g%3E%3C/svg%3E\")" }}></div>
        <div className="container mx-auto px-4 py-8 relative">
          {children}
        </div>
      </main>

      <footer className="bg-white py-12 mt-auto">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <Link href="/" className="flex items-center gap-2 mb-4">
                <div className="bg-black p-1 border-2 border-black">
                  <Gamepad2 className="h-5 w-5 text-primary" />
                </div>
                <span className="font-black text-xl tracking-tighter uppercase">
                  TOPUP<span className="text-primary drop-shadow-[1px_1px_0px_black]">STORE</span>
                </span>
              </Link>
              <p className="font-bold text-black max-w-sm border-l-[3px] border-primary pl-4">
                THE FASTEST AND MOST RELIABLE PLACE TO TOP UP YOUR FAVORITE GAMES.
              </p>
            </div>
            <div>
              <h4 className="font-black mb-4 text-black uppercase bg-primary inline-block px-2 py-1 border-2 border-black shadow-[2px_2px_0px_0px_#000]">QUICK LINKS</h4>
              <ul className="space-y-3 font-bold">
                <li><Link href="/products" className="hover:text-primary hover:underline hover:underline-offset-4 decoration-2 decoration-black transition-colors">CATALOG</Link></li>
                <li><Link href="/cek-pesanan" className="hover:text-primary hover:underline hover:underline-offset-4 decoration-2 decoration-black transition-colors">TRACK ORDER</Link></li>
                <li><Link href="/transactions" className="hover:text-primary hover:underline hover:underline-offset-4 decoration-2 decoration-black transition-colors">HISTORY</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-black mb-4 text-black uppercase bg-accent text-white inline-block px-2 py-1 border-2 border-black shadow-[2px_2px_0px_0px_#000]">SUPPORT</h4>
              <ul className="space-y-3 font-bold">
                <li><a href="#" className="hover:text-accent hover:underline hover:underline-offset-4 decoration-2 decoration-black transition-colors">FAQ</a></li>
                <li><a href="#" className="hover:text-accent hover:underline hover:underline-offset-4 decoration-2 decoration-black transition-colors">CONTACT US</a></li>
                <li><a href="#" className="hover:text-accent hover:underline hover:underline-offset-4 decoration-2 decoration-black transition-colors">TERMS OF SERVICE</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t-[3px] border-black mt-12 pt-8 text-center font-bold text-black uppercase">
            &copy; {new Date().getFullYear()} TOPUP STORE. ALL RIGHTS RESERVED.
          </div>
        </div>
      </footer>
    </div>
  );
}