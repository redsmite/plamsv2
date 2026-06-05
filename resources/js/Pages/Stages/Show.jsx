import AppLayout from '@/Layouts/AppLayout';
import { Link } from '@inertiajs/react';
import { ArrowLeft, Eye, Clock, Users } from 'lucide-react';
import { APPLICATION_TYPE_COLORS, DEADLINE_CLASSES, formatDate } from '@/lib/utils';

function DeadlineBadge({ status, elapsed }) {
    if (!elapsed && elapsed !== 0) return <span className="text-gray-300 text-xs">—</span>;
    const cls = DEADLINE_CLASSES[status] || DEADLINE_CLASSES.none;
    return (
        <span className={`inline-flex items-center text-xs px-2 py-0.5 rounded border ${cls}`}>
            {elapsed}d
        </span>
    );
}

export default function StageShow({ stage, applications }) {
    const typeClass = APPLICATION_TYPE_COLORS[stage.application_type] || 'bg-gray-100 text-gray-600';

    return (
        <AppLayout title={`Stage ${stage.stage_number}: ${stage.stage_name}`}>
            <div className="space-y-5">
                {/* Back + Header */}
                <div>
                    <Link href="/stages"
                        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-3">
                        <ArrowLeft className="w-4 h-4" /> Back to Stages
                    </Link>

                    <div className="bg-white rounded-xl border border-gray-200 p-5">
                        <div className="flex flex-wrap items-start gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white text-xl font-bold flex items-center justify-center flex-shrink-0">
                                {stage.stage_number}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 flex-wrap mb-1">
                                    <h2 className="text-lg font-bold text-gray-900">{stage.stage_name}</h2>
                                    {stage.application_type && (
                                        <span className={`text-xs px-2 py-0.5 rounded font-medium ${typeClass}`}>
                                            {stage.application_type}
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                    {stage.working_days && (
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3.5 h-3.5" />
                                            {stage.working_days} working days
                                        </span>
                                    )}
                                    <span className="flex items-center gap-1">
                                        <Users className="w-3.5 h-3.5" />
                                        {stage.assigned_users.length} staff assigned
                                    </span>
                                    <span>{applications.length} pending</span>
                                </div>
                            </div>
                        </div>

                        {/* Assigned users */}
                        {stage.assigned_users.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-gray-100">
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Assigned Staff</p>
                                <div className="flex flex-wrap gap-2">
                                    {stage.assigned_users.map(u => (
                                        <div key={u.id}
                                            className="flex items-center gap-2 bg-gray-100 rounded-full px-3 py-1.5 text-xs text-gray-700">
                                            <div className="w-5 h-5 rounded-full bg-blue-200 text-blue-700 flex items-center justify-center text-xs font-bold">
                                                {u.employee_name?.charAt(0)}
                                            </div>
                                            <span>{u.employee_name}</span>
                                            <span className="text-gray-400 capitalize">({u.user_type?.replace(/_/g, ' ')})</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Working days legend */}
                {stage.working_days && (
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                        <span className="text-gray-500 font-medium">TAT Legend:</span>
                        {[
                            { label: '< 20%', cls: 'bg-green-100 text-green-700 border-green-200' },
                            { label: '20–60%', cls: 'bg-blue-100 text-blue-700 border-blue-200' },
                            { label: '60–80%', cls: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
                            { label: '80–100%', cls: 'bg-red-100 text-red-700 border-red-200' },
                            { label: 'Overdue', cls: 'bg-red-100 text-red-900 border-red-300 animate-pulse' },
                        ].map(item => (
                            <span key={item.label} className={`px-2 py-0.5 rounded border ${item.cls}`}>{item.label}</span>
                        ))}
                    </div>
                )}

                {/* Applications table */}
                {applications.length === 0 ? (
                    <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                        <div className="text-gray-400 text-sm">No pending applications in this stage</div>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                            <span className="text-sm font-semibold text-gray-700">
                                {applications.length} Application{applications.length !== 1 ? 's' : ''} Pending
                            </span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100">
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Application No.</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Applicant</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Type</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Date Filed</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">TAT</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Examiner</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Flags</th>
                                        <th className="px-4 py-3"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {applications.map(app => {
                                        const typeColor = APPLICATION_TYPE_COLORS[app.application_type] || 'bg-gray-100 text-gray-700';
                                        return (
                                            <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-4 py-3 font-mono text-xs text-gray-700">
                                                    {app.application_number || `#${app.id}`}
                                                </td>
                                                <td className="px-4 py-3 font-medium text-gray-900">{app.applicant_name}</td>
                                                <td className="px-4 py-3">
                                                    <span className={`text-xs px-2 py-0.5 rounded font-medium ${typeColor}`}>
                                                        {app.application_type}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-xs text-gray-500">{formatDate(app.date_filed)}</td>
                                                <td className="px-4 py-3">
                                                    <DeadlineBadge status={app.deadline_status} elapsed={app.time_elapsed} />
                                                </td>
                                                <td className="px-4 py-3 text-xs text-gray-500">{app.examiner || '—'}</td>
                                                <td className="px-4 py-3">
                                                    <div className="flex flex-wrap gap-1">
                                                        {app.isProtested ? (
                                                            <span className="text-xs bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded">ADR</span>
                                                        ) : null}
                                                        {app.isRejected ? (
                                                            <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded">Rejected</span>
                                                        ) : null}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <Link href={`/applications/${app.id}`}
                                                        className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium">
                                                        <Eye className="w-3.5 h-3.5" /> View
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
