import React from "react";
import { Link } from "react-router-dom";

const ProductNotFound = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <h2 className="text-3xl font-bold mb-4">Product Not Found 😞</h2>
      <p className="text-gray-600 mb-6">Sorry, we couldn’t find the product you were looking for.</p>
      <Link
        to="/"
        className="px-6 py-3 bg-orange-500 text-white rounded hover:bg-orange-600"
      >
        Go Back Home
      </Link>
    </div>
  );
};

export default ProductNotFound;