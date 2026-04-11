import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] w-full flex items-center justify-center py-16">
      <div className="text-center bg-white border-[4px] border-black brutal-shadow-lg p-12 md:p-24 max-w-2xl w-full mx-4 relative overflow-visible">
        <div className="absolute -top-8 -left-8 bg-primary text-black font-black text-6xl px-4 py-2 border-[4px] border-black shadow-[6px_6px_0px_#000] rotate-[-10deg] z-10">
          404
        </div>
        <div className="absolute -bottom-6 -right-6 bg-destructive text-white font-black text-2xl px-4 py-2 border-[4px] border-black shadow-[6px_6px_0px_#000] rotate-[5deg] z-10">
          OOPS!
        </div>
        
        <h1 className="text-5xl md:text-7xl font-black text-black uppercase mb-6 tracking-tighter">PAGE NOT FOUND</h1>
        
        <p className="mt-4 text-xl font-bold text-black uppercase mb-12 bg-[#fafaf8] p-4 border-[3px] border-black brutal-shadow-sm">
          THE PAGE YOU ARE LOOKING FOR DOES NOT EXIST OR HAS BEEN MOVED.
        </p>

        <Link href="/">
          <Button size="lg" className="h-16 px-12 text-xl font-black uppercase rounded-none border-[4px] border-black bg-primary text-black hover:bg-primary shadow-[6px_6px_0px_0px_#000] hover:shadow-[2px_2px_0px_0px_#000] hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
            BACK TO HOME
          </Button>
        </Link>
      </div>
    </div>
  );
}