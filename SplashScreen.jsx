import React, { useEffect, useState } from "react";

const SplashScreen = ({ onFinish }) => {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadeOut(true), 2600);
    const doneTimer = setTimeout(() => onFinish?.(), 3600);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onFinish]);

  return (
    <div
      className={`fixed inset-0 z-9999 flex items-center justify-center bg-white transition-opacity duration-1000 ${
        fadeOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="text-center px-6">
        <h1
          className="text-black tracking-[0.2em]"
          style={{ fontFamily: "Amasis MT Pro Black, serif", fontSize: "32px" }}
        >
          MAISON
        </h1>
        <p
          className="mt-4 text-gray-700"
          style={{ fontFamily: "Lucida Calligraphy, cursive", fontSize: "24px" }}
        >
          fashion made effortless
        </p>
      </div>
    </div>
  );
};

export default SplashScreen;

