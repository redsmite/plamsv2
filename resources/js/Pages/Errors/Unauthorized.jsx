import { ShieldAlert } from 'lucide-react';

export default function Unauthorized() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-10 max-w-md w-full text-center">
                <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-5">
                    <ShieldAlert className="w-8 h-8 text-red-600" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
                <p className="text-gray-500 text-sm leading-relaxed">
                    Your session is invalid or has expired. Please log in through the
                    <strong> DENR NCR portal</strong> and access PLAMS using a valid
                    <code className="bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded text-xs mx-1">?session_id</code>
                    query parameter.
                </p>
                <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-xs text-blue-700 text-left">
                    <strong>Example:</strong><br />
                    <code className="text-blue-600">https://plams.denr.gov.ph/?session_id=your_session_id</code>
                </div>
            </div>
        </div>
    );
}
