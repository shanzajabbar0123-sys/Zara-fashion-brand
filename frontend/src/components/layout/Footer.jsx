import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="border-t border-neutral-200 bg-neutral-50 mt-24">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-10 text-xs tracking-widest uppercase">
        <div>
          <h3 className="font-serif-editorial text-2xl tracking-[0.25em] mb-4">ZARA</h3>
          <p className="text-neutral-500 leading-relaxed normal-case tracking-normal text-sm">
            Contemporary silhouettes, timeless tailoring, and curated seasonal edits crafted for modern wardrobes.
          </p>
        </div>
        <div>
          <p className="font-semibold mb-4">Client Services</p>
          <ul className="space-y-2.5 text-neutral-500">
            <li><Link to="/support" className="hover:text-black">Live Concierge Chat</Link></li>
            <li><Link to="/profile" className="hover:text-black">Track Your Order</Link></li>
            <li><Link to="/stores" className="hover:text-black">Boutique Locator</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold mb-4">Collections</p>
          <ul className="space-y-2.5 text-neutral-500">
            <li>Woman Editorial</li>
            <li>Man Tailoring</li>
            <li>TRF & Accessories</li>
          </ul>
        </div>
        <div>
          <p className="font-semibold mb-4">Flagship Lahore</p>
          <p className="text-neutral-500 normal-case tracking-normal text-sm">
            Packages Mall & MM Alam Road, Lahore, Pakistan
          </p>
        </div>
      </div>
      <div className="border-t border-neutral-200 py-6 text-center text-[11px] tracking-[0.2em] text-neutral-400 uppercase">
        © {new Date().getFullYear()} ZARA FASHION HOUSE — ALL RIGHTS RESERVED
      </div>
    </footer>
  );
};

export default Footer;