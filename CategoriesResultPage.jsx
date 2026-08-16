import { useParams, Link } from "react-router-dom";
import { useState } from "react";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";
import { useProducts } from "../hooks/useProducts";
import SmartImage from "../component/SmartImage";

const wearTypes = ["summer","winter","casual","party","traditional"];

const subCategories = {

summer:["shirts","tshirts","pants","frocks","co-ord sets"],

winter:["jacket","sweater","hoodie","scarf","beanie","handgloves"],

casual:["tshirts","pants","cargos","trousers","skirt"],

party:["blazer","gown","dress"],

traditional:["kurta","dhoti","pyjama","saree","salwar suit","kurti","lehenga"],

accessories:["watch","sunglasses","belts","rings","necklace","bracelet"]

};

const CategoriesResultPage = () => {
const { products } = useProducts();

const { category } = useParams();

const [wear,setWear] = useState("");
const [type,setType] = useState("");
const [price,setPrice] = useState(6000);

const filtered = products.filter(p =>
p.category === category &&
(!wear || p.wear === wear) &&
(!type || p.type === type) &&
p.price <= price
);

return(
<>
<NavBar/>

<div className="max-w-7xl mx-auto px-4 py-10 flex gap-10">

{/* SIDEBAR */}

<div className="w-64 border rounded-xl p-6 shadow">

{/* Wear type only for non accessories */}

{category !== "accessories" && (

<>

<h2 className="text-xl font-bold mb-4">Wear Type</h2>

{wearTypes.map(w => (

<button
key={w}
onClick={()=>{setWear(w); setType("")}}
className={`block w-full text-left px-3 py-2 mb-2 rounded capitalize ${wear===w ? "bg-black text-white":"hover:bg-gray-100"}`}
>
{w}
</button>

))}

</>

)}

{/* SUBCATEGORY */}

{(wear || category === "accessories") && (

<>

<h2 className="text-xl font-bold mt-6 mb-4">Type</h2>

{(category === "accessories"
? subCategories["accessories"]
: subCategories[wear]
)?.map(s => (

<button
key={s}
onClick={()=>setType(s)}
className={`block w-full text-left px-3 py-2 mb-2 rounded capitalize ${type===s ? "bg-black text-white":"hover:bg-gray-100"}`}
>
{s}
</button>

))}

</>

)}

{/* PRICE */}

<h2 className="text-xl font-bold mt-6 mb-2">Price</h2>

<input
type="range"
min="0"
max="6000"
value={price}
onChange={(e)=>setPrice(Number(e.target.value))}
className="w-full"
/>

<p className="text-sm">₹0 - ₹{price}</p>

</div>

{/* PRODUCTS */}

<div className="flex-1">

<h1 className="text-2xl font-bold mb-6 capitalize">
{category} Collection
</h1>

<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

{filtered.length === 0 ? (
<p>No products found</p>
) : (

filtered.map(p => (

<Link key={p.id} to={`/products/${p.id}`}>

<div className="border rounded-xl p-3 hover:shadow-xl transition">

<SmartImage
src={p.images?.[0] || p.image}
alt={p.name}
className="h-56 w-full object-cover rounded"
/>

<h3 className="mt-3 font-semibold">{p.name}</h3>

<p className="text-orange-500 font-bold">₹{p.price}</p>

</div>

</Link>

))

)}

</div>

</div>

</div>

<Footer/>
</>
)
}

export default CategoriesResultPage;