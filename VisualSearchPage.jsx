import React, { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";
import { useProducts } from "../hooks/useProducts";
import SmartImage from "../component/SmartImage";

const VisualSearchPage = () => {
  const { products } = useProducts();
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const [preview, setPreview] = useState("");
  const [selectedSource, setSelectedSource] = useState("");

  const similarProducts = useMemo(() => products.slice(0, 8), []);

  const handleFileChange = (event, source) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileUrl = URL.createObjectURL(file);
    setPreview(fileUrl);
    setSelectedSource(source);
  };

  return (
    <>
      <NavBar />
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Visual Search</h1>
          <p className="text-gray-600 mt-2">
            Upload a product photo from your camera or gallery to check for similar styles.
          </p>
        </div>

        <div className="grid lg:grid-cols-[1fr,1.3fr] gap-8">
          <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-6">
            <h2 className="text-xl font-semibold mb-4">Scan your item</h2>
            <p className="text-sm text-gray-600 mb-5">
              If you choose camera, your browser will ask for permission to use the camera.
            </p>

            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => handleFileChange(e, "camera")}
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileChange(e, "gallery")}
            />

            <div className="grid sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="bg-black text-white py-3 rounded-xl hover:bg-gray-800"
              >
                Use Camera
              </button>
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="border border-black py-3 rounded-xl hover:bg-gray-50"
              >
                Open Gallery
              </button>
            </div>

            <div className="mt-6 border rounded-2xl overflow-hidden bg-gray-50 min-h-72 flex items-center justify-center">
              {preview ? (
                <img
                  src={preview}
                  alt="Selected item preview"
                  className="w-full h-72 object-cover"
                />
              ) : (
                <p className="text-gray-500 text-sm px-6 text-center">
                  Your selected image will appear here before matching similar products.
                </p>
              )}
            </div>

            {selectedSource && (
              <p className="mt-3 text-sm text-green-600">
                Image selected from {selectedSource}.
              </p>
            )}
          </div>

          <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold">Similar Products</h2>
              <span className="text-sm text-gray-500">
                {preview ? "Results ready" : "Upload an image to preview matches"}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {similarProducts.map((product) => (
                <Link
                  key={product.id}
                  to={`/products/${product.id}`}
                  className="border rounded-xl p-3 hover:shadow-md transition"
                >
                  <SmartImage
                    src={product.images?.[0] || product.image}
                    alt={product.name}
                    className="w-full h-44 object-cover rounded-lg"
                  />
                  <h3 className="mt-3 font-medium text-sm text-gray-900 line-clamp-2">
                    {product.name}
                  </h3>
                  <p className="text-orange-500 font-semibold mt-1">₹{product.price}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default VisualSearchPage;

