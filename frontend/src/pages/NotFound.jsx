import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
    <h1 className="text-6xl font-bold text-brand-500 mb-2">404</h1>
    <p className="text-gray-500 dark:text-gray-400 mb-6">This page doesn't exist.</p>
    <Link to="/" className="px-5 py-2.5 rounded-lg bg-brand-500 text-white font-medium hover:bg-brand-600 transition">
      Go Home
    </Link>
  </div>
);

export default NotFound;
