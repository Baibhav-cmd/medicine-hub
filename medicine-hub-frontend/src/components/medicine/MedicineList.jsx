import React, { useState, useEffect } from "react";
import { medicineService } from "../../services/medicineService";
import { categoryService } from "../../services/categoryService";
import MedicineCard from "./MedicineCard";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import EmptyState from "../common/EmptyState";
import { Search, Filter, Pill } from "lucide-react";

const MedicineList = () => {
  const [medicines, setMedicines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [filteredMedicines, setFilteredMedicines] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterMedicines();
  }, [searchTerm, selectedCategory, medicines]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [medicinesData, categoriesData] = await Promise.all([
        medicineService.getAllMedicines(),
        categoryService.getAllCategories(),
      ]);
      setMedicines(medicinesData);
      setCategories(categoriesData);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to fetch medicines");
    } finally {
      setLoading(false);
    }
  };

  const filterMedicines = () => {
    let filtered = [...medicines];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (medicine) =>
          medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          medicine.genericName
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          medicine.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter(
        (medicine) => medicine.category?.id === parseInt(selectedCategory)
      );
    }

    setFilteredMedicines(filtered);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    filterMedicines();
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Browse Medicines
          </h1>
          <p className="text-gray-600">
            Find the medicines you need from our wide selection
          </p>
        </div>

        {/* Search and Filter Section */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search
                  className="absolute left-3 top-3 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="Search medicines by name, generic name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700 transition font-medium"
              >
                Search
              </button>
            </div>
          </form>

          {/* Category Filter */}
          <div className="flex items-center gap-4">
            <Filter size={20} className="text-gray-600" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {(searchTerm || selectedCategory) && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("");
                }}
                className="text-indigo-600 hover:text-indigo-800 font-medium"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6">
            <ErrorMessage message={error} onRetry={fetchData} />
          </div>
        )}

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing{" "}
            <span className="font-semibold">{filteredMedicines.length}</span>{" "}
            medicine(s)
            {(searchTerm || selectedCategory) && (
              <span className="text-indigo-600"> (filtered)</span>
            )}
          </p>
        </div>

        {/* Medicine Grid */}
        {filteredMedicines.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMedicines.map((medicine) => (
              <MedicineCard key={medicine.id} medicine={medicine} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Pill}
            title="No medicines found"
            message={
              searchTerm || selectedCategory
                ? "Try adjusting your search or filter criteria"
                : "No medicines available at the moment"
            }
            action={
              (searchTerm || selectedCategory) && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("");
                  }}
                  className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
                >
                  Clear Filters
                </button>
              )
            }
          />
        )}
      </div>
    </div>
  );
};

export default MedicineList;
