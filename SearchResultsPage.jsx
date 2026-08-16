import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useProducts } from "../hooks/useProducts";
import SmartImage from "../component/SmartImage";

const SearchResultsPage = () => {
  const { products } = useProducts();
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const query = params.get("query") || "";

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h2 className="text-2xl font-bold mb-4">Search Results for "{query}"</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="border rounded shadow-sm p-4 cursor-pointer hover:shadow-md transition"
            onClick={() => navigate(`/products/${product.id}`)}
          >
            <SmartImage
              src={product.images?.[0] || product.image}
              alt={product.name}
              className="w-full h-48 object-cover mb-3 rounded"
            />
            <h3 className="font-medium text-gray-800">{product.name}</h3>
            <p className="text-orange-500 font-semibold">₹{product.price}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchResultsPage;