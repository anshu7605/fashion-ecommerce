import React, { useState } from "react";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";
import { Link } from "react-router-dom";

const CartPage = () => {

const [cart, setCart] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem("cart")) || [];
  } catch {
    return [];
  }
});
const [coupon, setCoupon] = useState("");
const [discount, setDiscount] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem("discount")) || 0;
  } catch {
    return 0;
  }
});
const [appliedCoupon, setAppliedCoupon] = useState(
  () => localStorage.getItem("appliedCoupon") || ""
);

const removeItem = (id, size)=>{
const updated = cart.filter((item) => !(item.id === id && item.size === size))
setCart(updated)
localStorage.setItem("cart",JSON.stringify(updated))
}

const changeQuantity = (id,size,delta)=>{
const updated = cart.map(item =>
item.id === id && item.size === size
? {...item,quantity:Math.max(1,item.quantity + delta)}
: item
)

setCart(updated)
localStorage.setItem("cart",JSON.stringify(updated))
}

const total = cart.reduce((acc,item)=>acc + item.price*item.quantity,0)

const applyCoupon = ()=>{

if(coupon === "SAVE50" && total >= 799){
setDiscount(50)
setAppliedCoupon("SAVE50")
localStorage.setItem("discount",JSON.stringify(50))
localStorage.setItem("appliedCoupon","SAVE50")
alert("Coupon Applied ₹50 Off")
}

else if(coupon === "SAVE150" && total >= 1499){
setDiscount(150)
setAppliedCoupon("SAVE150")
localStorage.setItem("discount",JSON.stringify(150))
localStorage.setItem("appliedCoupon","SAVE150")
alert("Coupon Applied ₹150 Off")
}

else if(coupon === "SAVE300" && total >= 2999){
setDiscount(300)
setAppliedCoupon("SAVE300")
localStorage.setItem("discount",JSON.stringify(300))
localStorage.setItem("appliedCoupon","SAVE300")
alert("Coupon Applied ₹300 Off")
}

else{
setDiscount(0)
setAppliedCoupon("")
localStorage.setItem("discount",JSON.stringify(0))
localStorage.removeItem("appliedCoupon")
alert("Coupon not valid for this amount")
}

}

const finalTotal = total - discount

return(
<>
<NavBar/>

<div className="max-w-6xl mx-auto px-4 py-12">

<h1 className="text-3xl font-bold text-center mb-2">
My Cart 🛒
</h1>
<p className="text-center text-gray-500 mb-10">
Review your selected items before checkout.
</p>

{cart.length === 0 ?(

<div className="bg-white border border-dashed border-gray-300 rounded-2xl py-14 text-center shadow-sm">
<p className="text-gray-500 text-lg mb-4">Your cart is empty.</p>
<Link to="/products" className="inline-block bg-black text-white px-6 py-2 rounded-full">
Continue Shopping
</Link>
</div>

):( 

<div className="grid lg:grid-cols-[2fr,1fr] gap-8">
<div className="flex flex-col gap-4">

{cart.map(item=>(

<div
key={`${item.id}-${item.size || "standard"}`}
className="flex flex-col md:flex-row items-center gap-5 bg-white border border-gray-100 shadow-sm p-4 rounded-2xl hover:shadow-md transition"
>

<img
src={item.img}
className="w-32 h-32 object-cover rounded"
/>

<div className="flex-1">

<h2 className="font-semibold text-lg">
{item.name}
</h2>
{item.size && (
<p className="text-sm text-gray-500 mt-1">Size: {item.size}</p>
)}

<p className="text-orange-500 font-bold">
₹{item.price}
</p>

<div className="flex gap-3 mt-3">

<button
onClick={()=>changeQuantity(item.id,item.size,-1)}
className="px-3 py-1 bg-gray-100 rounded-lg hover:bg-gray-200"
>
-
</button>

<span>{item.quantity}</span>

<button
onClick={()=>changeQuantity(item.id,item.size,1)}
className="px-3 py-1 bg-gray-100 rounded-lg hover:bg-gray-200"
>
+
</button>

</div>

<p className="mt-2">
Subtotal ₹{item.price * item.quantity}
</p>

</div>

<button
onClick={()=>removeItem(item.id,item.size)}
className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
>
Remove
</button>

</div>

))}
</div>

{/* Coupon Section */}

<div className="bg-white border border-gray-100 shadow-sm p-6 rounded-2xl h-fit sticky top-24">

<h2 className="text-xl font-bold mb-4">
Offers & Coupons
</h2>

<div className="text-sm text-gray-600 mb-5 space-y-1">
<p>Shop above ₹799 → Use <b>SAVE50</b></p>
<p>Shop above ₹1499 → Use <b>SAVE150</b></p>
<p>Shop above ₹2999 → Use <b>SAVE300</b></p>
</div>

<div className="flex gap-3">

<input
type="text"
placeholder="Enter coupon code"
value={coupon}
onChange={(e)=>setCoupon(e.target.value)}
className="border p-2 rounded-lg flex-1"
/>

<button
onClick={applyCoupon}
className="bg-green-500 text-white px-4 rounded-lg hover:bg-green-600"
>
Apply
</button>

</div>

</div>

{/* Total Section */}

<div className="bg-linear-to-r from-gray-50 to-orange-50 p-6 rounded-xl mt-6">

<div className="flex items-center justify-between mb-2">
<p className="text-gray-600">Subtotal</p>
<h2 className="font-semibold">₹{total}</h2>
</div>

{appliedCoupon && (
<div className="flex items-center justify-between mb-2 text-sm">
<p className="text-gray-600">Coupon ({appliedCoupon})</p>
<p className="text-green-600 font-semibold">Applied</p>
</div>
)}

{discount > 0 && (
<div className="flex items-center justify-between mb-2">
<p className="text-green-600">Discount</p>
<p className="text-green-600 font-semibold">-₹{discount}</p>
</div>
)}

<div className="flex items-center justify-between border-t pt-3 mt-3">
<h2 className="font-bold text-lg">Final Total</h2>
<h2 className="font-bold text-lg text-orange-600">₹{finalTotal}</h2>
</div>

<div className="flex gap-3 mt-5">

<Link
to="/address"
className="bg-black text-white px-5 py-2 rounded-lg"
>
Add Address
</Link>

<Link
to="/checkout"
className="bg-orange-600 text-white px-5 py-2 rounded-lg hover:bg-orange-700"
>
Checkout
</Link>

</div>

</div>

</div>

)}

</div>

<Footer/>
</>
)

}

export default CartPage