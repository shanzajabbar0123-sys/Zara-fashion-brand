import { MapPin, Clock } from "lucide-react";

const StoreLocator = () => {
  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="font-serif-editorial text-3xl tracking-[0.2em] uppercase mb-2">Boutique Locator</h1>
      <p className="text-xs text-neutral-500 tracking-wider uppercase mb-10">Visit Zara Flagship Stores in Lahore</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-6">
          <div className="border border-neutral-200 p-6">
            <h3 className="text-xs font-semibold tracking-[0.2em] uppercase flex items-center gap-2">
              <MapPin className="w-4 h-4" /> Packages Mall Flagship
            </h3>
            <p className="text-xs text-neutral-600 mt-2">Main Walton Road, Lahore Cantt, Lahore, Pakistan</p>
            <p className="text-[11px] text-neutral-400 mt-2 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Mon – Sun: 11:00 AM – 11:00 PM
            </p>
          </div>

          <div className="border border-neutral-200 p-6">
            <h3 className="text-xs font-semibold tracking-[0.2em] uppercase flex items-center gap-2">
              <MapPin className="w-4 h-4" /> MM Alam Gulberg Atelier
            </h3>
            <p className="text-xs text-neutral-600 mt-2">MM Alam Road, Block C2 Gulberg III, Lahore</p>
            <p className="text-[11px] text-neutral-400 mt-2 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Mon – Sun: 12:00 PM – 10:00 PM
            </p>
          </div>
        </div>

        <div className="md:col-span-2 border border-neutral-200 h-96 overflow-hidden">
          <iframe
            title="Zara Lahore Store Map"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            src="https://openstreetmap.org"
          />
        </div>
      </div>
    </div>
  );
};

export default StoreLocator;