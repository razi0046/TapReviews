import React from 'react';
import { Check } from 'lucide-react';

/**
 * Standalone exit screen displayed when a customer closes a public business
 * review page and the browser restricts window.close() (e.g. tabs opened directly
 * via QR scan or NFC tap). Kept completely separate from TapReviews layout.
 */
export const ReviewExitScreen: React.FC = () => {
  return (
    <div
      data-testid="review-exit-screen"
      className="min-h-screen bg-[#FAF9F5] text-[#1C1C1E] flex items-center justify-center p-6"
    >
      <div className="bg-white rounded-3xl max-w-sm w-full p-8 border border-[#ECEAE4] shadow-[0_12px_40px_rgba(0,0,0,0.06)] text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <Check className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-[#1C1C1E]">
          Thank you for visiting!
        </h1>
        <p className="text-sm text-[#636366] leading-relaxed">
          You may now close this browser tab.
        </p>
      </div>
    </div>
  );
};
