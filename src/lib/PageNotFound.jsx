import React from 'react';
import { Link } from 'react-router-dom';

export default function PageNotFound() {
  return (
    <div className="min-h-screen bg-[#F6F8FC] text-slate-800 flex flex-col">
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold text-slate-900">Page not found</h1>
          <p className="text-slate-500">That page doesn't exist in Momentum Planner.</p>
          <Link
            to="/"
            className="inline-block px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
      <footer className="px-4 pb-8 pt-4 text-center">
        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} Casey Goldstein. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
