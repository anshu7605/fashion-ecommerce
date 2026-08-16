import React from 'react'
import { Link } from "react-router-dom";
import NavBar from "../layout/NavBar.jsx";
import Footer from "../layout/Footer.jsx";
import HeroSection from "../component/Homepage/HeroSection.jsx";
import ProductSection from "../Component/Homepage/ProductSection.jsx";
import AccessoriesBanner from '../component/Homepage/AccessoriesBanner.jsx';
import FeatureProduct from "../component/Homepage/FeatureProduct.jsx";
const Homepage = () => {
  return (
    <>
      <NavBar />
      <HeroSection/>
      <ProductSection/>
      <AccessoriesBanner/>
      <FeatureProduct/>
      <Footer />
    </>
  );
};
export default Homepage;