import AppLayout from '@/Layouts/AppLayout';
import { formatDateTime } from '@/lib/utils';
import Pagination from '@/Components/Pagination';
import { AlertTriangle, Eye } from 'lucide-react';
import { Link } from '@inertiajs/react';

export default function AdrPage({ applications }) {
    const apps = applications?.data || [];

    return (
        <AppLayout title="ADR — Administrative Dispute Resolution">
            <div className="space-y-4">
                <div className="flex items-center gap-2 text-orange-700 bg-orange-50 border border-orange-200 rounded-lg px-3 py-1.5 text-sm font-medium w-fit">
                    <AlertTriangle className="w-4 h-4" />
                    {applications?.meta?.total ?? 0} applications under ADR
                </div>

                <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-3 text-sm text-orange-800">
                    Applications filed for ADR have their TAT (Turn-Around Time) counter paused. They remain visible in all relevant stage views.
                </div>

                {apps.length === 0 ? (
                    <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-sm text-gray-400">
                        No applications under ADR
                    </div>
                ) : (
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200">
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Application No.</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Applicant</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Type</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Current Stage</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Date Protested</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Reason</th>
                                    <th className="px-4 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {apps.map(app => (
                                    <tr key={app.id} className="hover:bg-orange-50/40 transition-colors">
                                        <td className="px-4 py-3 font-mono text-xs text-gray-700">{app.application_number || `#${app.id}`}</td>
                                        <td className="px-4 py-3 font-medium text-gray-900">{app.applicant_name}</td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{app.application_type}</span>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-gray-500">{app.stage?.stage_name || '—'}</td>
                                        <td className="px-4 py-3 text-xs text-gray-500">{formatDateTime(app.dateProtested)}</td>
                                        <td className="px-4 py-3 text-xs text-orange-700 max-w-xs">
                                            <p className="truncate" title={app.reasonProtested}>{app.reasonProtested || '—'}</p>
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

                <Pagination meta={applications?.meta} baseUrl="/applications/adr" />
            </div>
        </AppLayout>
    );
}
