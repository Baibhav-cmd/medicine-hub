import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Pill,
  Shield,
  Truck,
  Sparkles,
  Clock,
  Award,
  Heart,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: Pill,
      title: "Wide Selection",
      description: "Thousands of authentic medicines and healthcare products",
      color: "bg-blue-100 text-blue-600",
    },
    {
      icon: Shield,
      title: "100% Authentic",
      description:
        "All medicines are verified and sourced from licensed distributors",
      color: "bg-green-100 text-green-600",
    },
    {
      icon: Truck,
      title: "Fast Delivery",
      description: "Quick and secure doorstep delivery within 24-48 hours",
      color: "bg-purple-100 text-purple-600",
    },
    {
      icon: Sparkles,
      title: "AI Recommendations",
      description: "Smart suggestions powered by advanced algorithms",
      color: "bg-pink-100 text-pink-600",
    },
    {
      icon: Clock,
      title: "24/7 Support",
      description: "Round-the-clock customer service for your queries",
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      icon: Award,
      title: "Best Prices",
      description: "Competitive pricing with regular discounts and offers",
      color: "bg-red-100 text-red-600",
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
              Your Health, Our Priority
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-indigo-100">
              Shop authentic medicines online with AI-powered recommendations
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate("/medicines")}
                className="bg-white text-indigo-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-50 transition shadow-lg transform hover:scale-105"
              >
                Browse Medicines
              </button>
              {!isAuthenticated() && (
                <button
                  onClick={() => navigate("/register")}
                  className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-white hover:text-indigo-600 transition"
                >
                  Get Started
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Why Choose Medicine Hub?
          </h2>
          <p className="text-xl text-gray-600">
            Experience the best in online pharmacy services
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition transform hover:-translate-y-1"
            >
              <div
                className={`${feature.color} w-16 h-16 rounded-full flex items-center justify-center mb-4`}
              >
                <feature.icon size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* AI Features Section */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-block bg-purple-100 text-purple-600 px-4 py-2 rounded-full text-sm font-semibold mb-4">
              <Sparkles size={16} className="inline mr-1" />
              AI-Powered
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              Smart Recommendations Just for You
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Our advanced AI algorithms analyze your preferences and health
              needs to suggest the best medicines for you.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <TrendingUp className="text-blue-600 mb-3" size={32} />
                <h3 className="text-xl font-bold mb-2">
                  Collaborative Filtering
                </h3>
                <p className="text-gray-600">
                  Recommendations based on similar users' purchase patterns
                </p>
              </div>
              <div className="bg-white rounded-xl shadow-lg p-6">
                <Heart className="text-red-600 mb-3" size={32} />
                <h3 className="text-xl font-bold mb-2">
                  Content-Based Filtering
                </h3>
                <p className="text-gray-600">
                  Suggestions based on medicine attributes and your history
                </p>
              </div>
            </div>
            {isAuthenticated() && (
              <button
                onClick={() => navigate("/recommendations")}
                className="mt-8 bg-purple-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-purple-700 transition shadow-lg"
              >
                View My Recommendations
              </button>
            )}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-indigo-600 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl mb-8 text-indigo-100">
            Join thousands of customers who trust Medicine Hub for their
            healthcare needs
          </p>
          {!isAuthenticated() ? (
            <button
              onClick={() => navigate("/register")}
              className="bg-white text-indigo-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-50 transition shadow-lg transform hover:scale-105"
            >
              Create Free Account
            </button>
          ) : (
            <button
              onClick={() => navigate("/medicines")}
              className="bg-white text-indigo-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-50 transition shadow-lg transform hover:scale-105"
            >
              Start Shopping
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
