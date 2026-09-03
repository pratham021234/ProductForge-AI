import React from 'react';
import { Report } from '@/lib/api/reports';

interface ReportStatusBadgeProps {
  status: Report['status'];
  className?: string;
}

export default function ReportStatusBadge({ status, className = '' }: ReportStatusBadgeProps) {
  let colorClasses = '';
  
  switch (status) {
    case 'DRAFT':
      colorClasses = 'bg-gray-100 text-gray-800 ring-gray-500/10';
      break;
    case 'GENERATING':
      colorClasses = 'bg-blue-100 text-blue-800 ring-blue-500/10 animate-pulse';
      break;
    case 'COMPLETED':
      colorClasses = 'bg-green-100 text-green-800 ring-green-500/10';
      break;
    case 'FAILED':
      colorClasses = 'bg-red-100 text-red-800 ring-red-500/10';
      break;
    default:
      colorClasses = 'bg-gray-100 text-gray-800 ring-gray-500/10';
  }

  return (
    <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${colorClasses} ${className}`}>
      {status === 'GENERATING' ? 'Generating' : 
       status === 'DRAFT' ? 'Draft' : 
       status === 'COMPLETED' ? 'Completed' : 
       'Failed'}
    </span>
  );
}
