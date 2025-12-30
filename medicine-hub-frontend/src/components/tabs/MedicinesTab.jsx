import React from "react";
import { Plus, Edit, Trash2 } from "lucide-react";
import { SearchBar } from "../common/SearchBar.jsx";
import  LoadingSpinner  from "../common/LoadingSpinner.jsx";

export const MedicinesTab = ({
  medicines,
  loading,
  searchTerm,
  onSearchChange,
  onAddMedicine,
  onEditMedicine,
  onDeleteMedicine,
}) => {
  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="mb-4 flex items-center gap-4">
        <div className="flex-1">
          <SearchBar
            value={searchTerm}
            onChange={onSearchChange}
            placeholder="Search medicines..."
          />
        </div>
        <button
          onClick={onAddMedicine}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
        >
          <Plus size={20} />
          Add Medicine
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {medicines.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{m.name}</div>
                    <div className="text-sm text-gray-500">
                      {m.description?.substring(0, 50)}...
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${m.price}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        m.stockQuantity < 10
                          ? "bg-red-100 text-red-800"
                          : "bg-green-100 text-green-800"
                      }`}
                    >
                      {m.stockQuantity}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {m.category?.name || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm flex gap-2">
                    <button
                      onClick={() => onEditMedicine(m)}
                      className="text-blue-600 hover:text-blue-800"
                      title="Edit medicine"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => onDeleteMedicine(m.id)}
                      className="text-red-600 hover:text-red-800"
                      title="Delete medicine"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {medicines.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No medicines found
            </div>
          )}
        </div>
      )}
    </div>
  );
};
