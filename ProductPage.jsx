import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";
import { useProducts } from "../hooks/useProducts";
import SmartImage from "../component/SmartImage";

const PAGE_SIZE = 48;

const ProductPage = () => {
  const [page, setPage] = useState(1);
  const { products } = useProducts();

  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const pageSafe = Math.min(page, totalPages);
  const slice = useMemo(() => {
    const start = (pageSafe - 1) * PAGE_SIZE;
    return products.slice(start, start + PAGE_SIZE);
  }, [pageSafe]);

  const addToCart = (product) => {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const exist = cart.find((item) => item.id === product.id);
    let updated;
    if (exist) {
      updated = cart.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      updated = [...cart, { ...product, quantity: 1 }];
    }
    localStorage.setItem("cart", JSON.stringify(updated));
    alert("Your product is added to the cart 🛒");
  };

  const addToWishlist = (product) => {
    const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    wishlist.push(product);
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    alert("Your product is added to the wishlist ❤️");
  };

  return (
    <>
      <NavBar />
      <div className="max-w-7xl mx-auto py-8 px-4">
        <p className="text-sm text-neutral-600 mb-4">
          Showing {(pageSafe - 1) * PAGE_SIZE + 1}–
          {Math.min(pageSafe * PAGE_SIZE, products.length)} of {products.length} products
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {slice.map((p) => (
            <div key={p.id} className="bg-white p-4 shadow rounded text-center">
              <Link to={`/products/${p.id}`} className="block">
                <SmartImage
                  src={p.images?.[0] || p.image}
                  alt={p.name}
                  className="w-full h-56 object-cover rounded"
                />
                <h2 className="font-semibold mt-2 line-clamp-2 hover:underline">{p.name}</h2>
              </Link>
              <p className="text-orange-500 font-bold">₹ {p.price}</p>
              <button
                onClick={() => addToCart(p)}
                className="bg-black text-white px-3 py-2 mt-2 mr-2 rounded"
              >
                Add To Cart
              </button>
              <button
                onClick={() => addToWishlist(p)}
                className="bg-gray-300 px-3 py-2 rounded"
              >
                Wishlist
              </button>
            </div>
          ))}
        </div>
        {totalPages > 1 ? (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              className="rounded border border-neutral-300 px-3 py-1.5 text-sm disabled:opacity-40"
              disabled={pageSafe <= 1}
              onClick={() => setPage((n) => Math.max(1, n - 1))}
            >
              Previous
            </button>
            <span className="text-sm text-neutral-600">
              Page {pageSafe} of {totalPages}
            </span>
            <button
              type="button"
              className="rounded border border-neutral-300 px-3 py-1.5 text-sm disabled:opacity-40"
              disabled={pageSafe >= totalPages}
              onClick={() => setPage((n) => Math.min(totalPages, n + 1))}
            >
              Next
            </button>
          </div>
        ) : null}
      </div>
      <Footer />
    </>
  );
};

export default ProductPage;
