import AppLayout from '@/Layouts/AppLayout';
import { formatDate, formatDateTime } from '@/lib/utils';
import Pagination from '@/Components/Pagination';
import { XCircle, Eye } from 'lucide-react';
import { Link } from '@inertiajs/react';

export default function RejectedPage({ applications }) {
    const apps = applications?.data || [];

    return (
        <AppLayout title="Rejected Applications">
            <div className="space-y-4">
                <div className="flex items-center gap-2 text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-1.5 text-sm font-medium w-fit">
                    <XCircle className="w-4 h-4" />
                    {applications?.meta?.total ?? 0} rejected applications
                </div>

                {apps.length === 0 ? (
                    <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-sm text-gray-400">
                        No rejected applications
                    </div>
                ) : (
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200">
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Application No.</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Applicant</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Type</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Date Rejected</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Reason</th>
                                    <th className="px-4 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {apps.map(app => (
                                    <tr key={app.id} className="hover:bg-red-50/40 transition-colors">
                                        <td className="px-4 py-3 font-mono text-xs text-gray-700">{app.application_number || `#${app.id}`}</td>
                                        <td className="px-4 py-3 font-medium text-gray-900">{app.applicant_name}</td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{app.application_type}</span>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-gray-500">{formatDateTime(app.dateRejected)}</td>
                                        <td className="px-4 py-3 text-xs text-red-700 max-w-xs">
                                            <p className="truncate" title={app.reasonRejected}>{app.reasonRejected || '—'}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <Link href={`/applications/${app.id}`}
                                                className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium">
                                                <Eye className="w-3.5 h-3.5" /> View
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <Pagination meta={applications?.meta} baseUrl="/applications/rejected" />
            </div>
        </AppLayout>
    );
}
