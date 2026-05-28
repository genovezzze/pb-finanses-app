'use client';

import { DocumentStatus, STATUS_LABELS } from '../../types/types';

const STATUS_STYLES: Record<DocumentStatus, string> = {
  sanemts:              'bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800',
  atpazits:             'bg-teal-100 text-teal-800 border border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-800',
  neskaidrs:            'bg-gray-100 text-gray-700 border border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600',
  iespejams_duplikats:  'bg-brand-pale text-brand-dark border border-brand-light dark:bg-brand-dark/20 dark:text-brand-light dark:border-brand-mid',
  gatavs_importam:      'bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800',
  apstiprinats:         'bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800',
  noraidits:            'bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800',
};

const STATUS_DOTS: Record<DocumentStatus, string> = {
  sanemts:              'bg-blue-500',
  atpazits:             'bg-teal-500',
  neskaidrs:            'bg-gray-400',
  iespejams_duplikats:  'bg-brand-mid',
  gatavs_importam:      'bg-green-500',
  apstiprinats:         'bg-emerald-600',
  noraidits:            'bg-red-500',
};

interface StatusBadgeProps {
  status: DocumentStatus;
  size?: 'sm' | 'md';
}

export default function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const base = size === 'sm'
    ? 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium'
    : 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold';

  return (
    <span className={`${base} ${STATUS_STYLES[status]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOTS[status]}`} />
      {STATUS_LABELS[status]}
    </span>
  );
}
