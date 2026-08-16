import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { products as fallbackProducts } from "../data/products";

export function useProducts() {
  const [remoteProducts, setRemoteProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api
      .getProducts()
      .then((res) => {
        if (!mounted) return;
        setRemoteProducts(Array.isArray(res?.products) ? res.products : []);
      })
      .catch(() => {
        if (!mounted) return;
        setRemoteProducts([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const products = useMemo(
    () => (remoteProducts.length > 0 ? remoteProducts : fallbackProducts),
    [remoteProducts]
  );

  return { products, loading, usingMongo: remoteProducts.length > 0 };
}

