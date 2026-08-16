import React from "react";
import { Link } from "react-router-dom";
import {
  FaInstagram,
  FaTwitter,
  FaFacebook,
  FaYoutube,
} from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-black text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 py-16">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand */}
          <div>
            <Link to="/" className="text-3xl font-bold tracking-widest">
              MAISON
            </Link>

            <p className="mt-4 text-gray-400 text-sm leading-relaxed">
              Curating premium fashion for the modern wardrobe. Quality,
              style, and sustainability in every piece.
            </p>

            {/* Social Icons */}
            <div className="flex gap-4 mt-6">
              {[FaInstagram, FaTwitter, FaFacebook, FaYoutube].map(
                (Icon, i) => (
                  <a
                    key={i}
                    href="#"
                    className="text-gray-400 hover:text-white transition"
                  >
                    <Icon size={18} />
                  </a>
                )
              )}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-xs tracking-widest uppercase text-gray-400 mb-4">
              Shop
            </h4>

            <ul className="space-y-3">
              {[
                "Men's Fashion",
                "Women's Fashion",
                "Kids Collection",
                "Accessories",
                "Sale",
              ].map((item) => (
                <li key={item}>
                  <Link
                    to="/products"
                    className="text-sm text-gray-300 hover:text-white"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="text-xs tracking-widest uppercase text-gray-400 mb-4">
              Help
            </h4>

            <ul className="space-y-3">
              {[
                "My Account",
                "Track Order",
                "Return Policy",
                "Size Guide",
                "Contact Us",
                "FAQ",
              ].map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    className="text-sm text-gray-300 hover:text-white"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-xs tracking-widest uppercase text-gray-400 mb-4">
              Stay in Style
            </h4>

            <p className="text-sm text-gray-400 mb-4">
              Subscribe for exclusive drops and style tips.
            </p>

            <form className="flex">
              <input
                type="email"
                placeholder="your@email.com"
                className="flex-1 bg-gray-800 border border-gray-700 px-3 py-2 text-sm text-white outline-none"
              />

              <button className="bg-white text-black px-4 py-2 text-xs font-bold hover:bg-gray-200">
                JOIN
              </button>
            </form>
          </div>

        </div>

        {/* Bottom */}
        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">

          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} MAISON. ALL RIGHTS RESERVED.
          </p>

          <div className="flex gap-6">
            {["Privacy Policy", "Terms", "Cookies"].map((item) => (
              <a
                key={item}
                href="#"
                className="text-xs text-gray-500 hover:text-white"
              >
                {item}
              </a>
            ))}
          </div>

        </div>
      </div>
    </footer>
  );
};

export default Footer;