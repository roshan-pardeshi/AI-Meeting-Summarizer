import React from 'react';

const Loader = ({ message = "Loading...", fullScreen = false }) => {
  const containerClasses = fullScreen 
    ? "fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/60 backdrop-blur-md"
    : "flex flex-col items-center justify-center p-8 w-full";

  return (
    <div className={containerClasses}>
      <div className="relative flex items-center justify-center">
        {/* Outer Ring */}
        <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
        {/* Inner Pulse */}
        <div className="absolute w-8 h-8 bg-primary-400/20 rounded-full animate-ping"></div>
      </div>
      {message && (
        <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-300 animate-pulse">
          {message}
        </p>
      )}
    </div>
  );
};

export default Loader;
