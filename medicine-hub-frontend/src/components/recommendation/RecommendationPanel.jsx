import React, { useState, useEffect } from 'react';
import { recommendationService } from '../../services/recommendationService';
import MedicineCard from '../medicine/MedicineCard';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import EmptyState from '../common/EmptyState';
import { Sparkles, TrendingUp, Heart } from 'lucide-react';

const RecommendationPanel = () => {
  const [activeTab, setActiveTab] = useState('collaborative');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRecommendations();
  }, [activeTab]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      setError('');
      
      let data;
      if (activeTab === 'collaborative') {
        data = await recommendationService.getCollaborativeRecommendations(10);
      } else {
        data = await recommendationService.getContentBasedRecommendations(10);
      }
      
      setRecommendations(data);
    } catch (err) {
      console.error('Error fetching recommendations:', err);
      setError('Failed to load recommendations. You may need to make some purchases first.');
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Sparkles className="text-indigo-600 mr-3" size={40} />
            <h1 className="text-4xl font-bold text-gray-900">AI-Powered Recommendations</h1>
          </div>
          <p className="text-xl text-gray-600">
            Personalized medicine suggestions based on advanced algorithms
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex justify-center mb-8 gap-4">
          <button
            onClick={() => setActiveTab('collaborative')}
            className={`flex items-center px-6 py-3 rounded-lg font-medium transition ${
              activeTab === 'collaborative'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <TrendingUp size={20} className="mr-2" />
            People Also Buy
          </button>
          <button
            onClick={() => setActiveTab('content')}
            className={`flex items-center px-6 py-3 rounded-lg font-medium transition ${
              activeTab === 'content'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Heart size={20} className="mr-2" />
            Similar Products
          </button>
        </div>

        {/* Algorithm Explanation */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">
            {activeTab === 'collaborative' 
              ? 'Collaborative Filtering Algorithm' 
              : 'Content-Based Filtering Algorithm'}
          </h2>
          <p className="text-gray-700">
            {activeTab === 'collaborative'
              ? 'These recommendations are based on purchase patterns of users with similar preferences. We analyze what other customers who bought similar items have also purchased, helping you discover medicines that people like you found useful.'
              : 'These recommendations are based on the characteristics of medicines you\'ve viewed or purchased. We find products with similar categories, ingredients, and properties to match your interests and needs.'}
          </p>
        </div>

        {/* Loading State */}
        {loading && <LoadingSpinner fullScreen />}

        {/* Error State */}
        {error && !loading && (
          <ErrorMessage message={error} onRetry={fetchRecommendations} />
        )}

        {/* Recommendations Grid */}
        {!loading && !error && recommendations.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {recommendations.map((medicine) => (
              <MedicineCard key={medicine.id} medicine={medicine} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && recommendations.length === 0 && (
          <EmptyState
            icon={Sparkles}
            title="No recommendations available yet"
            message="Start shopping to get personalized recommendations based on your preferences!"
            action={
              <button
                onClick={() => window.location.href = '/medicines'}
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
              >
                Browse Medicines
              </button>
            }
          />
        )}
      </div>
    </div>
  );
};

export default RecommendationPanel;