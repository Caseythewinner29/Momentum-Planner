import React from 'react';
import { Link } from 'react-router-dom';

export default function PageNotFound() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-800 flex flex-col">
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold text-stone-900">Page not found</h1>
          <p className="text-stone-500">That page doesn't exist in Momentum Planner.</p>
          <Link
            to="/"
            className="inline-block px-4 py-2 rounded-lg bg-[#5F7161] hover:bg-[#4F6355] text-white text-sm font-medium transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
      <footer className="px-4 pb-8 pt-4 text-center">
        <p className="text-xs text-stone-400">
          © {new Date().getFullYear()} Casey Goldstein. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
