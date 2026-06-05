import AppLayout from '@/Layouts/AppLayout';
import ApplicationTable from '@/Components/ApplicationTable';
import AddApplicationModal from '@/Components/Modals/AddApplicationModal';
import { router } from '@inertiajs/react';
import { useState } from 'react';
import { Plus, Search, Inbox as InboxIcon } from 'lucide-react';

export default function InboxPage({ applications, myStages, filters }) {
    const [showModal, setShowModal] = useState(false);
    const [search, setSearch]       = useState(filters?.search || '');
    const [stageId, setStageId]     = useState(filters?.stage_id || '');

    const applyFilter = () => {
        router.get('/applications/inbox', { search, stage_id: stageId }, { preserveState: true });
    };

    const total = applications?.meta?.total ?? (applications?.data?.length ?? 0);

    return (
        <AppLayout title="My Inbox">
            <div className="space-y-4">
                {/* Header */}
                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2 text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-1.5 text-sm font-medium">
                        <InboxIcon className="w-4 h-4" />
                        {total} pending
                    </div>

                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && applyFilter()}
                            placeholder="Search…"
                            className="pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"
                        />
                    </div>

                    {myStages.length > 1 && (
                        <select value={stageId} onChange={e => { setStageId(e.target.value); }}
                            className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                            <option value="">All My Stages</option>
                            {myStages.map(s => (
                                <option key={s.id} value={s.id}>Stage {s.stage_number}: {s.stage_name}</option>
                            ))}
                        </select>
                    )}

                    <button onClick={applyFilter}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">
                        Filter
                    </button>

                    <div className="ml-auto">
                        <button onClick={() => setShowModal(true)}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm">
                            <Plus className="w-4 h-4" /> New Application
                        </button>
                    </div>
                </div>

                {/* My Stages Summary */}
                {myStages.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        {myStages.map(s => (
                            <div key={s.id} className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs">
                                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                                    {s.stage_number}
                                </span>
                                <span className="text-gray-700">{s.stage_name}</span>
                            </div>
                        ))}
                    </div>
                )}

                <ApplicationTable applications={applications?.data || []} showStage />
            </div>

            <AddApplicationModal isOpen={showModal} onClose={() => setShowModal(false)} />
        </AppLayout>
    );
}
