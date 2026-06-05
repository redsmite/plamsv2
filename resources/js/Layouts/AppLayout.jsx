import { Link, usePage } from '@inertiajs/react';
import {
    LayoutDashboard, Layers, FolderOpen, Inbox,
    CheckCircle, XCircle, ExternalLink, AlertTriangle,
    Users, ChevronRight, FileText, Menu, X
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
    { href: '/',                          label: 'Dashboard',         icon: LayoutDashboard },
    { href: '/stages',                    label: 'Stages',            icon: Layers },
    { href: '/applications',              label: 'All Applications',  icon: FolderOpen },
    { href: '/applications/inbox',        label: 'Inbox',             icon: Inbox },
    { href: '/applications/completed',    label: 'Completed',         icon: CheckCircle },
    { href: '/applications/rejected',     label: 'Rejected',          icon: XCircle },
    { href: '/applications/endorsed-smd', label: 'Endorsed to SMD',   icon: ExternalLink },
    { href: '/applications/adr',          label: 'ADR',               icon: AlertTriangle },
    { href: '/users',                     label: 'User Management',   icon: Users, requiresManager: true },
];

function cn(...classes) { return classes.filter(Boolean).join(' '); }

export default function AppLayout({ children, title }) {
    const { auth, flash, url } = usePage().props;
    const currentUrl = usePage().url;          // e.g. "/applications/inbox"
    const user = auth?.user;
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const canManageUsers = user && [
        'admin', 'red', 'ard-ts', 'division_chief', 'section_chief'
    ].includes(user.user_type);

    const visibleNav = navItems.filter(item => !item.requiresManager || canManageUsers);

    const isActive = (href) => {
        if (href === '/') return currentUrl === '/';
        return currentUrl.startsWith(href);
    };

    return (
        <div className="flex h-screen overflow-hidden bg-gray-50">
            {/* ── Sidebar ────────────────────────────────────── */}
            <aside className={cn(
                'sidebar fixed inset-y-0 left-0 z-50 w-64 flex flex-col transition-transform duration-300 lg:static lg:translate-x-0',
                sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            )}>
                {/* Logo */}
                <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10 flex-shrink-0">
                    <div className="w-9 h-9 rounded-lg bg-blue-500 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-white leading-tight">PLAMS</div>
                        <div className="text-xs text-blue-300/70 leading-tight">Public Land Mgmt</div>
                    </div>
                    <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-blue-300 hover:text-white">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* User info */}
                <div className="px-4 py-3 border-b border-white/10 flex-shrink-0">
                    <div className="text-xs text-blue-300/60 uppercase tracking-wide mb-1">Logged in as</div>
                    <div className="text-sm text-white font-medium truncate">{user?.employee_name ?? '—'}</div>
                    <div className="text-xs text-blue-400 mt-0.5 capitalize">
                        {user?.user_type?.replace(/_/g, ' ') ?? ''}
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
                    {visibleNav.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn('sidebar-link', active && 'active')}
                                onClick={() => setSidebarOpen(false)}
                            >
                                <Icon className="w-4 h-4 flex-shrink-0" />
                                <span className="flex-1 truncate">{item.label}</span>
                                {active && <ChevronRight className="w-3 h-3 opacity-50 flex-shrink-0" />}
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer */}
                <div className="px-4 py-3 border-t border-white/10 flex-shrink-0">
                    <div className="text-xs text-blue-300/40 text-center">DENR NCR • PLAMS v2</div>
                </div>
            </aside>

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
            )}

            {/* ── Main content ────────────────────────────────── */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Top bar */}
                <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 flex-shrink-0">
                    <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-500 hover:text-gray-700 p-1">
                        <Menu className="w-5 h-5" />
                    </button>
                    <h1 className="text-sm font-semibold text-gray-800 flex-1 truncate">{title}</h1>
                    <span className="hidden sm:inline text-xs text-gray-400 truncate max-w-[200px]">
                        {user?.employee_name}
                    </span>
                </header>

                {/* Flash messages */}
                {flash?.success && (
                    <div className="mx-4 mt-3 px-4 py-2.5 rounded-lg text-sm font-medium bg-green-50 text-green-800 border border-green-200 flex-shrink-0">
                        ✓ {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="mx-4 mt-3 px-4 py-2.5 rounded-lg text-sm font-medium bg-red-50 text-red-800 border border-red-200 flex-shrink-0">
                        ✕ {flash.error}
                    </div>
                )}

                {/* Page content */}
                <main className="flex-1 overflow-y-auto p-4 lg:p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
