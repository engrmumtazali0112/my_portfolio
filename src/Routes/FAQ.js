// src/Routes/FAQ.js
import React from "react";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";
import FAQ from "../Components/FAQ";

const FAQPage = () => (
  <div>
    <Navbar />
    <main className="faq-page">
      <FAQ headingLevel="h1" />
    </main>
    <Footer />
  </div>
);

export default FAQPage;
