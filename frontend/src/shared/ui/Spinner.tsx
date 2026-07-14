import React from "react";

const Spinner = () => {
  return (
  <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      
      {/* BIG Spinner */}
      <div className="relative">
        <div className="h-24 w-24 rounded-full border-4 border-white/10" />
        <div className="absolute inset-0 h-24 w-24 rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />
      </div>

      {/* Main Message */}
      <div className="space-y-3">
        <p className="text-2xl font-bold text-white tracking-wide">
          Selenium is running...
        </p>

        <p className="text-base text-slate-300 animate-pulse">
          Please wait while we validate your test
        </p>

        {/* Warning / Note */}
        <p className="text-sm text-red-400 max-w-md">
          ⚠️ If the test steps or Selenium script are incorrect, the test will be marked as <span className="font-semibold">FAILED</span>.
        </p>
      </div>
    </div>
  );
};

export default Spinner;