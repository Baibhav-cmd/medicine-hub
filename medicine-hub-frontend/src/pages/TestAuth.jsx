import React, { useState } from 'react';

const TestAuth = () => {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState({});

  const API_BASE_URL = 'http://localhost:8080/api';

  const testEndpoint = async (endpoint, requiresAuth = false) => {
    setLoading(prev => ({ ...prev, [endpoint]: true }));
    
    try {
      const headers = {
        'Content-Type': 'application/json',
      };

      if (requiresAuth) {
        const token = localStorage.getItem('token');
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, { headers });
      const data = await response.json();

      setResults(prev => ({
        ...prev,
        [endpoint]: {
          status: response.status,
          success: response.ok,
          data: data,
        }
      }));
    } catch (error) {
      setResults(prev => ({
        ...prev,
        [endpoint]: {
          status: 'ERROR',
          success: false,
          error: error.message,
        }
      }));
    } finally {
      setLoading(prev => ({ ...prev, [endpoint]: false }));
    }
  };

  const checkToken = () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (!token) {
      return { hasToken: false, message: 'No token found in localStorage' };
    }

    try {
      // Decode JWT (split by . and decode middle part)
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        hasToken: true,
        token: token.substring(0, 20) + '...',
        payload: payload,
        user: user ? JSON.parse(user) : null,
        expired: payload.exp * 1000 < Date.now(),
      };
    } catch (error) {
      return {
        hasToken: true,
        error: 'Invalid token format',
        token: token.substring(0, 20) + '...',
      };
    }
  };

  const tokenInfo = checkToken();

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Authentication Debug Tool</h1>

        {/* Token Information */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Token Information</h2>
          <pre className="bg-gray-100 p-4 rounded overflow-auto text-sm">
            {JSON.stringify(tokenInfo, null, 2)}
          </pre>
        </div>

        {/* Test Buttons */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Test Endpoints</h2>
          <div className="space-y-3">
            <button
              onClick={() => testEndpoint('/debug/public', false)}
              disabled={loading['/debug/public']}
              className="w-full px-4 py-3 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-400"
            >
              {loading['/debug/public'] ? 'Testing...' : 'Test Public Endpoint (No Auth)'}
            </button>

            <button
              onClick={() => testEndpoint('/debug/auth', true)}
              disabled={loading['/debug/auth']}
              className="w-full px-4 py-3 bg-green-500 text-white rounded hover:bg-green-600 disabled:bg-gray-400"
            >
              {loading['/debug/auth'] ? 'Testing...' : 'Test Auth Endpoint (Requires Login)'}
            </button>

            <button
              onClick={() => testEndpoint('/debug/admin', true)}
              disabled={loading['/debug/admin']}
              className="w-full px-4 py-3 bg-purple-500 text-white rounded hover:bg-purple-600 disabled:bg-gray-400"
            >
              {loading['/debug/admin'] ? 'Testing...' : 'Test Admin Endpoint (Requires ADMIN)'}
            </button>

            <button
              onClick={() => testEndpoint('/admin/statistics', true)}
              disabled={loading['/admin/statistics']}
              className="w-full px-4 py-3 bg-red-500 text-white rounded hover:bg-red-600 disabled:bg-gray-400"
            >
              {loading['/admin/statistics'] ? 'Testing...' : 'Test Real Admin Statistics (Production Endpoint)'}
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Test Results</h2>
          {Object.keys(results).length === 0 ? (
            <p className="text-gray-500">No tests run yet. Click a button above to test an endpoint.</p>
          ) : (
            <div className="space-y-4">
              {Object.entries(results).map(([endpoint, result]) => (
                <div key={endpoint} className="border border-gray-200 rounded p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{endpoint}</h3>
                    <span className={`px-3 py-1 rounded text-sm ${
                      result.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {result.status}
                    </span>
                  </div>
                  <pre className="bg-gray-100 p-3 rounded overflow-auto text-xs">
                    {JSON.stringify(result.data || result.error, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-6">
          <h3 className="font-semibold text-yellow-800 mb-2">Expected Results:</h3>
          <ul className="list-disc list-inside text-sm text-yellow-700 space-y-1">
            <li><strong>Public Endpoint:</strong> Should always return 200 OK</li>
            <li><strong>Auth Endpoint:</strong> Should return 200 OK if logged in, 403 if not</li>
            <li><strong>Admin Endpoint:</strong> Should return 200 OK if logged in as ADMIN, 403 otherwise</li>
            <li><strong>Token payload should contain:</strong> "role": "ADMIN" (check Token Information above)</li>
            <li><strong>Authorities should include:</strong> "ROLE_ADMIN" in the auth/admin responses</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default TestAuth;