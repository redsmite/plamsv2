import AppLayout from '@/Layouts/AppLayout';
import ApplicationTable from '@/Components/ApplicationTable';
import Pagination from '@/Components/Pagination';
import { CheckCircle } from 'lucide-react';

export default function CompletedPage({ applications }) {
    return (
        <AppLayout title="Completed Applications">
            <div className="space-y-4">
                <div className="flex items-center gap-2 text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-1.5 text-sm font-medium w-fit">
                    <CheckCircle className="w-4 h-4" />
                    {applications?.meta?.total ?? 0} completed applications
                </div>
                <ApplicationTable applications={applications?.data || []} showStage={false} />
                <Pagination meta={applications?.meta} baseUrl="/applications/completed" />
            </div>
        </AppLayout>
    );
}
