import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";
import { useProducts } from "../hooks/useProducts";
import SmartImage from "../component/SmartImage";

const SearchPage = () => {
  const { products } = useProducts();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  const navigate = useNavigate();

  const handleSearch = () => {

    const filteredProducts = products.filter((product) =>
      product.name.toLowerCase().includes(query.toLowerCase())
    );

    if (filteredProducts.length === 0) {
      navigate("/productnotfoundpage");
    } else {
      setResults(filteredProducts);
    }

  };

  return (

    <>
    <NavBar/>

    <div className="max-w-7xl mx-auto px-4 py-8">

      <h2 className="text-2xl font-bold mb-6">
        Search Products
      </h2>

      {/* Search Box */}

      <div className="flex gap-3 mb-8">

        <input
          type="text"
          placeholder="Search products..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 border p-3 rounded"
        />

        <button
          onClick={handleSearch}
          className="bg-orange-500 text-white px-6 py-3 rounded hover:bg-orange-600"
        >
          Search
        </button>

      </div>

      {/* Search Results */}

      {results.length > 0 && (

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

          {results.map((product) => (

            <div
              key={product.id}
              className="border p-4 rounded cursor-pointer hover:shadow-lg"
              onClick={() => navigate(`/products/${product.id}`)}
            >

              <SmartImage
                src={product.images?.[0] || product.image}
                alt={product.name}
                className="w-full h-48 object-cover rounded mb-3"
              />

              <h3 className="font-semibold">
                {product.name}
              </h3>

              <p className="text-orange-500 font-bold">
                ₹{product.price}
              </p>

            </div>

          ))}

        </div>

      )}

    </div>

    <Footer/>
    </>

  );

};

export default SearchPage;