import React, { useState } from "react";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";

const WishlistPage = () => {

const [wishlist, setWishlist] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem("wishlist")) || [];
  } catch {
    return [];
  }
});

const removeItem = (id) => {

const updated = wishlist.filter((item) => item.id !== id);

setWishlist(updated);

localStorage.setItem("wishlist", JSON.stringify(updated));

};

const moveToCart = (product) => {

const cart = JSON.parse(localStorage.getItem("cart")) || [];

const exist = cart.find((item) => item.id === product.id);

let updatedCart;

if (exist) {
updatedCart = cart.map((item) =>
item.id === product.id
? { ...item, quantity: item.quantity + 1 }
: item
);
} else {
updatedCart = [...cart, { ...product, quantity: 1 }];
}

localStorage.setItem("cart", JSON.stringify(updatedCart));

removeItem(product.id);

alert(product.name + " moved to cart 🛒");

};

return (

<>
<NavBar />

<div className="max-w-6xl mx-auto px-4 py-12">

<h1 className="text-3xl font-bold mb-8 text-center">
My Wishlist ❤️
</h1>

{wishlist.length === 0 ? (

<p className="text-center text-gray-500 text-lg">
Your wishlist is empty
</p>

) : (

<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

{wishlist.map((item) => (

<div
key={item.id}
className="bg-white shadow rounded-lg p-4 text-center"
>

<img
src={item.img}
alt={item.name}
className="w-full h-48 object-cover rounded"
/>

<h2 className="mt-2 font-semibold">
{item.name}
</h2>

<p className="text-orange-500 font-bold">
₹ {item.price}
</p>

<div className="flex flex-col gap-2 mt-3">

<button
onClick={() => moveToCart(item)}
className="bg-black text-white py-2 rounded hover:bg-gray-800"
>
Move to Cart
</button>

<button
onClick={() => removeItem(item.id)}
className="bg-red-500 text-white py-2 rounded hover:bg-red-600"
>
Remove
</button>

</div>

</div>

))}

</div>

)}

</div>

<Footer />
</>

);
};

export default WishlistPage;