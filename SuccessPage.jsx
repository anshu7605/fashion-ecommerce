import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";

const SuccessPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <NavBar />
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-sm uppercase tracking-widest text-gray-500 mb-2">Payment complete</p>
        <h1 className="text-4xl font-bold mb-3">Thanks for shopping!</h1>
        <p className="text-gray-600 mb-8">
          Your order has been placed successfully. We’re getting it ready — you’ll see it in your
          orders soon.
        </p>
        <Link
          to="/"
          className="inline-block bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition"
        >
          Continue shopping
        </Link>
      </div>
      <Footer />
    </>
  );
};

export default SuccessPage;
