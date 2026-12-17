import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
export default function Navbar() {
 return <header className="sticky top-0 z-50 border-b border-st-border bg-st-background"><nav className="mx-auto flex min-h-16 max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-3 lg:px-10">
 <Link to="/" className="flex items-center gap-2 font-heading text-xl font-bold"><span className="bg-st-accent p-1.5 text-black"><ArrowUpRight size={22}/></span> <span>SHARE<span className="text-st-accent">TANTRA.</span></span></Link>
 <div className="hidden gap-8 text-sm text-st-muted md:flex"><a href="#how-it-works" className="hover:text-white">How it works</a><a href="#categories" className="hover:text-white">Categories</a></div>
 <div className="flex items-center gap-4 text-sm"><Link to="/login">Login</Link><Link to="/register" className="rounded-md bg-st-accent px-4 py-2.5 font-bold text-black">Join now</Link></div>
 </nav></header>;
}
