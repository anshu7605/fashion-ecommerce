import React,{useState} from "react"
import NavBar from "../layout/NavBar"
import Footer from "../layout/Footer"
import { useNavigate } from "react-router-dom"
import { api } from "../lib/api"

const AddressPage = ()=>{

const navigate = useNavigate()

const [address,setAddress] = useState({
FirstName:"",
LastName:"",
Phone:"",
State:"",
city:"",
Town:"",
Pincode:"",
FullAddress:"",
LandMark:""
})
const [isSubmitting, setIsSubmitting] = useState(false)

const handleChange = (e)=>{
setAddress({...address,[e.target.name]:e.target.value})
}

const handleSubmit = async (e)=>{
e.preventDefault()
setIsSubmitting(true)
try {
const userEmail = localStorage.getItem("userEmail")
if (!userEmail) {
alert("Please sign in first")
return
}
const response = await api.addAddress(userEmail, address)
localStorage.setItem("address",JSON.stringify(response.address))
alert("Address Saved")
navigate("/checkout")
} catch (error) {
alert(error.message || "Unable to save address")
} finally {
setIsSubmitting(false)
}
}

return(
<>
<NavBar/>

<div className="max-w-5xl mx-auto py-12 px-4">

<h2 className="text-3xl font-bold mb-2 text-center">
Delivery Address
</h2>
<p className="text-center text-gray-500 mb-8">
Please provide your shipping details to continue checkout.
</p>

<form
onSubmit={handleSubmit}
className="bg-white border border-gray-100 shadow-sm p-8 rounded-2xl"
>

<div className="grid md:grid-cols-2 gap-4">
<input
name="FirstName"
placeholder="First Name"
onChange={handleChange}
className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-200"
required
/>

<input
name="LastName"
placeholder="Last Name"
onChange={handleChange}
className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-200"
required
/>
</div>

<input
name="Phone"
placeholder="Phone Number"
onChange={handleChange}
className="border p-3 rounded-lg w-full mt-4 focus:outline-none focus:ring-2 focus:ring-orange-200"
required
/>

<div className="grid md:grid-cols-2 gap-4 mt-4">
<input
name="State"
placeholder="State"
onChange={handleChange}
className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-200"
required
/>
<input
name="city"
placeholder="City"
onChange={handleChange}
className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-200"
required
/>
</div>

<div className="grid md:grid-cols-2 gap-4 mt-4">
<input
name="Town"
placeholder="Town / Area"
onChange={handleChange}
className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-200"
/>

<input
name="Pincode"
placeholder="Pincode"
onChange={handleChange}
className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-200"
required
/>
</div>

<textarea
name="FullAddress"
placeholder="Full Address"
onChange={handleChange}
className="border p-3 rounded-lg mt-4 min-h-24 focus:outline-none focus:ring-2 focus:ring-orange-200"
required
/>

<input
name="LandMark"
placeholder="Landmark (optional)"
onChange={handleChange}
className="border p-3 rounded-lg mt-4 focus:outline-none focus:ring-2 focus:ring-orange-200"
/>

<button
disabled={isSubmitting}
className="bg-black text-white py-3 rounded-lg mt-6 hover:bg-gray-800 transition"
>
{isSubmitting ? "Saving..." : "Save Address"}
</button>

</form>

</div>

<Footer/>
</>
)

}

export default AddressPage