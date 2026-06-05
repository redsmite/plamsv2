import AppLayout from '@/Layouts/AppLayout';
import ApplicationTable from '@/Components/ApplicationTable';
import Pagination from '@/Components/Pagination';
import AddApplicationModal from '@/Components/Modals/AddApplicationModal';
import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Plus, Search, Filter } from 'lucide-react';

export default function AllApplications({ applications, filters, stages }) {
    const { auth } = usePage().props;
    const [showModal, setShowModal] = useState(false);
    const [search, setSearch]       = useState(filters?.search || '');
    const [type, setType]           = useState(filters?.type || '');
    const [stageId, setStageId]     = useState(filters?.stage_id || '');

    const applyFilter = () => {
        router.get('/applications', { search, type, stage_id: stageId }, { preserveState: true });
    };

    const clearFilters = () => {
        setSearch(''); setType(''); setStageId('');
        router.get('/applications');
    };

    const user = auth?.user;
    const canAdd = user && user.stage_access; // Stage 1 users can add

    return (
        <AppLayout title="All Applications">
            <div className="space-y-4">
                {/* Toolbar */}
                <div className="flex flex-wrap items-center gap-3">
                    {/* Search */}
                    <div className="relative flex-1 min-w-48">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && applyFilter()}
                            placeholder="Search by name, number, survey no…"
                            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Type filter */}
                    <select
                        value={type}
                        onChange={e => { setType(e.target.value); }}
                        className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                        <option value="">All Types</option>
                        <option value="RFPA">RFPA</option>
                        <option value="MSA">MSA</option>
                        <option value="IGPSA">IGPSA</option>
                    </select>

                    {/* Stage filter */}
                    <select
                        value={stageId}
                        onChange={e => setStageId(e.target.value)}
                        className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                        <option value="">All Stages</option>
                        {stages.map(s => (
                            <option key={s.id} value={s.id}>Stage {s.stage_number}: {s.stage_name}</option>
                        ))}
                    </select>

                    <button
                        onClick={applyFilter}
                        className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Filter className="w-4 h-4" /> Filter
                    </button>

                    {(search || type || stageId) && (
                        <button onClick={clearFilters} className="text-sm text-gray-500 hover:text-gray-700 underline">
                            Clear
                        </button>
                    )}

                    <div className="ml-auto">
                        <button
                            onClick={() => setShowModal(true)}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                        >
                            <Plus className="w-4 h-4" /> New Application
                        </button>
                    </div>
                </div>

                {/* Total */}
                <div className="text-sm text-gray-500">
                    {applications?.meta?.total ?? 0} application(s) found
                </div>

                <ApplicationTable applications={applications?.data || []} showStage />
                <Pagination meta={applications?.meta} baseUrl="/applications" filters={{ search, type, stage_id: stageId }} />
            </div>

            <AddApplicationModal isOpen={showModal} onClose={() => setShowModal(false)} />
        </AppLayout>
    );
}
