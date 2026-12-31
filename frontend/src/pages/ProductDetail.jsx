
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  doc,
  getDoc,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { useAuth } from "../context/AuthContext";
import { Star, ArrowLeft } from "lucide-react";

// Default photos if Firebase image is missing or broken
const DEFAULT_WOMAN_IMAGE =
  "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=85";

const DEFAULT_MAN_IMAGE =
  "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=1000&q=85";

const getFallbackImage = (category) => {
  return category?.toUpperCase() === "MAN"
    ? DEFAULT_MAN_IMAGE
    : DEFAULT_WOMAN_IMAGE;
};

// Read image from different possible Firestore field names
const getProductImage = (product) => {
  if (!product) return "";

  const possibleImages = [
    product.imageUrl,
    product.imageURL,
    product.image,
    product.photoURL,
    product.photoUrl,
    Array.isArray(product.images) ? product.images[0] : product.images,
  ];

  for (const item of possibleImages) {
    if (typeof item === "string" && item.trim()) {
      return item.trim();
    }

    if (item && typeof item === "object") {
      const url = item.url || item.imageUrl || item.downloadURL;
      if (typeof url === "string" && url.trim()) {
        return url.trim();
      }
    }
  }

  return "";
};

const FALLBACK_ITEMS = {
  "zara-1": {
    id: "zara-1",
    name: "STRUCTURED WOOL BLEND COAT",
    category: "WOMAN",
    price: 28900,
    description:
      "Long tailored lapel collar coat crafted from spun wool blend. Front welt pockets and tonal lining.",
    imageUrl: DEFAULT_WOMAN_IMAGE,
  },

  "zara-2": {
    id: "zara-2",
    name: "SATIN DRAPED EVENING DRESS",
    category: "WOMAN",
    price: 16500,
    description:
      "Midi dress with fluid asymmetric neckline and subtle sheen finish for evening occasions.",
    imageUrl: DEFAULT_WOMAN_IMAGE,
  },

  "zara-3": {
    id: "zara-3",
    name: "RELAXED LINEN SUIT BLAZER",
    category: "MAN",
    price: 22400,
    description:
      "Single-breasted blazer made of 100% European flax linen with notched lapels.",
    imageUrl: DEFAULT_MAN_IMAGE,
  },
};

const ProductDetail = ({ onAddToCart }) => {
  const { id } = useParams();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState("M");
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  useEffect(() => {
    const loadProductAndReviews = async () => {
      try {
        const snap = await getDoc(doc(db, "products", id));

        if (snap.exists()) {
          setProduct({ id: snap.id, ...snap.data() });
        } else {
          setProduct(FALLBACK_ITEMS[id] || FALLBACK_ITEMS["zara-1"]);
        }

        const revQ = query(
          collection(db, "reviews"),
          where("productId", "==", id)
        );

        const revSnap = await getDocs(revQ);

        setReviews(
          revSnap.docs.map((d) => ({
            id: d.id,
            ...d.data(),
          }))
        );
      } catch (error) {
        console.error("Product loading error:", error);
        setProduct(FALLBACK_ITEMS[id] || FALLBACK_ITEMS["zara-1"]);
      }
    };

    loadProductAndReviews();
  }, [id]);

  const handleAddReview = async (e) => {
    e.preventDefault();

    if (!user || !comment.trim()) return;

    try {
      const newRev = {
        productId: id,
        userId: user.uid,
        userName: user.displayName || user.email,
        rating: Number(rating),
        comment,
        createdAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, "reviews"), newRev);

      setReviews((previous) => [
        { id: docRef.id, ...newRev },
        ...previous,
      ]);

      setComment("");
    } catch (error) {
      console.error("Review submission error:", error);
      alert("Unable to submit review. Please try again.");
    }
  };

  if (!product) {
    return (
      <div className="p-20 text-center text-xs tracking-widest uppercase">
        Loading Garment...
      </div>
    );
  }

  const imageUrl =
    getProductImage(product) || getFallbackImage(product.category);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs tracking-widest uppercase mb-8 hover:opacity-60"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Collection
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="aspect-[3/4] bg-neutral-100 overflow-hidden">
          <img
            src={imageUrl}
            alt={product.name || "ZARA Fashion Product"}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = getFallbackImage(product.category);
            }}
          />
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-xs tracking-[0.25em] text-neutral-400 uppercase mb-2">
            {product.category}
          </p>

          <h1 className="font-serif-editorial text-3xl md:text-4xl tracking-[0.15em] uppercase mb-4">
            {product.name}
          </h1>

          <p className="text-lg font-medium mb-6">
            PKR {Number(product.price).toLocaleString()}
          </p>

          <p className="text-sm text-neutral-600 leading-relaxed mb-8">
            {product.description}
          </p>

          <div className="mb-8">
            <p className="text-[11px] tracking-widest uppercase mb-3">
              Select Size
            </p>

            <div className="flex gap-3">
              {["XS", "S", "M", "L", "XL"].map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`w-11 h-11 text-xs border cursor-pointer transition ${
                    selectedSize === size
                      ? "border-black bg-black text-white"
                      : "border-neutral-300 hover:border-black"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() =>
              onAddToCart({ ...product, size: selectedSize })
            }
            className="w-full bg-black text-white py-4 text-xs tracking-[0.25em] uppercase hover:bg-neutral-800 transition cursor-pointer"
          >
            Add to Shopping Bag
          </button>
        </div>
      </div>

      <div className="mt-20 pt-12 border-t border-neutral-200 max-w-2xl">
        <h2 className="font-serif-editorial text-2xl tracking-[0.2em] uppercase mb-6">
          Client Reviews ({reviews.length})
        </h2>

        {user ? (
          <form
            onSubmit={handleAddReview}
            className="mb-10 space-y-4 border border-neutral-200 p-6"
          >
            <div className="flex items-center gap-3">
              <label className="text-xs uppercase tracking-wider">
                Rating:
              </label>

              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="border border-neutral-300 px-2 py-1 text-xs"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Stars
                  </option>
                ))}
              </select>
            </div>

            <textarea
              required
              rows="3"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts on fit, fabric, and tailoring..."
              className="w-full border border-neutral-300 p-3 text-xs focus:outline-none focus:border-black"
            />

            <button
              type="submit"
              className="bg-black text-white px-6 py-2.5 text-xs tracking-widest uppercase cursor-pointer"
            >
              Submit Review
            </button>
          </form>
        ) : (
          <p className="text-xs text-neutral-500 mb-8">
            Please{" "}
            <Link to="/login" className="underline text-black">
              log in
            </Link>{" "}
            to post a review.
          </p>
        )}

        <div className="space-y-6">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="border-b border-neutral-100 pb-4"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {rev.userName}
                </span>

                <span className="flex items-center gap-1 text-xs">
                  {rev.rating}
                  <Star className="w-3 h-3 fill-black" />
                </span>
              </div>

              <p className="text-xs text-neutral-600">
                {rev.comment}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
