import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';

function Field({ label, error, children, required }) {
    return (
        <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
                {label}{required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
            {children}
            {error && <p className="text-xs text-red-600 mt-0.5">{error}</p>}
        </div>
    );
}

function Input({ className = '', ...props }) {
    return (
        <input
            className={`w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${className}`}
            {...props}
        />
    );
}

function Select({ children, className = '', ...props }) {
    return (
        <select
            className={`w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white ${className}`}
            {...props}
        >
            {children}
        </select>
    );
}

export default function AddApplicationModal({ isOpen, onClose }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        application_type: 'RFPA',
        rfpa_application_type: 'single',
        date_filed: new Date().toISOString().slice(0, 10),
        lot_no: '',
        block_no: '',
        survey_no: '',
        area_sqm: '',
        applicant_name: '',
        applicant_sex: 'Male',
        spouse_name: '',
        spouse_sex: 'Male',
        joint_applicants: [],
    });

    const [jointApplicants, setJointApplicants] = useState([
        { applicant_name: '', applicant_sex: 'Male' }
    ]);

    if (!isOpen) return null;

    const isRFPA     = data.application_type === 'RFPA';
    const isJoint    = isRFPA && data.rfpa_application_type === 'joint';
    const isMultiple = isRFPA && data.rfpa_application_type === 'multiple';

    const addJointApplicant = () => {
        setJointApplicants([...jointApplicants, { applicant_name: '', applicant_sex: 'Male' }]);
    };

    const removeJointApplicant = (idx) => {
        setJointApplicants(jointApplicants.filter((_, i) => i !== idx));
    };

    const updateJointApplicant = (idx, field, value) => {
        const updated = [...jointApplicants];
        updated[idx][field] = value;
        setJointApplicants(updated);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const submitData = { ...data };
        if (isMultiple) {
            submitData.joint_applicants = jointApplicants;
        }
        post('/applications', {
            data: submitData,
            onSuccess: () => { reset(); onClose(); }
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50" onClick={onClose} />
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
                    <h2 className="text-base font-semibold text-gray-900">New Application</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-6 space-y-5">
                    {/* Application Type */}
                    <div className="grid grid-cols-2 gap-4">
                        <Field label="Application Type" required error={errors.application_type}>
                            <Select value={data.application_type} onChange={e => setData('application_type', e.target.value)}>
                                <option value="RFPA">RFPA</option>
                                <option value="MSA">MSA</option>
                                <option value="IGPSA">IGPSA</option>
                            </Select>
                        </Field>

                        {isRFPA && (
                            <Field label="RFPA Type" required error={errors.rfpa_application_type}>
                                <Select value={data.rfpa_application_type} onChange={e => setData('rfpa_application_type', e.target.value)}>
                                    <option value="single">Single</option>
                                    <option value="joint">Joint</option>
                                    <option value="multiple">Multiple</option>
                                </Select>
                            </Field>
                        )}
                    </div>

                    {/* Date Filed */}
                    <Field label="Date Filed" required error={errors.date_filed}>
                        <Input type="date" value={data.date_filed} onChange={e => setData('date_filed', e.target.value)} />
                    </Field>

                    {/* Property Info */}
                    <div className="border border-gray-200 rounded-xl p-4 space-y-3">
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Property Information</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Lot No." error={errors.lot_no}>
                                <Input type="number" value={data.lot_no} onChange={e => setData('lot_no', e.target.value)} placeholder="e.g. 12" />
                            </Field>
                            <Field label="Block No." error={errors.block_no}>
                                <Input type="number" value={data.block_no} onChange={e => setData('block_no', e.target.value)} placeholder="e.g. 3" />
                            </Field>
                            <Field label="Survey No." error={errors.survey_no}>
                                <Input value={data.survey_no} onChange={e => setData('survey_no', e.target.value)} placeholder="e.g. SWO-00-000012" />
                            </Field>
                            <Field label="Area (sqm)" error={errors.area_sqm}>
                                <Input type="number" step="0.0001" value={data.area_sqm} onChange={e => setData('area_sqm', e.target.value)} placeholder="e.g. 250.0000" />
                            </Field>
                        </div>
                    </div>

                    {/* Primary Applicant */}
                    <div className="border border-gray-200 rounded-xl p-4 space-y-3">
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                            {isMultiple ? 'Primary Applicant' : 'Applicant Information'}
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Applicant Name" required error={errors.applicant_name}>
                                <Input value={data.applicant_name} onChange={e => setData('applicant_name', e.target.value)} placeholder="Full name" />
                            </Field>
                            <Field label="Sex" required error={errors.applicant_sex}>
                                <Select value={data.applicant_sex} onChange={e => setData('applicant_sex', e.target.value)}>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                </Select>
                            </Field>
                        </div>

                        {/* Spouse info (joint only) */}
                        {isJoint && (
                            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100">
                                <Field label="Spouse Name" error={errors.spouse_name}>
                                    <Input value={data.spouse_name} onChange={e => setData('spouse_name', e.target.value)} placeholder="Spouse full name" />
                                </Field>
                                <Field label="Spouse Sex" error={errors.spouse_sex}>
                                    <Select value={data.spouse_sex} onChange={e => setData('spouse_sex', e.target.value)}>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </Select>
                                </Field>
                            </div>
                        )}
                    </div>

                    {/* Multiple applicants */}
                    {isMultiple && (
                        <div className="border border-gray-200 rounded-xl p-4 space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Co-Applicants</h3>
                                <button
                                    type="button"
                                    onClick={addJointApplicant}
                                    className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
                                >
                                    <Plus className="w-3 h-3" /> Add Applicant
                                </button>
                            </div>
                            {jointApplicants.map((ja, idx) => (
                                <div key={idx} className="flex items-end gap-2 bg-gray-50 rounded-lg p-3">
                                    <div className="flex-1">
                                        <Input
                                            value={ja.applicant_name}
                                            onChange={e => updateJointApplicant(idx, 'applicant_name', e.target.value)}
                                            placeholder="Full name"
                                        />
                                    </div>
                                    <div className="w-28">
                                        <Select value={ja.applicant_sex} onChange={e => updateJointApplicant(idx, 'applicant_sex', e.target.value)}>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                        </Select>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeJointApplicant(idx)}
                                        className="text-red-400 hover:text-red-600 p-2"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </form>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={processing}
                        className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                        {processing ? 'Submitting…' : 'Submit Application'}
                    </button>
                </div>
            </div>
        </div>
    );
}
