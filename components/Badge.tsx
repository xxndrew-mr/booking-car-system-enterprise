import React from 'react';
import { BookingStatus } from '../types';

interface BadgeProps {
  status: BookingStatus;
}

export const StatusBadge: React.FC<BadgeProps> = ({ status }) => {
  const getStyles = () => {
    switch (status) {
      case BookingStatus.APPROVED:
        return 'bg-green-100 text-green-800 border-green-200';
      case BookingStatus.REJECTED:
        return 'bg-red-100 text-red-800 border-red-200';
      case BookingStatus.PENDING_MANAGER:
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case BookingStatus.PENDING_GA:
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case BookingStatus.COMPLETED:
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getLabel = () => {
    switch (status) {
      case BookingStatus.PENDING_MANAGER: return 'Needs Manager Approval';
      case BookingStatus.PENDING_GA: return 'Needs GA Approval';
      case BookingStatus.APPROVED: return 'Approved / Ready';
      default: return status.replace('_', ' ');
    }
  };

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStyles()}`}>
      {getLabel()}
    </span>
  );
};