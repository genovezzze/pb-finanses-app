'use client';

import Link from 'next/link';

interface Props {
  message?: string;
}

export default function AccessDenied({ message = 'Jums nav piekļuves šai sadaļai.' }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
      <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 15v2m0 0v2m0-2h2m-2 0H10m2-11a1 1 0 00-1 1v4a1 1 0 002 0V7a1 1 0 00-1-1zm0-4a9 9 0 110 18A9 9 0 0112 2z" />
        </svg>
      </div>
      <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-2">Piekļuve liegta</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm">{message}</p>
      <Link
        href="/"
        className="px-4 py-2 bg-brand-dark text-white rounded-xl text-sm font-medium hover:bg-brand-dark/90 transition-colors"
      >
        Atpakaļ uz sākumu
      </Link>
    </div>
  );
}
