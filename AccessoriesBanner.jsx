import React from "react";
import { Link } from "react-router-dom";

const AccessoriesBanner = () => {
  return (
    <section className="px-4 sm:px-6 lg:px-8 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col lg:flex-row items-center justify-between bg-cream-100 rounded-3xl px-6 sm:px-10 lg:px-14 py-10 lg:py-16 gap-10">
          
          {/* Left Image */}
          <div className="flex justify-center lg:w-1/3">
            <img
              src="https://i.pinimg.com/736x/c7/e0/8f/c7e08fb9a923e5c5060cd9a0f3e700b6.jpg"
              alt="Fashion Accessories"
              className="max-hi-[250px] w-auto object-contain"
            />
          </div>

          {/* Text Section */}
          <div className="text-center lg:text-left lg:w-1/3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-black mb-3">
              Elevate Your
              <br />
              <span className="text-amber-600">Accessory Game</span>
            </h2>
            <p className="text-gray-700 mb-6">
              Discover premium bags, watches, and jewelry to complete your look with style.
            </p>

            <Link
              to="/products?category=accessories"
              className="inline-flex items-center justify-center rounded-full bg-black px-6 sm:px-8 py-3 text-white text-sm sm:text-base font-semibold hover:bg-gray-800 transition"
            >
              Shop Accessories →
            </Link>
          </div>

          {/* Right Image */}
          <div className="relative flex justify-center lg:w-1/3">
            <img
              src="https://i.pinimg.com/1200x/b7/b1/e4/b7b1e447eea1d2748aebce16eebaac36.jpg"
              alt="Fashion Accessories"
              className="max-hi-[230px] w-auto object-contain relative z-10"
            />
          </div>

        </div>
      </div>
    </section>
  );
};

export default AccessoriesBanner;