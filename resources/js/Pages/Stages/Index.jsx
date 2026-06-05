import AppLayout from '@/Layouts/AppLayout';
import { Link, useForm, usePage, router } from '@inertiajs/react';
import { useState } from 'react';
import { Users, ChevronRight, Plus, X } from 'lucide-react';

const TYPE_COLORS = {
    RFPA:  'bg-blue-100 text-blue-700 border-blue-200',
    MSA:   'bg-purple-100 text-purple-700 border-purple-200',
    IGPSA: 'bg-teal-100 text-teal-700 border-teal-200',
};

function StageCard({ stage, allUsers, canManage }) {
    const { data, setData, post, processing, reset } = useForm({ user_id: '' });
    const [showAssign, setShowAssign] = useState(false);

    const handleAssign = (e) => {
        e.preventDefault();
        if (!data.user_id) return;
        post(`/stages/${stage.id}/assign-user`, {
            preserveScroll: true,
            onSuccess: () => { reset(); setShowAssign(false); },
        });
    };

    const handleRemove = (userId) => {
        if (!confirm('Remove this user from the stage?')) return;
        router.delete(`/stages/${stage.id}/users/${userId}`, { preserveScroll: true });
    };

    const typeColor = TYPE_COLORS[stage.application_type] || 'bg-gray-100 text-gray-600 border-gray-200';

    return (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-sm transition-shadow">
            <div className="flex items-start gap-3 p-4 border-b border-gray-100">
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center flex-shrink-0">
                    {stage.stage_number}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-semibold text-gray-900 leading-tight">{stage.stage_name}</h3>
                        {stage.application_type && (
                            <span className={`text-xs px-2 py-0.5 rounded border font-medium flex-shrink-0 ${typeColor}`}>
                                {stage.application_type}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400 flex-wrap">
                        {stage.working_days && <span>{stage.working_days} working days</span>}
                        <span className="font-medium text-blue-600">{stage.application_count} pending</span>
                    </div>
                </div>
                <Link
                    href={`/stages/${stage.id}`}
                    className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium flex-shrink-0"
                >
                    View <ChevronRight className="w-3 h-3" />
                </Link>
            </div>

            {/* Assigned users */}
            <div className="px-4 py-3">
                <div className="flex items-center gap-2 mb-2">
                    <Users className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-xs font-medium text-gray-500">
                        Assigned Staff ({stage.assigned_users.length})
                    </span>
                    {canManage && (
                        <button
                            onClick={() => setShowAssign(v => !v)}
                            className="ml-auto text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                        >
                            <Plus className="w-3 h-3" /> Assign
                        </button>
                    )}
                </div>

                {stage.assigned_users.length === 0 ? (
                    <p className="text-xs text-gray-400 italic">No staff assigned yet</p>
                ) : (
                    <div className="flex flex-wrap gap-1.5">
                        {stage.assigned_users.map(u => (
                            <div key={u.id} className="flex items-center gap-1 bg-gray-100 rounded-full px-2.5 py-1 text-xs text-gray-700">
                                <span>{u.employee_name}</span>
                                {canManage && (
                                    <button
                                        onClick={() => handleRemove(u.id)}
                                        className="text-gray-400 hover:text-red-500 ml-0.5"
                                        title="Remove from stage"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {showAssign && canManage && (
                    <form onSubmit={handleAssign} className="mt-3 flex gap-2">
                        <select
                            value={data.user_id}
                            onChange={e => setData('user_id', e.target.value)}
                            className="flex-1 min-w-0 px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Select user…</option>
                            {allUsers
                                .filter(u => !stage.assigned_users.some(a => a.id === u.id))
                                .map(u => (
                                    <option key={u.id} value={u.id}>
                                        {u.employee_name} ({u.user_type})
                                    </option>
                                ))
                            }
                        </select>
                        <button
                            type="submit"
                            disabled={processing || !data.user_id}
                            className="px-3 py-1.5 text-xs text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex-shrink-0"
                        >
                            Add
                        </button>
                        <button
                            type="button"
                            onClick={() => { setShowAssign(false); reset(); }}
                            className="px-3 py-1.5 text-xs text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 flex-shrink-0"
                        >
                            Cancel
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

export default function StagesIndex({ stages, allUsers }) {
    const { auth } = usePage().props;
    const user = auth?.user;

    const canManage = user && [
        'admin', 'red', 'ard-ts', 'division_chief', 'section_chief'
    ].includes(user.user_type);

    const rfpaStages  = stages.filter(s => s.application_type === 'RFPA' || !s.application_type);
    const msaStages   = stages.filter(s => s.application_type === 'MSA');
    const igpsaStages = stages.filter(s => s.application_type === 'IGPSA');

    const SectionHeader = ({ color, label, count }) => (
        <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full inline-block ${color}`} />
            {label} <span className="text-gray-400 font-normal">({count} stages)</span>
        </h2>
    );

    return (
        <AppLayout title="Stages">
            <div className="space-y-6">
                <p className="text-sm text-gray-500">
                    All workflow stages and their assigned staff. Users only see applications in their inbox for stages they are assigned to.
                </p>

                {rfpaStages.length > 0 && (
                    <div>
                        <SectionHeader color="bg-blue-500" label="RFPA Workflow" count={rfpaStages.length} />
                        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                            {rfpaStages.map(stage => (
                                <StageCard key={stage.id} stage={stage} allUsers={allUsers} canManage={canManage} />
                            ))}
                        </div>
                    </div>
                )}

                {msaStages.length > 0 && (
                    <div>
                        <SectionHeader color="bg-purple-500" label="MSA Workflow" count={msaStages.length} />
                        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                            {msaStages.map(stage => (
                                <StageCard key={stage.id} stage={stage} allUsers={allUsers} canManage={canManage} />
                            ))}
                        </div>
                    </div>
                )}

                {igpsaStages.length > 0 && (
                    <div>
                        <SectionHeader color="bg-teal-500" label="IGPSA Workflow" count={igpsaStages.length} />
                        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                            {igpsaStages.map(stage => (
                                <StageCard key={stage.id} stage={stage} allUsers={allUsers} canManage={canManage} />
                            ))}
                        </div>
                    </div>
                )}

                {stages.length === 0 && (
                    <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                        <p className="text-sm text-gray-400 mb-2">No stages configured yet.</p>
                        <p className="text-xs text-gray-400">
                            Run: <code className="bg-gray-100 px-1.5 py-0.5 rounded">php artisan db:seed --class=StageSeeder</code>
                        </p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
