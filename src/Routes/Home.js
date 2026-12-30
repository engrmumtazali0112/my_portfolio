// src/Routes/Home.js
import React from "react";
import Navbar from "../Components/Navbar";
import Hero from "../Components/Hero";
import TechStrip from "../Components/TechStrip";
import Bio from "../Components/Bio";
import ServicesOffer from "../Components/ServicesOffer";
import ServicesSection from "../Components/ServicesSection";
import ServicesMission from "../Components/ServicesMission";
import Work from "../Components/Work";
import ReviewsSection from "../Components/ReviewsSection";
import FAQ from "../Components/FAQ";
import Footer from "../Components/Footer";
import "./HomeStyles.css";

const Home = () => {
  return (
    <div className="home-page">
      <Navbar />
      <Hero />
      <TechStrip />
      <Bio />
      <ServicesOffer />
      <ServicesSection showAllLink />
      <ServicesMission />
      <Work />
      <ReviewsSection />
      <FAQ />
      <Footer />
    </div>
  );
};

export default Home;