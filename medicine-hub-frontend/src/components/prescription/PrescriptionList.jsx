import React, { useState, useEffect } from "react";
import { prescriptionService } from "../../services/prescriptionService";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import EmptyState from "../common/EmptyState";
import {
  FileText,
  Upload,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import { formatDate } from "../../utils/helpers";

const PrescriptionList = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);

  const [formData, setFormData] = useState({
    doctorName: "",
    prescriptionDate: "",
    imageUrl: "",
    notes: "",
  });

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const data = await prescriptionService.getPrescriptions();
      setPrescriptions(data);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to fetch prescriptions");
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      await prescriptionService.uploadPrescription(formData);
      setFormData({
        doctorName: "",
        prescriptionDate: "",
        imageUrl: "",
        notes: "",
      });
      setShowUploadForm(false);
      await fetchPrescriptions();
      alert("Prescription uploaded successfully!");
    } catch (error) {
      alert("Failed to upload prescription");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this prescription?")) {
      return;
    }

    try {
      await prescriptionService.deletePrescription(id);
      await fetchPrescriptions();
      alert("Prescription deleted successfully");
    } catch (error) {
      alert("Failed to delete prescription");
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "APPROVED":
        return <CheckCircle className="text-green-600" size={24} />;
      case "REJECTED":
        return <XCircle className="text-red-600" size={24} />;
      default:
        return <Clock className="text-yellow-600" size={24} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "APPROVED":
        return "bg-green-100 text-green-800";
      case "REJECTED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Prescriptions</h1>
          <button
            onClick={() => setShowUploadForm(!showUploadForm)}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition font-medium flex items-center"
          >
            <Upload size={20} className="mr-2" />
            Upload Prescription
          </button>
        </div>

        {error && (
          <div className="mb-6">
            <ErrorMessage message={error} onRetry={fetchPrescriptions} />
          </div>
        )}

        {/* Upload Form */}
        {showUploadForm && (
          <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Upload New Prescription
            </h2>
            <form onSubmit={handleUpload} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Doctor Name *
                </label>
                <input
                  type="text"
                  value={formData.doctorName}
                  onChange={(e) =>
                    setFormData({ ...formData, doctorName: e.target.value })
                  }
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Dr. John Smith"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Prescription Date *
                </label>
                <input
                  type="date"
                  value={formData.prescriptionDate}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      prescriptionDate: e.target.value,
                    })
                  }
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image URL *
                </label>
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, imageUrl: e.target.value })
                  }
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="https://example.com/prescription.jpg"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Upload your prescription image to a service like Imgur and
                  paste the link here
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Notes (Optional)
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Any additional information..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition font-medium disabled:bg-gray-400"
                >
                  {uploading ? "Uploading..." : "Upload Prescription"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowUploadForm(false);
                    setFormData({
                      doctorName: "",
                      prescriptionDate: "",
                      imageUrl: "",
                      notes: "",
                    });
                  }}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Prescriptions List */}
        {prescriptions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {prescriptions.map((prescription) => (
              <div
                key={prescription.id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition"
              >
                {/* Image */}
                <div className="h-48 bg-gray-200 flex items-center justify-center">
                  {prescription.imageUrl ? (
                    <img
                      src={prescription.imageUrl}
                      alt="Prescription"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FileText size={64} className="text-gray-400" />
                  )}
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                        prescription.status
                      )}`}
                    >
                      {prescription.status}
                    </span>
                    {getStatusIcon(prescription.status)}
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    Dr. {prescription.doctorName}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Date: {formatDate(prescription.prescriptionDate)}
                  </p>

                  {prescription.notes && (
                    <p className="text-sm text-gray-700 mb-4 line-clamp-2">
                      {prescription.notes}
                    </p>
                  )}

                  <div className="flex gap-2">
                    <a
                      href={prescription.imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition text-center text-sm font-medium"
                    >
                      View Full
                    </a>
                    <button
                      onClick={() => handleDelete(prescription.id)}
                      className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={FileText}
            title="No prescriptions yet"
            message="Upload your prescriptions to keep track of your medical documents"
            action={
              <button
                onClick={() => setShowUploadForm(true)}
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
              >
                Upload First Prescription
              </button>
            }
          />
        )}
      </div>
    </div>
  );
};

export default PrescriptionList;
