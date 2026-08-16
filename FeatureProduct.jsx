import React from "react";
import { Link } from "react-router-dom";
import { products } from "../../data/products";

const FeatureProduct = () => {
  const accessoriesProducts = products
    .filter((product) => product.category === "accessories")
    .slice(0, 3);

  return (
    <section className="py-20 bg-cream-50">

      {/* Heading */}
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold text-black">
          Featured Accessories
        </h2>
        <div className="w-16 h-1 bg-black mx-auto mt-3 rounded"></div>
      </div>

      {/* Products */}
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-10">

        {accessoriesProducts.map((product) => (
          <div
            key={product.id}
            className="relative rounded-2xl overflow-hidden shadow-lg group hover:shadow-xl transition"
          >

            {/* Image Click */}
            <Link
              to={`/products/${product.id}`}
              state={{ product }}
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-96 object-cover group-hover:scale-105 transition"
              />
            </Link>

            <div className="absolute bottom-6 left-6 right-6 text-black bg-white bg-opacity-80 p-4 rounded-lg">

              <Link
                to={`/products/${product.id}`}
                state={{ product }}
              >
                <h3 className="text-2xl font-semibold mb-2 hover:text-gray-600">
                  {product.name}
                </h3>
              </Link>

              <p className="text-sm mb-2">{product.description}</p>

              <p className="font-bold text-orange-500 mb-3">
                ₹{product.price}
              </p>

              <Link
                to={`/products/${product.id}`}
                state={{ product }}
              >
                <button className="bg-black text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-gray-800 transition">
                  View Product
                </button>
              </Link>

            </div>

          </div>
        ))}

      </div>

    </section>
  );
};

export default FeatureProduct;