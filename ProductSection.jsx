import React from "react";
import { Link } from "react-router-dom";
import { FaStar, FaHeart, FaRegHeart } from "react-icons/fa";
import { useCart, useWishlist } from "../../context/AppContext";
import { products } from "../../data/products";

const ProductSection = () => {
  const featuredProducts = products.slice(0, 8);

  const { addToCart } = useCart();
  const { wishlist, addToWishlist } = useWishlist();

  return (
    <section className="bg-[#f8f5f0] py-16 px-6">

      {/* Heading */}
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-black">Featured Products</h2>
        <p className="text-gray-600 mt-2">
          Discover our latest fashion collection
        </p>
      </div>

      {/* Grid */}
      <div className="grid md:grid-cols-4 sm:grid-cols-2 gap-8 max-w-7xl mx-auto">

        {featuredProducts.map((product) => {

          const isWishlisted = wishlist.some(
            (item) => item.id === product.id
          );

          return (
            <div
              key={product.id}
              className="bg-white rounded-xl shadow hover:shadow-xl transition duration-300 relative group"
            >

              {/* Wishlist Button */}
              <button
                onClick={() => addToWishlist(product)}
                className="absolute top-3 right-3 bg-white p-2 rounded-full shadow"
              >
                {isWishlisted ? (
                  <FaHeart className="text-red-500" />
                ) : (
                  <FaRegHeart />
                )}
              </button>

              {/* Image */}
              <Link to={`/products/${product.id}`}>
                <div className="overflow-hidden rounded-t-xl">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full hi-[300px] object-cover group-hover:scale-110 transition duration-500"
                  />
                </div>
              </Link>

              {/* Info */}
              <div className="p-5 text-center">

                <Link to={`/products/${product.id}`}>
                  <h3 className="text-lg font-semibold mb-2 hover:text-gray-600">
                    {product.name}
                  </h3>
                </Link>

                {/* Rating */}
                <div className="flex justify-center items-center gap-1 mb-2">
                  <FaStar className="text-yellow-500" />
                  <span className="text-sm">{product.rating}</span>
                </div>

                <p className="text-gray-700 font-medium mb-4">
                  ₹{product.price}
                </p>

                {/* Cart Button */}
                <button
                  onClick={() => addToCart(product)}
                  className="bg-black text-white px-6 py-2 rounded-full hover:bg-gray-800 transition"
                >
                  Add to Cart
                </button>

              </div>
            </div>
          );
        })}

      </div>
    </section>
  );
};

export default ProductSection;