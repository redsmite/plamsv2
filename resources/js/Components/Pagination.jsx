import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ meta, baseUrl, filters = {} }) {
    if (!meta || meta.last_page <= 1) return null;

    const params = new URLSearchParams({ ...filters });

    const makeUrl = (page) => {
        params.set('page', page);
        return `${baseUrl}?${params.toString()}`;
    };

    return (
        <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200 rounded-b-xl">
            <div className="text-sm text-gray-500">
                Page {meta.current_page} of {meta.last_page} ({meta.total} total)
            </div>
            <div className="flex items-center gap-2">
                {meta.current_page > 1 && (
                    <Link href={makeUrl(meta.current_page - 1)}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                        <ChevronLeft className="w-4 h-4" /> Prev
                    </Link>
                )}
                {meta.current_page < meta.last_page && (
                    <Link href={makeUrl(meta.current_page + 1)}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                        Next <ChevronRight className="w-4 h-4" />
                    </Link>
                )}
            </div>
        </div>
    );
}
