import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";
import { FaStar } from "react-icons/fa";
import {
  FaFacebookF,
  FaFacebookMessenger,
  FaInstagram,
  FaWhatsapp,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { FiCopy, FiShare2 } from "react-icons/fi";
import { IoClose, IoChevronBack, IoChevronForward } from "react-icons/io5";
import { api } from "../lib/api";
import { useProducts } from "../hooks/useProducts";

const VIEW_LABELS = ["Front", "Back", "Side", "Fabric"];

const SingleProductPage = () => {
  const { id } = useParams();
  const { products } = useProducts();
  const product = products.find((p) => String(p.id) === String(id));

  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("M");
  const [pincode, setPincode] = useState("");
  const [deliveryMsg, setDeliveryMsg] = useState("");
  const [pincodeError, setPincodeError] = useState("");
  const [checkingPincode, setCheckingPincode] = useState(false);
  const [showShareSheet, setShowShareSheet] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxPaused, setLightboxPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);

  useEffect(() => {
    if (product?.images?.[0]) {
      setSelectedImage(product.images[0]);
    }
  }, [product]);

  const productReviews = useMemo(() => {
    if (!product) return [];
    try {
      const reviews = JSON.parse(localStorage.getItem("reviews") || "[]");
      return reviews
        .filter((review) => Number(review.productId) === Number(product.id))
        .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
    } catch {
      return [];
    }
  }, [product]);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const list = product.images?.length ? product.images : [product.image].filter(Boolean);
    return list.map((src, i) => ({
      label: VIEW_LABELS[i] || `View ${i + 1}`,
      src,
    }));
  }, [product]);

  useEffect(() => {
    if (!product) setLightboxOpen(false);
  }, [product]);

  useEffect(() => {
    if (!lightboxOpen || !product?.images?.length) return;
    const i = Math.min(lightboxIndex, product.images.length - 1);
    const src = product.images[i];
    if (src) setSelectedImage(src);
  }, [lightboxOpen, lightboxIndex, product]);

  useEffect(() => {
    if (!lightboxOpen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [lightboxOpen]);

  const slideIntervalMs = 3800;
  useEffect(() => {
    if (!lightboxOpen || !galleryImages.length || lightboxPaused) return;
    const t = setInterval(() => {
      setLightboxIndex((i) => (i + 1) % galleryImages.length);
    }, slideIntervalMs);
    return () => clearInterval(t);
  }, [lightboxOpen, lightboxPaused, galleryImages.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft")
        setLightboxIndex((i) => (i - 1 + galleryImages.length) % galleryImages.length);
      if (e.key === "ArrowRight") setLightboxIndex((i) => (i + 1) % galleryImages.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, galleryImages.length]);

  /** Placeholder copy only; photos are always from this product’s gallery (no other SKU). */
  const seededDemoReviews = useMemo(() => {
    if (!product) return [];
    const imgs = product.images?.length ? product.images : [product.image].filter(Boolean);
    if (!imgs.length) return [];
    const hero = imgs[0];
    const detail = imgs[3] || imgs[0];
    return [
      {
        id: `demo-${product.id}-1`,
        userName: "Sakshi",
        rating: 5,
        comment: `Bought this exact piece (${product.name}). Matches the photos and description.`,
        image: hero,
      },
      {
        id: `demo-${product.id}-2`,
        userName: "Ritika",
        rating: 4,
        comment: `Fabric and finish look like the listing. Happy with #${product.id}.`,
        image: detail,
      },
      {
        id: `demo-${product.id}-3`,
        userName: "Anuj",
        rating: 5,
        comment: `Quality is solid for this SKU — only referring to the item on this page.`,
        image: hero,
      },
    ];
  }, [product]);

  const mayAlsoLike = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && (p.category === product.category || p.wear === product.wear))
      .slice(0, 9);
  }, [product]);

  if (!product) {
    return (
      <div className="text-center mt-20">
        <h2 className="text-2xl font-bold">Product Not Found</h2>
        <p>Check if the product exists or the link is correct.</p>
      </div>
    );
  }

  const discountPercent = 15;
  const discountedPrice = Math.floor(product.price * (1 - discountPercent / 100));
  const isAccessory = product.category === "accessories";
  const isWomen = product.category === "women";
  const hasChestPad = isWomen && !/saree|suit|salwar/i.test(product.name);
  const isReturnable = Number(product.id) % 3 !== 0;
  const allReviews =
    productReviews.length > 0 ? productReviews : [...productReviews, ...seededDemoReviews];
  const mainImage = selectedImage || product.images[0];

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const exist = cart.find(
      (item) => item.id === product.id && item.size === selectedSize
    );
    let updated;
    if (exist) {
      updated = cart.map((item) =>
        item.id === product.id && item.size === selectedSize
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      updated = [
        ...cart,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          img: product.images[0],
          size: selectedSize,
          quantity,
        },
      ];
    }
    localStorage.setItem("cart", JSON.stringify(updated));
    alert("Your product is added to the cart 🛒");
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert("Product link copied to clipboard 🔗");
    } catch {
      alert("Unable to copy link right now.");
    }
  };

  const openShareUrl = (platform) => {
    const link = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`Check out this product: ${product.name}`);

    const urls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${link}`,
      messenger: `https://www.facebook.com/dialog/send?link=${link}&app_id=291494419107518&redirect_uri=${link}`,
      x: `https://twitter.com/intent/tweet?url=${link}&text=${text}`,
      instagram: `https://www.instagram.com/`,
      whatsapp: `https://api.whatsapp.com/send?text=${text}%20${link}`,
    };

    if (platform === "copy") {
      copyLink();
      return;
    }
    window.open(urls[platform], "_blank", "noopener,noreferrer");
  };

  const addToWishlist = () => {
    const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    const exist = wishlist.find(item => item.id === product.id);
    if (!exist) {
      wishlist.push({ id: product.id, name: product.name, price: product.price, img: product.images[0] });
      localStorage.setItem("wishlist", JSON.stringify(wishlist));
      alert("Your product is added to the wishlist ❤️");
    }
  };

  const checkDelivery = async () => {
    setDeliveryMsg("");
    setPincodeError("");
    const cleaned = pincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(cleaned)) {
      setPincodeError("Enter a valid 6-digit Indian PIN code (first digit 1–9).");
      return;
    }
    setCheckingPincode(true);
    try {
      const result = await api.validatePincode(cleaned);
      if (!result?.valid) {
        setPincodeError(result?.error || "This PIN code is not valid. Please check and try again.");
        return;
      }
      const fastSizes = new Set(["S", "M", "L"]);
      const isFast = fastSizes.has(selectedSize);
      const days = isFast ? 2 : 5;
      const est = new Date();
      est.setDate(est.getDate() + days);
      const dateStr = est.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      const place = [result.district, result.state].filter(Boolean).join(", ");
      setDeliveryMsg(
        `Serviceable: ${result.area || "Area"} — ${place} (${result.pincode}). Estimated delivery by ${dateStr} (${isFast ? "fast" : "standard"} · ${days} day${days > 1 ? "s" : ""} from order).`
      );
    } catch (e) {
      setPincodeError(e.message || "Could not verify PIN. Is the server running?");
    } finally {
      setCheckingPincode(false);
    }
  };

  const openLightboxAt = (index) => {
    const n = galleryImages.length;
    if (n === 0) return;
    const i = ((index % n) + n) % n;
    setLightboxIndex(i);
    if (galleryImages[i]?.src) setSelectedImage(galleryImages[i].src);
    setLightboxOpen(true);
  };

  const stepLightbox = (delta) => {
    const n = galleryImages.length;
    if (n === 0) return;
    setLightboxIndex((i) => (i + delta + n) % n);
  };

  const mainGalleryIndex = Math.max(
    0,
    galleryImages.findIndex((g) => g.src === mainImage)
  );

  return (
    <>
      <NavBar />
      <section className="max-w-7xl mx-auto px-6 py-12 grid md:grid-cols-2 gap-12">
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => openLightboxAt(mainGalleryIndex >= 0 ? mainGalleryIndex : 0)}
            className="group relative w-full overflow-hidden rounded-xl bg-neutral-100 text-left ring-0 transition ring-black/10 hover:ring-2 focus:outline-none focus:ring-2 focus:ring-black/30"
          >
            <img
              src={mainImage}
              alt={product.name}
              className="h-[min(70vh,520px)] w-full object-contain sm:h-[500px] sm:object-cover"
            />
            <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium text-white shadow-sm sm:text-sm">
              Enlarge
            </span>
            {galleryImages.length > 0 ? (
              <div
                className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5"
                role="tablist"
                aria-label="Product photo views"
              >
                {galleryImages.map((g, i) => {
                  const isActive = mainImage === g.src;
                  return (
                    <button
                      key={g.src + i}
                      type="button"
                      aria-label={g.label}
                      aria-current={isActive ? "true" : undefined}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedImage(g.src);
                      }}
                      className={`h-1.5 rounded-full transition-all sm:h-2 ${
                        isActive ? "w-3 bg-white sm:w-4" : "w-1.5 bg-white/50 sm:w-2"
                      }`}
                    />
                  );
                })}
              </div>
            ) : null}
          </button>
          <p className="text-xs text-neutral-500 sm:hidden">Swipe thumbnails · tap a view to open the gallery with auto slide</p>
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [-webkit-overflow-scrolling:touch] sm:grid sm:grid-cols-2 sm:snap-none lg:grid-cols-4 sm:overflow-visible sm:pb-0">
            {galleryImages.map((img, i) => (
              <button
                type="button"
                key={`${img.label}-${i}`}
                onClick={() => openLightboxAt(i)}
                className="w-[24%] min-w-20 shrink-0 snap-center text-left sm:w-auto sm:min-w-0"
              >
                <div
                  className={`overflow-hidden rounded-lg border-2 transition ${
                    selectedImage === img.src ? "border-black" : "border-transparent hover:border-neutral-400"
                  }`}
                >
                  <img
                    src={img.src}
                    alt={img.label}
                    className="h-20 w-full object-cover sm:h-24"
                    loading="lazy"
                  />
                </div>
                <p className="mt-1.5 text-[10px] font-medium text-neutral-600 sm:text-[11px]">{img.label}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <h1 className="text-2xl font-bold leading-snug tracking-tight text-neutral-900 sm:text-3xl md:text-4xl">
            {product.name}
          </h1>
          {product.sku ? (
            <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">Style {product.sku}</p>
          ) : null}
          <p className="text-sm text-gray-600 capitalize">
            {product.type || "fashion item"} • {product.category}
          </p>
          <div className="flex items-center gap-4">
            <p className="text-2xl text-orange-500 font-semibold">₹{discountedPrice}</p>
            <p className="line-through text-gray-400">₹{product.price}</p>
            <p className="text-green-600 font-semibold">{discountPercent}% OFF</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs border rounded-full px-3 py-1 bg-gray-50">Colors: Black, Maroon, Olive, Beige</span>
            <span className="text-xs border rounded-full px-3 py-1 bg-gray-50">Sizes: XS - XXL</span>
          </div>

          <div className="flex items-center text-yellow-500 gap-1">
            {Array.from({ length: Math.floor(product.rating) }).map((_, i) => (
              <FaStar key={i} />
            ))}
          </div>

          <div className="flex items-center gap-4">
            <button onClick={()=>quantity>1 && setQuantity(quantity-1)} className="px-3 py-1 border">-</button>
            <span>{quantity}</span>
            <button onClick={()=>setQuantity(quantity+1)} className="px-3 py-1 border">+</button>
          </div>

          <div>
            <p className="font-semibold mb-2">Size</p>
            <div className="flex flex-wrap gap-2">
              {["XS", "S", "M", "L", "XL", "XXL"].map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`px-3 py-1 border rounded ${
                    selectedSize === size
                      ? "bg-black text-white border-black"
                      : "bg-white text-black"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <button onClick={addToCart} className="bg-black text-white px-6 py-3 rounded-lg">Add To Cart</button>
            <button onClick={addToWishlist} className="border border-black px-6 py-3 rounded-lg">Wishlist</button>
            <button
              onClick={() => setShowShareSheet((prev) => !prev)}
              className="border border-black px-6 py-3 rounded-lg inline-flex items-center gap-2"
            >
              <FiShare2 /> Share
            </button>
          </div>

          {showShareSheet && (
            <div className="border rounded-xl p-4 bg-white shadow-sm">
              <p className="text-sm font-semibold mb-3">Share this product</p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 text-center">
                <button onClick={() => openShareUrl("facebook")} className="border rounded-lg p-2 hover:bg-gray-50">
                  <FaFacebookF className="mx-auto text-blue-600" />
                  <p className="text-[11px] mt-1">Facebook</p>
                </button>
                <button onClick={() => openShareUrl("messenger")} className="border rounded-lg p-2 hover:bg-gray-50">
                  <FaFacebookMessenger className="mx-auto text-blue-500" />
                  <p className="text-[11px] mt-1">Messenger</p>
                </button>
                <button onClick={() => openShareUrl("x")} className="border rounded-lg p-2 hover:bg-gray-50">
                  <FaXTwitter className="mx-auto" />
                  <p className="text-[11px] mt-1">X</p>
                </button>
                <button
                  onClick={() => openShareUrl("instagram")}
                  className="border rounded-lg p-2 hover:bg-gray-50"
                >
                  <FaInstagram className="mx-auto text-pink-600" />
                  <p className="text-[11px] mt-1">Instagram</p>
                </button>
                <button onClick={() => openShareUrl("whatsapp")} className="border rounded-lg p-2 hover:bg-gray-50">
                  <FaWhatsapp className="mx-auto text-green-600" />
                  <p className="text-[11px] mt-1">WhatsApp</p>
                </button>
                <button onClick={() => openShareUrl("copy")} className="border rounded-lg p-2 hover:bg-gray-50">
                  <FiCopy className="mx-auto" />
                  <p className="text-[11px] mt-1">Copy Link</p>
                </button>
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-col gap-2">
            <label className="font-semibold">Check delivery by PIN code</label>
            <p className="text-xs text-gray-500">Enter your 6-digit Indian PIN. We verify it and show the estimated delivery date.</p>
            <div className="flex flex-wrap gap-2 items-stretch">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => {
                  setPincode(e.target.value.replace(/\D/g, "").slice(0, 6));
                  setPincodeError("");
                  setDeliveryMsg("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    checkDelivery();
                  }
                }}
                className="border border-gray-300 px-3 py-2 rounded-xl w-44 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
                placeholder="e.g. 400001"
              />
              <button
                type="button"
                onClick={checkDelivery}
                disabled={checkingPincode}
                className="bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white px-4 py-2 rounded-xl text-sm font-medium"
              >
                {checkingPincode ? "Checking…" : "Check"}
              </button>
            </div>
            {pincodeError ? (
              <p className="text-sm text-red-600 font-medium" role="alert">
                {pincodeError}
              </p>
            ) : null}
            {deliveryMsg ? (
              <p className="text-sm text-green-800 bg-green-50 border border-green-200 rounded-lg px-3 py-2 mt-1">
                {deliveryMsg}
              </p>
            ) : null}
          </div>

          <div className="rounded-xl border p-4 bg-gray-50">
            <p className="font-semibold">Size Guide & Model Info</p>
            <p className="text-sm text-gray-700 mt-2">
              Model is 5'8" wearing size M. Choose one size up for a relaxed fit.
            </p>
            <p className="text-sm text-gray-700 mt-1">
              Size chart: XS (32), S (34), M (36), L (38), XL (40), XXL (42)
            </p>
          </div>

          <div className="rounded-xl border p-4">
            <p className="font-semibold">Return & Delivery</p>
            <p className="text-sm mt-2 text-gray-700">
              {isReturnable ? "Returnable within 7 days." : "Non-returnable item."}
            </p>
            <p className="text-sm text-gray-700 mt-1">
              Fast delivery available for sizes S, M, L. Standard delivery for other sizes.
            </p>
          </div>

          <div className="rounded-xl border p-4">
            <p className="font-semibold">Product Details</p>
            <ul className="text-sm text-gray-700 mt-2 space-y-1">
              <li>Design details: Modern {product.type} with premium finish.</li>
              <li>Style length: Regular length.</li>
              <li>Occasion: Casual, Party, Festive.</li>
              {!isAccessory && (
                <>
                  <li>Main fabric: Cotton blend / premium woven fabric.</li>
                  <li>Stretchability: Medium stretch.</li>
                  <li>Fit type: Regular fit.</li>
                  <li>Sleeve length: Full/half sleeve based on variant.</li>
                  <li>Materials: Fabric and lining details are shown in label.</li>
                </>
              )}
              {hasChestPad && <li>Chest pad: Available</li>}
              {!isAccessory && <li>Belt: Optional detachable belt on selected variants.</li>}
            </ul>
          </div>

          <div className="mt-6">
            <h2 className="text-2xl font-semibold mb-3">Customer Reviews with Buyer Images</h2>
            {allReviews.length === 0 ? (
              <p className="text-gray-600">No reviews yet. Be the first to review this product.</p>
            ) : (
              allReviews.map((review) => (
                <div key={review.id} className="border-b py-3">
                  <div className="flex items-center gap-2 text-yellow-500">
                    {Array.from({ length: Number(review.rating || 0) }).map((_, j) => (
                      <FaStar key={j} />
                    ))}
                  </div>
                  <p className="font-semibold mt-1">{review.userName || "User"}</p>
                  <p className="text-sm text-gray-700">{review.comment}</p>
                  {review.image ? (
                    <img
                      src={review.image}
                      alt="Review upload"
                      className="w-20 h-20 rounded-lg object-cover border mt-2"
                    />
                  ) : null}
                </div>
              ))
            )}
          </div>

          <div className="rounded-xl border p-4 bg-gray-50">
            <p className="font-semibold">Service & Policy</p>
            <p className="text-sm text-gray-700 mt-2">
              Easy checkout, secure payments, reliable shipping, and responsive customer support.
            </p>
            <p className="text-sm text-gray-700 mt-1">
              Return/refund policy, shipping policy, and privacy notice are available in Admin &gt; Help Center.
            </p>
          </div>
        </div>
      </section>

      {lightboxOpen && galleryImages.length > 0 ? (
        <div
          className="fixed inset-0 z-100 flex flex-col bg-black/92 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Product photos"
        >
          <div className="flex shrink-0 items-center justify-between px-3 py-2 text-white sm:px-5">
            <p className="max-w-[70%] truncate text-sm font-medium sm:text-base">
              {product.name} — {galleryImages[lightboxIndex]?.label}
            </p>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="rounded-full p-2 hover:bg-white/10"
              aria-label="Close gallery"
            >
              <IoClose className="h-7 w-7" />
            </button>
          </div>
          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-10"
            onMouseEnter={() => setLightboxPaused(true)}
            onMouseLeave={() => setLightboxPaused(false)}
            onClick={() => setLightboxOpen(false)}
            onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchStartX == null) return;
              const x = e.changedTouches[0].clientX;
              const d = x - touchStartX;
              setTouchStartX(null);
              e.stopPropagation();
              if (Math.abs(d) < 48) return;
              if (d < 0) stepLightbox(1);
              else stepLightbox(-1);
            }}
            role="presentation"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepLightbox(-1);
              }}
              className="absolute left-0 top-1/2 z-10 -translate-y-1/2 rounded-r-lg bg-white/10 p-2 text-white hover:bg-white/20 sm:left-2"
              aria-label="Previous photo"
            >
              <IoChevronBack className="h-8 w-8" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepLightbox(1);
              }}
              className="absolute right-0 top-1/2 z-10 -translate-y-1/2 rounded-l-lg bg-white/10 p-2 text-white hover:bg-white/20 sm:right-2"
              aria-label="Next photo"
            >
              <IoChevronForward className="h-8 w-8" />
            </button>
            <div
              className="max-h-[min(78vh,900px)] w-full max-w-5xl px-1"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                key={galleryImages[lightboxIndex].src}
                src={galleryImages[lightboxIndex].src}
                alt={galleryImages[lightboxIndex].label}
                className="mx-auto max-h-[min(78vh,900px)] w-full object-contain transition-opacity duration-500"
              />
            </div>
          </div>
          <div className="flex shrink-0 justify-center gap-2 pb-3 pt-1 sm:pb-5">
            {galleryImages.map((g, i) => (
              <button
                key={g.label + i}
                type="button"
                onClick={() => setLightboxIndex(i)}
                className={`h-2.5 w-2.5 rounded-full transition ${
                  i === lightboxIndex ? "bg-white" : "bg-white/35 hover:bg-white/60"
                }`}
                aria-label={g.label}
                aria-current={i === lightboxIndex ? "true" : undefined}
              />
            ))}
          </div>
          <p className="pb-3 text-center text-xs text-white/60 sm:pb-5">
            Auto slide · pauses on hover · swipe on mobile
          </p>
        </div>
      ) : null}

      <section className="max-w-7xl mx-auto px-6 pb-16">
        <h2 className="text-2xl font-semibold mb-5">Products You May Also Like</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {mayAlsoLike.map((item) => (
            <Link key={item.id} to={`/products/${item.id}`} className="border rounded-xl p-3 hover:shadow-sm transition">
              <img src={item.images?.[0] || item.image} alt={item.name} className="w-full h-40 object-cover rounded-lg" />
              <p className="text-sm font-medium mt-2 line-clamp-2">{item.name}</p>
              <p className="text-orange-600 font-semibold mt-1">₹{Math.floor(item.price * 0.85)}</p>
            </Link>
          ))}
        </div>
      </section>
      <Footer />
    </>
  );
};

export default SingleProductPage;