import React from "react";
import { AlertCircle } from "lucide-react";

export const ErrorAlert = ({ message }) => (
  <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
    <AlertCircle className="w-5 h-5" />
    <span>{message}</span>
  </div>
);
