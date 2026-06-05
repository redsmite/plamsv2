import AppLayout from '@/Layouts/AppLayout';
import { usePage } from '@inertiajs/react';
import {
    FolderOpen, CheckCircle, XCircle, AlertTriangle,
    ExternalLink, Clock, TrendingUp, Users, Activity
} from 'lucide-react';
import { APPLICATION_TYPE_COLORS, formatDate, DEADLINE_CLASSES } from '@/lib/utils';

function StatCard({ label, value, icon: Icon, color = 'blue', sub }) {
    const colors = {
        blue:   'bg-blue-50 text-blue-600',
        green:  'bg-green-50 text-green-600',
        red:    'bg-red-50 text-red-600',
        yellow: 'bg-yellow-50 text-yellow-600',
        purple: 'bg-purple-50 text-purple-600',
        teal:   'bg-teal-50 text-teal-600',
    };
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4">
            <div className={`w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0 ${colors[color]}`}>
                <Icon className="w-5 h-5" />
            </div>
            <div>
                <div className="text-2xl font-bold text-gray-900">{value}</div>
                <div className="text-sm text-gray-500">{label}</div>
                {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
            </div>
        </div>
    );
}

function StageCard({ stage }) {
    return (
        <div className="bg-white rounded-lg border border-gray-200 p-4 flex items-center gap-4 hover:shadow-sm transition-shadow">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold flex-shrink-0">
                {stage.stage_number}
            </div>
            <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900 truncate">{stage.stage_name}</div>
                <div className="text-xs text-gray-400">
                    {stage.application_type || 'All Types'}
                    {stage.working_days ? ` • ${stage.working_days} days` : ''}
                </div>
            </div>
            <div className="text-right flex-shrink-0">
                <div className="text-lg font-semibold text-gray-800">{stage.active_count}</div>
                <div className="text-xs text-gray-400">pending</div>
            </div>
        </div>
    );
}

function ApplicationRow({ app }) {
    const typeClass = APPLICATION_TYPE_COLORS[app.application_type] || 'bg-gray-100 text-gray-700';
    const deadlineClass = DEADLINE_CLASSES[app.deadline_status] || DEADLINE_CLASSES.none;

    return (
        <a href={`/applications/${app.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0">
            <span className={`text-xs px-2 py-0.5 rounded font-medium ${typeClass}`}>
                {app.application_type}
            </span>
            <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900 truncate">{app.applicant_name}</div>
                <div className="text-xs text-gray-400">{app.application_number}</div>
            </div>
            <div className="text-right flex-shrink-0">
                <div className="text-xs text-gray-500">{app.stage_name}</div>
                {app.application_type === 'RFPA' && app.time_elapsed > 0 && (
                    <div className={`text-xs px-2 py-0.5 rounded border mt-1 ${deadlineClass}`}>
                        {app.time_elapsed}d elapsed
                    </div>
                )}
            </div>
        </a>
    );
}

export default function DashboardIndex({ stats, stageStats, recentApplications }) {
    const { auth } = usePage().props;
    const user = auth?.user;

    const byTypeMap = {};
    (stats.byType || []).forEach(t => { byTypeMap[t.application_type] = t.total; });

    return (
        <AppLayout title="Dashboard">
            <div className="space-y-6">
                {/* Welcome */}
                <div>
                    <h2 className="text-xl font-bold text-gray-900">
                        Welcome back, {user?.employee_name?.split(' ')[0]}
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                        Public Land Management System — DENR NCR
                    </p>
                </div>

                {/* Stat cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard label="Active Applications" value={stats.totalActive} icon={FolderOpen} color="blue" />
                    <StatCard label="Completed" value={stats.totalCompleted} icon={CheckCircle} color="green" />
                    <StatCard label="Rejected" value={stats.totalRejected} icon={XCircle} color="red" />
                    <StatCard label="ADR / Protested" value={stats.totalProtested} icon={AlertTriangle} color="yellow" />
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard label="Endorsed to SMD" value={stats.totalSMD} icon={ExternalLink} color="purple" />
                    <StatCard label="RFPA Avg. Days" value={`${stats.rfpaAvg}d`} icon={Clock} color="teal" sub="avg. time elapsed" />
                    <StatCard label="RFPA Overdue" value={stats.overdueCount} icon={Activity} color="red" sub="> 120 days" />
                    <StatCard label="My Inbox" value={stats.myInboxCount} icon={Users} color="blue" sub="pending in your stages" />
                </div>

                {/* Application types */}
                <div className="grid grid-cols-3 gap-4">
                    {['RFPA', 'MSA', 'IGPSA'].map(type => (
                        <div key={type} className={`rounded-xl border p-4 ${
                            type === 'RFPA' ? 'border-blue-200 bg-blue-50' :
                            type === 'MSA' ? 'border-purple-200 bg-purple-50' :
                            'border-teal-200 bg-teal-50'
                        }`}>
                            <div className="text-2xl font-bold text-gray-800">{byTypeMap[type] || 0}</div>
                            <div className="text-sm font-medium text-gray-600 mt-1">{type}</div>
                            <div className="text-xs text-gray-400">active applications</div>
                        </div>
                    ))}
                </div>

                {/* Two-column layout */}
                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Recent Applications */}
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-gray-800">Recent Applications</h3>
                            <a href="/applications" className="text-xs text-blue-600 hover:underline">View all →</a>
                        </div>
                        <div>
                            {recentApplications.length === 0 ? (
                                <div className="px-4 py-8 text-center text-sm text-gray-400">No applications yet</div>
                            ) : (
                                recentApplications.map(app => <ApplicationRow key={app.id} app={app} />)
                            )}
                        </div>
                    </div>

                    {/* Stage Overview */}
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-gray-800">Stage Overview</h3>
                            <a href="/stages" className="text-xs text-blue-600 hover:underline">Manage →</a>
                        </div>
                        <div className="p-3 space-y-2 max-h-96 overflow-y-auto">
                            {stageStats.filter(s => s.active_count > 0).slice(0, 15).map(stage => (
                                <StageCard key={stage.id} stage={stage} />
                            ))}
                            {stageStats.filter(s => s.active_count > 0).length === 0 && (
                                <div className="py-8 text-center text-sm text-gray-400">All stages are clear</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
