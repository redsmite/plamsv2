import AppLayout from '@/Layouts/AppLayout';
import { useForm, usePage, router } from '@inertiajs/react';
import { useState } from 'react';
import { Search, UserCheck, UserX, Shield, ChevronDown } from 'lucide-react';
import { USER_TYPE_LABELS } from '@/lib/utils';

const TYPE_COLORS = {
    admin:            'bg-red-100 text-red-800',
    red:              'bg-orange-100 text-orange-800',
    'ard-ts':         'bg-amber-100 text-amber-800',
    division_chief:   'bg-yellow-100 text-yellow-800',
    section_chief:    'bg-lime-100 text-lime-800',
    unit_head:        'bg-green-100 text-green-800',
    examiner:         'bg-teal-100 text-teal-800',
    investigator:     'bg-cyan-100 text-cyan-800',
    geodetic_engineer:'bg-sky-100 text-sky-800',
    employee:         'bg-gray-100 text-gray-600',
};

function UserRow({ user, canManage, canActivate, authUserType, userTypes }) {
    const [editType, setEditType] = useState(false);
    const { data, setData, patch, processing } = useForm({ user_type: user.user_type });

    const handleTypeChange = () => {
        patch(`/users/${user.id}/type`, {
            onSuccess: () => setEditType(false),
        });
    };

    const handleToggleActive = () => {
        if (!confirm(`${user.isActive ? 'Deactivate' : 'Activate'} ${user.employee_name}?`)) return;
        router.patch(`/users/${user.id}/toggle-active`);
    };

    const typeColor = TYPE_COLORS[user.user_type] || 'bg-gray-100 text-gray-600';

    return (
        <tr className={`transition-colors ${user.isActive ? 'hover:bg-gray-50' : 'bg-gray-50/50 opacity-60'}`}>
            <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${typeColor}`}>
                        {user.employee_name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                        <div className="text-sm font-medium text-gray-900">{user.employee_name}</div>
                        <div className="text-xs text-gray-400">ID: {user.user_id}</div>
                    </div>
                </div>
            </td>
            <td className="px-4 py-3">
                {editType && canManage ? (
                    <div className="flex items-center gap-2">
                        <select
                            value={data.user_type}
                            onChange={e => setData('user_type', e.target.value)}
                            className="text-xs border border-gray-300 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            {userTypes.map(t => (
                                <option key={t} value={t}>{USER_TYPE_LABELS[t] || t}</option>
                            ))}
                        </select>
                        <button onClick={handleTypeChange} disabled={processing}
                            className="text-xs text-white bg-blue-600 px-2 py-1 rounded hover:bg-blue-700 disabled:opacity-50">
                            Save
                        </button>
                        <button onClick={() => setEditType(false)}
                            className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded hover:bg-gray-200">
                            Cancel
                        </button>
                    </div>
                ) : (
                    <div className="flex items-center gap-2">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${typeColor}`}>
                            {USER_TYPE_LABELS[user.user_type] || user.user_type}
                        </span>
                        {canManage && (
                            <button onClick={() => setEditType(true)}
                                className="text-gray-400 hover:text-gray-600">
                                <ChevronDown className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>
                )}
            </td>
            <td className="px-4 py-3">
                <div className="flex flex-wrap gap-1 max-w-xs">
                    {user.assigned_stages?.length > 0 ? (
                        user.assigned_stages.slice(0, 5).map(s => (
                            <span key={s.stage_id}
                                className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-1.5 py-0.5 rounded">
                                S{s.stage_number}
                            </span>
                        ))
                    ) : (
                        <span className="text-xs text-gray-400">No stages</span>
                    )}
                    {user.assigned_stages?.length > 5 && (
                        <span className="text-xs text-gray-400">+{user.assigned_stages.length - 5} more</span>
                    )}
                </div>
            </td>
            <td className="px-4 py-3">
                <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${
                    user.isActive
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                }`}>
                    {user.isActive ? (
                        <><UserCheck className="w-3 h-3" /> Active</>
                    ) : (
                        <><UserX className="w-3 h-3" /> Inactive</>
                    )}
                </span>
            </td>
            <td className="px-4 py-3">
                {canActivate && (
                    <button onClick={handleToggleActive}
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                            user.isActive
                                ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                                : 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'
                        }`}>
                        {user.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                )}
            </td>
        </tr>
    );
}

export default function UsersIndex({ users, pagination, stages, userTypes }) {
    const { auth } = usePage().props;
    const authUser = auth?.user;
    const [search, setSearch] = useState('');

    const canManage   = authUser && ['admin','red','ard-ts','division_chief','section_chief'].includes(authUser.user_type);
    const canActivate = authUser && ['admin','red','ard-ts','division_chief'].includes(authUser.user_type);

    const filtered = search
        ? users.filter(u =>
            u.employee_name?.toLowerCase().includes(search.toLowerCase()) ||
            u.user_type?.toLowerCase().includes(search.toLowerCase())
          )
        : users;

    return (
        <AppLayout title="User Management">
            <div className="space-y-4">
                {/* Info banner */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 flex items-start gap-3">
                    <Shield className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-blue-800">
                        User accounts are created via the DENR NCR SSO system. Here you can manage roles, stage access, and active status.
                    </p>
                </div>

                {/* Search */}
                <div className="flex items-center gap-3">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search by name or role…"
                            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div className="text-sm text-gray-500 ml-auto">{filtered.length} users</div>
                </div>

                {/* Table */}
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200">
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Employee</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Role</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Assigned Stages</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                                    <th className="px-4 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-400">
                                            No users found
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map(user => (
                                        <UserRow
                                            key={user.id}
                                            user={user}
                                            canManage={canManage}
                                            canActivate={canActivate}
                                            authUserType={authUser?.user_type}
                                            userTypes={userTypes}
                                        />
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination info */}
                {pagination && pagination.last_page > 1 && (
                    <div className="text-sm text-gray-500 text-center">
                        Showing page {pagination.current_page} of {pagination.last_page} ({pagination.total} total users)
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
