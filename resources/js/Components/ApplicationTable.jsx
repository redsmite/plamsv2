import { Link } from '@inertiajs/react';
import { Eye, AlertTriangle, CheckCircle } from 'lucide-react';
import { APPLICATION_TYPE_COLORS, DEADLINE_CLASSES, formatDate } from '@/lib/utils';

const STAGE_COLORS = [
    'bg-blue-600', 'bg-indigo-500', 'bg-violet-500', 'bg-purple-500',
    'bg-pink-500', 'bg-rose-500', 'bg-orange-500', 'bg-amber-500',
    'bg-yellow-500', 'bg-lime-500', 'bg-green-500', 'bg-teal-500',
    'bg-cyan-500', 'bg-sky-500', 'bg-blue-500',
];

function DeadlineBadge({ status, elapsed, appType }) {
    if (appType !== 'RFPA' || !elapsed) return null;
    const cls = DEADLINE_CLASSES[status] || DEADLINE_CLASSES.none;
    return (
        <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded border ${cls}`}>
            {status === 'overdue' && <AlertTriangle className="w-3 h-3" />}
            {elapsed}d
        </span>
    );
}

export default function ApplicationTable({ applications, showStage = true }) {
    if (!applications || applications.length === 0) {
        return (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                <div className="text-gray-400 text-sm">No applications found</div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Application No.</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Applicant</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Type</th>
                            {showStage && <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Stage</th>}
                            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Date Filed</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">TAT</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Flags</th>
                            <th className="px-4 py-3"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {applications.map((app) => {
                            const typeClass = APPLICATION_TYPE_COLORS[app.application_type] || 'bg-gray-100 text-gray-700';
                            const stageNum = app.stage?.stage_number || 0;
                            const stageColor = STAGE_COLORS[(stageNum - 1) % STAGE_COLORS.length];

                            return (
                                <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-4 py-3">
                                        <span className="font-mono text-xs text-gray-800">{app.application_number || `#${app.id}`}</span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="font-medium text-gray-900 text-sm">{app.applicant_name}</div>
                                        {app.survey_no && (
                                            <div className="text-xs text-gray-400">Svy: {app.survey_no}</div>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`text-xs px-2 py-0.5 rounded font-medium ${typeClass}`}>
                                            {app.application_type}
                                        </span>
                                        {app.rfpa_application_type && (
                                            <div className="text-xs text-gray-400 mt-0.5 capitalize">{app.rfpa_application_type}</div>
                                        )}
                                    </td>
                                    {showStage && (
                                        <td className="px-4 py-3">
                                            {app.stage ? (
                                                <div className="flex items-center gap-2">
                                                    <span className={`w-6 h-6 rounded-full text-white text-xs flex items-center justify-center font-bold flex-shrink-0 ${stageColor}`}>
                                                        {app.stage.stage_number}
                                                    </span>
                                                    <span className="text-xs text-gray-700 leading-tight">{app.stage.stage_name}</span>
                                                </div>
                                            ) : '—'}
                                        </td>
                                    )}
                                    <td className="px-4 py-3 text-xs text-gray-500">{formatDate(app.date_filed)}</td>
                                    <td className="px-4 py-3">
                                        <DeadlineBadge
                                            status={app.deadline_status}
                                            elapsed={app.time_elapsed}
                                            appType={app.application_type}
                                        />
                                        {app.application_type !== 'RFPA' && <span className="text-xs text-gray-300">—</span>}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-wrap gap-1">
                                            {app.isProtested ? (
                                                <span className="text-xs bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded">ADR</span>
                                            ) : null}
                                            {app.isRejected ? (
                                                <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded">Rejected</span>
                                            ) : null}
                                            {app.isEndorsedSMD ? (
                                                <span className="text-xs bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">SMD</span>
                                            ) : null}
                                            {app.isCompleted ? (
                                                <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                                                    <CheckCircle className="w-3 h-3" /> Done
                                                </span>
                                            ) : null}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Link
                                            href={`/applications/${app.id}`}
                                            className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
                                        >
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
    );
}
