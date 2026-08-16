import { useNavigate } from "react-router-dom";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";

const CategoriesPage = () => {

const navigate = useNavigate();

const categories = [
{ name:"men", img:"https://i.pinimg.com/736x/4f/a9/87/4fa9874b101c8715ff4c9ee868d255ae.jpg" },
{ name:"women", img:"https://i.pinimg.com/736x/89/03/0c/89030c58b5c05072239ab7946551a3a3.jpg" },
{ name:"kids", img:"https://i.pinimg.com/736x/0f/6d/2c/0f6d2cd7305b453fab7036c6a9053d34.jpg" },
{ name:"accessories", img:"https://i.pinimg.com/736x/cb/de/fe/cbdefe09cc1d25c5a6e67af4cb7d165f.jpg" },
{ name:"sale", img:"https://i.pinimg.com/736x/8c/8d/14/8c8d145babfc4010644ae8ee0bbaf8ca.jpg" }
];

return(
<>
<NavBar/>

<div className="max-w-7xl mx-auto px-4 py-12">

<h1 className="text-3xl font-bold mb-10 text-center">
SHOP BY CATEGORY
</h1>

<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">

{categories.map(cat => (

<div
key={cat.name}
onClick={()=>navigate(`/category/${cat.name}`)}
className="cursor-pointer group"
>

<img
src={cat.img}
className="h-60 w-full object-cover rounded-xl group-hover:scale-105 transition"
/>

<h2 className="text-center mt-3 font-semibold text-lg capitalize">
{cat.name}
</h2>

</div>

))}

</div>

</div>

<Footer/>
</>
)
}

export default CategoriesPage;