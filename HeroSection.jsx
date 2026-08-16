import React from "react";
import { Link } from "react-router-dom"; // ✅ Link import karna zaruri hai
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const HeroSection = () => {
  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 700,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    arrows: false,
  };

  const images = [
    "https://i.pinimg.com/1200x/08/08/e1/0808e1fb7ee460268f8e885c1af1fbba.jpg",
    "https://i.pinimg.com/1200x/5f/3f/42/5f3f42860d346c4f4f216ac0cc285efc.jpg",
    "https://i.pinimg.com/1200x/e1/4d/94/e14d94869c5d9879fab1b6f11465af6b.jpg",
    "https://i.pinimg.com/1200x/0e/81/55/0e8155b541402fbca4108ddc47218a09.jpg",
    "https://i.pinimg.com/736x/f6/7a/db/f67adb1885463398b8b99e660399d103.jpg",
  ];

  return (
    <section className="relative h-[85vh] w-full">
      {/* Slider */}
      <Slider {...sliderSettings}>
        {images.map((img, index) => (
          <div key={index}>
            <img
              src={img}
              alt="fashion"
              className="w-full h-[85vh] object-cover"
            />
          </div>
        ))}
      </Slider>

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/40 z-10"></div>

      {/* Hero Text */}
      <div className="absolute inset-0 flex items-center z-20">
        <div className="max-w-7xl mx-auto px-6 text-white">
          <p className="uppercase tracking-widest text-sm mb-4">
            Limited Collection
          </p>

          <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
            Where Style <br /> Meets Elegance
          </h1>

          <p className="text-gray-200 mb-8">
            Discover premium fashion curated for the modern wardrobe.
          </p>

          {/* Buttons */}
          <div className="flex gap-4">
            <Link
              to="/categories"
              className="bg-black text-white px-6 py-3 rounded hover:bg-gray-800 transition"
            >
              Shop Now
            </Link>

            <Link
              to="/categories"
              className="border-2 border-white text-white px-6 py-3 rounded hover:bg-white hover:text-black transition"
            >
              Explore
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;