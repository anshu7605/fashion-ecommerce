import React, { useMemo, useState } from "react";

const DEFAULT_FALLBACK =
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&h=1500&q=80";

const normalizeSrc = (src) => {
  if (!src) return "";
  const s = String(src).trim();
  return s;
};

const SmartImage = ({
  src,
  alt = "",
  className = "",
  fallbackSrc = DEFAULT_FALLBACK,
  loading = "lazy",
  decoding = "async",
}) => {
  const primary = useMemo(() => normalizeSrc(src), [src]);
  const fallback = useMemo(() => normalizeSrc(fallbackSrc), [fallbackSrc]);
  const [current, setCurrent] = useState(primary || fallback);

  return (
    <img
      src={current}
      alt={alt}
      className={className}
      loading={loading}
      decoding={decoding}
      referrerPolicy="no-referrer"
      onError={() => {
        if (current !== fallback) setCurrent(fallback);
      }}
    />
  );
};

export default SmartImage;

