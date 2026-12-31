
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  getDocs,
  orderBy,
  query,
} from "firebase/firestore";

import { db } from "../config/firebase";
import { runHybridSearch } from "../utils/hybridSearch";

import {
  Search,
  SlidersHorizontal,
  Sparkles,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";

// Fashion image collection
const IMAGES = {
  hero: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1800&auto=format&fit=crop&q=85",

  coat: "https://images.unsplash.com/photo-1548624149-fb1c1e9b1a6d?w=800&auto=format&fit=crop&q=85",

  dress: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=800&auto=format&fit=crop&q=85",

  blazer: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=85",

  bag: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&auto=format&fit=crop&q=85",

  shirt: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800&auto=format&fit=crop&q=85",

  trousers: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&auto=format&fit=crop&q=85",
};

const SAMPLE_PRODUCTS = [
  {
    id: "zara-1",
    name: "STRUCTURED WOOL BLEND COAT",
    category: "WOMAN",
    price: 28900,
    description: "Elegant tailored wool blend coat.",
    imageUrl: IMAGES.coat,
    tags: ["winter", "formal", "coat", "outerwear"],
    stock: 12,
  },
  {
    id: "zara-2",
    name: "SATIN EVENING DRESS",
    category: "WOMAN",
    price: 16500,
    description: "Elegant satin evening dress.",
    imageUrl: IMAGES.dress,
    tags: ["party", "evening", "satin"],
    stock: 8,
  },
  {
    id: "zara-3",
    name: "RELAXED LINEN BLAZER",
    category: "MAN",
    price: 22400,
    description: "Modern tailored linen blazer.",
    imageUrl: IMAGES.blazer,
    tags: ["formal", "summer", "office"],
    stock: 15,
  },
  {
    id: "zara-4",
    name: "LEATHER CROSSBODY BAG",
    category: "ACCESSORIES",
    price: 11900,
    description: "Minimal leather crossbody bag.",
    imageUrl: IMAGES.bag,
    tags: ["bag", "casual", "leather"],
    stock: 20,
  },
  {
    id: "zara-5",
    name: "OVERSIZED POPLIN SHIRT",
    category: "WOMAN",
    price: 8900,
    description: "Classic cotton poplin shirt.",
    imageUrl: IMAGES.shirt,
    tags: ["casual", "office", "summer"],
    stock: 25,
  },
  {
    id: "zara-6",
    name: "WIDE LEG TROUSERS",
    category: "MAN",
    price: 12500,
    description: "Comfortable tailored trousers.",
    imageUrl: IMAGES.trousers,
    tags: ["formal", "office", "trousers"],
    stock: 14,
  },
];

// Handle different image field names from Firestore
const getProductImage = (product) => {
  return (
    product.imageUrl ||
    product.imageURL ||
    product.image ||
    product.photoURL ||
    IMAGES.hero
  );
};

const Home = ({ onAddToCart }) => {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("ALL");
  const [maxPrice, setMaxPrice] = useState(50000);
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const q = query(
          collection(db, "products"),
          orderBy("createdAt", "desc")
        );

        const snapshot = await getDocs(q);

        const firestoreProducts = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        const sampleIds = new Set(
          SAMPLE_PRODUCTS.map((item) => item.id)
        );

        const uniqueProducts = firestoreProducts.filter(
          (item) => !sampleIds.has(item.id)
        );

        setProducts(
          uniqueProducts.length
            ? [...uniqueProducts, ...SAMPLE_PRODUCTS]
            : SAMPLE_PRODUCTS
        );
      } catch (error) {
        console.error("Product loading error:", error);
        setProducts(SAMPLE_PRODUCTS);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const displayedProducts = runHybridSearch(products, {
    query: searchQuery,
    category,
    maxPrice: Number(maxPrice),
    sortBy,
  });

  return (
    <main className="bg-white text-neutral-900">

      {/* HERO SECTION */}
      <section className="relative min-h-[650px] h-[75vh] flex items-center overflow-hidden bg-neutral-900">

        <img
          src={IMAGES.hero}
          alt="ZARA fashion editorial"
          className="absolute inset-0 w-full h-full object-cover object-center"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />

        <div className="absolute inset-0 bg-black/40" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-8 md:px-16 text-white">

          <p className="text-xs tracking-[0.4em] uppercase mb-6">
            New Season Collection
          </p>

          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl leading-tight mb-7">
            The Art of
            <br />
            Modern Style
          </h1>

          <p className="text-sm md:text-base text-neutral-200 max-w-md mb-9">
            Discover timeless silhouettes and contemporary
            fashion designed for every moment.
          </p>

          <a
            href="#catalog"
            className="inline-flex items-center gap-4 bg-white text-black px-8 py-4 text-xs tracking-[0.2em] uppercase hover:bg-neutral-200 transition"
          >
            Explore Collection
            <ArrowRight size={16} />
          </a>

        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16 text-center">

        <p className="text-[10px] tracking-[0.4em] uppercase text-neutral-500 mb-4">
          Discover Zara
        </p>

        <h2 className="font-serif text-3xl md:text-5xl">
          Redefining Everyday Elegance
        </h2>

        <p className="text-sm text-neutral-500 max-w-xl mx-auto mt-5 leading-7">
          Explore thoughtfully selected fashion essentials,
          statement pieces and timeless accessories.
        </p>

      </section>

      {/* CATALOG */}
      <section
        id="catalog"
        className="max-w-7xl mx-auto px-6 md:px-10 pb-20"
      >

        <div className="flex flex-col lg:flex-row justify-between gap-7 border-b border-neutral-200 pb-7">

          {/* CATEGORY FILTER */}
          <div className="flex flex-wrap gap-6 items-center">

            {["ALL", "WOMAN", "MAN", "ACCESSORIES"].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`text-xs tracking-[0.18em] pb-2 uppercase transition ${
                  category === cat
                    ? "border-b-2 border-black text-black font-semibold"
                    : "text-neutral-400 hover:text-black"
                }`}
              >
                {cat}
              </button>
            ))}

          </div>

          {/* SEARCH */}
          <div className="w-full lg:w-[390px]">

            <div className="relative">

              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
              />

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, styles..."
                className="w-full border border-neutral-300 py-3 pl-10 pr-4 text-xs outline-none focus:border-black"
              />

            </div>

            {searchQuery && (
              <p className="flex items-center gap-2 mt-2 text-[10px] text-neutral-500">
                <Sparkles size={13} />
                Hybrid Search: Keyword + Fuzzy + Semantic
              </p>
            )}

          </div>

        </div>

        {/* FILTER AND SORT */}
        <div className="flex flex-wrap justify-between items-center gap-5 py-7">

          <div className="flex items-center gap-4">

            <SlidersHorizontal size={16} />

            <label className="text-xs tracking-wider">
              MAX PRICE: PKR{" "}
              {Number(maxPrice).toLocaleString()}
            </label>

            <input
              type="range"
              min="5000"
              max="50000"
              step="1000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="accent-black cursor-pointer w-24 md:w-36"
            />

          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-neutral-300 px-4 py-3 text-xs uppercase outline-none"
          >
            <option value="newest">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

        </div>

        {/* PRODUCTS */}
        {loading ? (

          <div className="py-24 text-center">
            <p className="text-xs tracking-[0.3em] uppercase text-neutral-500">
              Loading Collection...
            </p>
          </div>

        ) : displayedProducts.length === 0 ? (

          <div className="py-24 text-center">
            <Search
              size={30}
              className="mx-auto mb-4 text-neutral-300"
            />

            <p className="text-sm text-neutral-500">
              No products found. Try another search.
            </p>
          </div>

        ) : (

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-14">

            {displayedProducts.map((product) => (

              <article
                key={product.id}
                className="group"
              >

                <Link
                  to={`/product/${product.id}`}
                  className="block relative aspect-[3/4] bg-neutral-100 overflow-hidden"
                >

                  <img
                    src={getProductImage(product)}
                    alt={product.name || "Fashion product"}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = IMAGES.hero;
                    }}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />

                  <span className="absolute top-4 left-4 bg-white px-3 py-2 text-[9px] tracking-[0.2em] uppercase">
                    {product.category || "COLLECTION"}
                  </span>

                </Link>

                <div className="flex justify-between items-start gap-3 pt-5">

                  <div className="min-w-0">

                    <Link
                      to={`/product/${product.id}`}
                      className="text-xs font-medium tracking-[0.12em] uppercase hover:underline"
                    >
                      {product.name || "Fashion Product"}
                    </Link>

                    <p className="text-xs text-neutral-500 mt-2">
                      PKR{" "}
                      {Number(product.price || 0).toLocaleString()}
                    </p>

                  </div>

                  <button
                    onClick={() => onAddToCart?.(product)}
                    className="shrink-0 flex items-center gap-2 bg-black text-white px-4 py-3 text-[10px] uppercase tracking-wider hover:bg-neutral-700 transition"
                  >
                    <ShoppingBag size={14} />
                    Add
                  </button>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

    </main>
  );
};

export default Home;
