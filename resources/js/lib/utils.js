import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) { return twMerge(clsx(inputs)); }

export function formatDate(dateStr) {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-PH', { year:'numeric', month:'short', day:'numeric' });
}

export function formatDateTime(dateStr) {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString('en-PH', { year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });
}

export const DEADLINE_CLASSES = {
    green:   'bg-green-100 text-green-800 border-green-200',
    blue:    'bg-blue-100 text-blue-800 border-blue-200',
    yellow:  'bg-yellow-100 text-yellow-800 border-yellow-200',
    red:     'bg-red-100 text-red-800 border-red-200',
    overdue: 'bg-red-100 text-red-900 border-red-300 animate-pulse',
    none:    'bg-gray-100 text-gray-600 border-gray-200',
};

export const APPLICATION_TYPE_COLORS = {
    RFPA:  'bg-blue-100 text-blue-800',
    MSA:   'bg-purple-100 text-purple-800',
    IGPSA: 'bg-teal-100 text-teal-800',
};

export const USER_TYPE_LABELS = {
    admin:            'Administrator',
    red:              'Regional Executive Director',
    'ard-ts':         'ARD Technical Services',
    division_chief:   'Division Chief',
    section_chief:    'Section Chief',
    unit_head:        'Unit Head',
    examiner:         'Examiner',
    investigator:     'Investigator',
    geodetic_engineer:'Geodetic Engineer',
    employee:         'Employee',
};
