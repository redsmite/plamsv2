import AppLayout from '@/Layouts/AppLayout';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import {
    ChevronRight, Clock, User, MapPin, History, ArrowRight,
    RotateCcw, XCircle, AlertTriangle, ExternalLink, CheckCircle,
    UserCheck, ArrowLeft, Edit2, Save, X
} from 'lucide-react';
import { Link } from '@inertiajs/react';
import { formatDate, formatDateTime, APPLICATION_TYPE_COLORS, DEADLINE_CLASSES } from '@/lib/utils';
import { usePermissions } from '@/hooks/usePermissions';

// ── Small reusable pieces ────────────────────────────────────────────────────

function InfoRow({ label, value }) {
    return (
        <div className="flex justify-between items-start py-2 border-b border-gray-100 last:border-0 gap-4">
            <span className="text-xs text-gray-500 flex-shrink-0 w-32">{label}</span>
            <span className="text-sm text-gray-900 text-right break-words">{value || '—'}</span>
        </div>
    );
}

function ActionModal({ title, isOpen, onClose, children }) {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50" onClick={onClose} />
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col max-h-[90vh]">
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
                    <h3 className="text-base font-semibold text-gray-900">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <div className="p-6 overflow-y-auto">{children}</div>
            </div>
        </div>
    );
}

function FormField({ label, error, required, children }) {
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

function Input(props) {
    return (
        <input
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            {...props}
        />
    );
}

function Textarea(props) {
    return (
        <textarea
            rows={3}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            {...props}
        />
    );
}

function ModalFooter({ onCancel, onConfirm, confirmLabel, confirmClass = 'bg-blue-600 hover:bg-blue-700', disabled }) {
    return (
        <div className="flex gap-2 pt-4 border-t border-gray-100 mt-4">
            <button onClick={onCancel} className="flex-1 px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
                Cancel
            </button>
            <button onClick={onConfirm} disabled={disabled}
                className={`flex-1 px-4 py-2 text-sm text-white rounded-lg disabled:opacity-50 transition-colors ${confirmClass}`}>
                {confirmLabel}
            </button>
        </div>
    );
}

// ── History timeline ─────────────────────────────────────────────────────────

const ACTION_META = {
    created:          { color: 'bg-blue-500',   label: 'Application Created' },
    advance:          { color: 'bg-green-500',  label: 'Advanced to Next Stage' },
    return:           { color: 'bg-orange-500', label: 'Returned to Stage' },
    rejected:         { color: 'bg-red-500',    label: 'Application Rejected' },
    protested:        { color: 'bg-yellow-500', label: 'Filed for ADR' },
    endorsed_smd:     { color: 'bg-purple-500', label: 'Endorsed to SMD' },
    assigned_examiner:{ color: 'bg-indigo-500', label: 'Examiner Assigned' },
};

function HistoryTimeline({ history }) {
    return (
        <div className="space-y-0">
            {history.map((h, idx) => {
                const meta = ACTION_META[h.action] || { color: 'bg-gray-400', label: h.action };
                return (
                    <div key={h.id || idx} className="flex gap-3">
                        <div className="flex flex-col items-center">
                            <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1 ${meta.color}`} />
                            {idx < history.length - 1 && <div className="w-px flex-1 bg-gray-200 mt-1 mb-1" />}
                        </div>
                        <div className="pb-3 flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-800">{meta.label}</p>
                            {(h.from_stage || h.to_stage) && (
                                <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5 flex-wrap">
                                    {h.from_stage && <span className="truncate">{h.from_stage}</span>}
                                    {h.from_stage && h.to_stage && <ArrowRight className="w-3 h-3 flex-shrink-0" />}
                                    {h.to_stage && <span className="text-blue-600 truncate">{h.to_stage}</span>}
                                    {h.days_elapsed > 0 && (
                                        <span className="text-gray-400 ml-1">({h.days_elapsed}d)</span>
                                    )}
                                </div>
                            )}
                            {h.remarks && <p className="text-xs text-gray-400 mt-0.5 italic break-words">{h.remarks}</p>}
                            <div className="text-xs text-gray-400 mt-0.5">
                                {h.acted_by && <span className="font-medium">{h.acted_by}</span>}
                                {h.acted_by && h.created_at && <span> · </span>}
                                {h.created_at}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

// ── RFPA progress bar ────────────────────────────────────────────────────────

function RfpaProgress({ elapsed, pct, deadlineStatus }) {
    const barColor = pct > 100 ? 'bg-red-500' : pct > 80 ? 'bg-orange-500' : pct > 60 ? 'bg-yellow-500' : 'bg-green-500';
    const badgeClass = DEADLINE_CLASSES[deadlineStatus] || DEADLINE_CLASSES.none;
    return (
        <div>
            <div className="flex items-center gap-2 justify-end mb-1">
                <span className={`text-xs px-2 py-0.5 rounded border ${badgeClass}`}>
                    {elapsed || 0}d / 120d
                </span>
            </div>
            <div className="w-48 bg-gray-200 rounded-full h-1.5">
                <div
                    className={`h-1.5 rounded-full transition-all ${barColor}`}
                    style={{ width: `${Math.min(pct, 100)}%` }}
                />
            </div>
            <div className="text-xs text-gray-400 mt-0.5 text-right">{pct}% of 120-day TAT</div>
        </div>
    );
}

// ── Main page ────────────────────────────────────────────────────────────────

export default function ApplicationShow({ application: app, stages, examiners }) {
    const perms = usePermissions();
    const [modal, setModal] = useState(null); // 'advance'|'return'|'reject'|'protest'|'smd'|'examiner'|'edit'
    const close = () => setModal(null);

    // Action forms
    const advanceForm  = useForm({ remarks: '', patent_no: app.patent_no || '', serial_no: app.serial_no || '', examiner_id: '' });
    const returnForm   = useForm({ target_stage_id: '', remarks: '' });
    const rejectForm   = useForm({ reason: '' });
    const protestForm  = useForm({ reason: '' });
    const smdForm      = useForm({ reason: '' });
    const examinerForm = useForm({ examiner_id: app.examiner?.id || '' });
    const editForm     = useForm({
        date_filed:     app.date_filed || '',
        lot_no:         app.lot_no || '',
        block_no:       app.block_no || '',
        survey_no:      app.survey_no || '',
        area_sqm:       app.area_sqm || '',
        applicant_name: app.applicant_name || '',
        applicant_sex:  app.applicant_sex || 'Male',
        spouse_name:    app.spouse_name || '',
        spouse_sex:     app.spouse_sex || 'Male',
    });

    const currentStageNum = app.stage?.stage_number || 0;
    const prevStages      = stages.filter(s => s.stage_number < currentStageNum);
    const isStage1        = currentStageNum === 1;
    const isStage3or12    = currentStageNum === 3 || currentStageNum === 12;
    const isStage9        = currentStageNum === 9;
    const isStage15       = currentStageNum === 15;
    const isStage6        = currentStageNum === 6;

    // Stage 27 approval: next stage is 27 and user is RED/admin
    const nextStageNum    = currentStageNum + 1;
    const advancingTo27   = nextStageNum === 27;
    const canAdvanceHere  = !app.isCompleted && !app.isRejected &&
        (perms.atLeast?.('red') || perms.user?.assigned_stages?.some(s => s.stage_number === currentStageNum) || perms.isAdmin);

    const typeClass   = APPLICATION_TYPE_COLORS[app.application_type] || 'bg-gray-100 text-gray-700';
    const pct         = app.rfpa_elapsed_pct || 0;

    const submit = (form, url, opts = {}) => {
        form.post(url, { preserveScroll: true, onSuccess: close, ...opts });
    };

    return (
        <AppLayout title={app.application_number || `Application #${app.id}`}>
            <div className="max-w-5xl space-y-4">
                {/* ── Back ── */}
                <Link href="/applications" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700">
                    <ArrowLeft className="w-4 h-4" /> Back to Applications
                </Link>

                {/* ── Header card ── */}
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                                <span className={`text-xs px-2 py-0.5 rounded font-medium ${typeClass}`}>
                                    {app.application_type}
                                </span>
                                {app.rfpa_application_type && (
                                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded capitalize">
                                        {app.rfpa_application_type}
                                    </span>
                                )}
                                {app.isCompleted && (
                                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded flex items-center gap-1">
                                        <CheckCircle className="w-3 h-3" /> Completed
                                    </span>
                                )}
                                {app.isRejected && (
                                    <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded">Rejected</span>
                                )}
                                {app.isProtested && (
                                    <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded">ADR</span>
                                )}
                                {app.isEndorsedSMD && (
                                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">Endorsed SMD</span>
                                )}
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">{app.applicant_name}</h2>
                            <p className="text-sm text-gray-400 font-mono">{app.application_number}</p>
                        </div>
                        <div className="text-right">
                            {app.stage && (
                                <div className="flex items-center gap-2 justify-end mb-2">
                                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                                        {app.stage.stage_number}
                                    </div>
                                    <span className="text-sm font-medium text-gray-700">{app.stage.stage_name}</span>
                                </div>
                            )}
                            {app.application_type === 'RFPA' && (
                                <RfpaProgress elapsed={app.time_elapsed} pct={pct} deadlineStatus={app.deadline_status} />
                            )}
                            {app.returnCounter > 0 && (
                                <div className="text-xs text-orange-600 mt-1">↩ Returned {app.returnCounter}×</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ── Two-column layout ── */}
                <div className="grid lg:grid-cols-3 gap-4">
                    {/* Left: Details */}
                    <div className="lg:col-span-2 space-y-4">

                        {/* Property info */}
                        <div className="bg-white rounded-xl border border-gray-200 p-5">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                                    <MapPin className="w-4 h-4 text-gray-400" /> Property Information
                                </h3>
                                {isStage1 && !app.isRejected && !app.isCompleted && (
                                    <button onClick={() => setModal('edit')}
                                        className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700">
                                        <Edit2 className="w-3.5 h-3.5" /> Edit
                                    </button>
                                )}
                            </div>
                            <InfoRow label="Lot No."     value={app.lot_no} />
                            <InfoRow label="Block No."   value={app.block_no} />
                            <InfoRow label="Survey No."  value={app.survey_no} />
                            <InfoRow label="Area (sqm)"  value={app.area_sqm} />
                            <InfoRow label="Serial No."  value={app.serial_no} />
                            <InfoRow label="Patent No."  value={app.patent_no} />
                        </div>

                        {/* Applicant info */}
                        <div className="bg-white rounded-xl border border-gray-200 p-5">
                            <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                <User className="w-4 h-4 text-gray-400" /> Applicant Information
                            </h3>
                            <InfoRow label="Name"        value={app.applicant_name} />
                            <InfoRow label="Sex"         value={app.applicant_sex} />
                            <InfoRow label="Date Filed"  value={formatDate(app.date_filed)} />
                            {app.spouse_name && (
                                <>
                                    <InfoRow label="Spouse Name" value={app.spouse_name} />
                                    <InfoRow label="Spouse Sex"  value={app.spouse_sex} />
                                </>
                            )}
                            {app.joint_applicants?.length > 0 && (
                                <div className="mt-3 pt-3 border-t border-gray-100">
                                    <p className="text-xs font-medium text-gray-500 mb-2">Co-Applicants ({app.joint_applicants.length})</p>
                                    {app.joint_applicants.map((ja, i) => (
                                        <div key={ja.id || i} className="flex justify-between text-sm py-1 border-b border-gray-50 last:border-0">
                                            <span className="text-gray-800">{ja.applicant_name}</span>
                                            <span className="text-gray-400">{ja.applicant_sex}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Assignment info */}
                        <div className="bg-white rounded-xl border border-gray-200 p-5">
                            <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                <UserCheck className="w-4 h-4 text-gray-400" /> Assignment
                            </h3>
                            <InfoRow label="Examiner"    value={app.examiner?.employee_name} />
                            <InfoRow label="Investigator" value={app.investigator?.employee_name} />
                            <InfoRow label="Assigned To" value={app.assigned_to?.employee_name} />
                        </div>

                        {/* Status flags */}
                        {(app.isProtested || app.isRejected || app.isEndorsedSMD || app.isCENROCompleted || app.isApproved || app.isCompleted) && (
                            <div className="bg-white rounded-xl border border-gray-200 p-5">
                                <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-gray-400" /> Status Flags
                                </h3>
                                {app.isProtested     && <InfoRow label="ADR Filed"       value={`${formatDateTime(app.dateProtested)} — ${app.reasonProtested}`} />}
                                {app.isRejected      && <InfoRow label="Rejected"        value={`${formatDateTime(app.dateRejected)} — ${app.reasonRejected}`} />}
                                {app.isEndorsedSMD   && <InfoRow label="Endorsed to SMD" value={formatDateTime(app.dateEndorsedSMD)} />}
                                {app.isCENROCompleted && <InfoRow label="CENRO Done"     value={formatDate(app.dateCENROCompleted)} />}
                                {app.isApproved      && <InfoRow label="Approved (RED)"  value={formatDateTime(app.dateApproved)} />}
                                {app.isCompleted     && <InfoRow label="Completed"       value={formatDateTime(app.dateCompleted)} />}
                            </div>
                        )}

                        {/* History */}
                        {app.history?.length > 0 && (
                            <div className="bg-white rounded-xl border border-gray-200 p-5">
                                <h3 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                    <History className="w-4 h-4 text-gray-400" /> History ({app.history.length})
                                </h3>
                                <HistoryTimeline history={app.history} />
                            </div>
                        )}
                    </div>

                    {/* Right: Actions */}
                    {!app.isCompleted && (
                        <div className="space-y-3">
                            <div className="bg-white rounded-xl border border-gray-200 p-5">
                                <h3 className="text-sm font-semibold text-gray-800 mb-3">Workflow Actions</h3>
                                <div className="space-y-2">

                                    {/* Advance */}
                                    {!app.isRejected && (
                                        <button onClick={() => setModal('advance')}
                                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors">
                                            <ChevronRight className="w-4 h-4" />
                                            {advancingTo27 ? 'Approve (RED)' : 'Advance Stage'}
                                        </button>
                                    )}

                                    {/* Return to previous stage */}
                                    {prevStages.length > 0 && !app.isRejected && (
                                        <button onClick={() => setModal('return')}
                                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                                            <RotateCcw className="w-4 h-4" /> Return to Stage
                                        </button>
                                    )}

                                    {/* Assign Examiner */}
                                    {perms.canAssignExaminer && isStage3or12 && (
                                        <button onClick={() => setModal('examiner')}
                                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors">
                                            <UserCheck className="w-4 h-4" /> Assign Examiner
                                        </button>
                                    )}

                                    {/* Endorse to SMD */}
                                    {perms.canEndorseSMD && isStage9 && !app.isEndorsedSMD && (
                                        <button onClick={() => setModal('smd')}
                                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-purple-700 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors">
                                            <ExternalLink className="w-4 h-4" /> Endorse to SMD
                                        </button>
                                    )}

                                    <hr className="border-gray-100" />

                                    {/* ADR */}
                                    {!app.isProtested && (
                                        <button onClick={() => setModal('protest')}
                                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-orange-700 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100 transition-colors">
                                            <AlertTriangle className="w-4 h-4" /> File for ADR
                                        </button>
                                    )}

                                    {/* Reject */}
                                    {perms.canReject && !app.isRejected && (
                                        <button onClick={() => setModal('reject')}
                                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors">
                                            <XCircle className="w-4 h-4" /> Reject Application
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Stage info sidebar */}
                            {app.stage && (
                                <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 text-xs text-gray-500 space-y-1">
                                    <p><strong className="text-gray-700">Current Stage:</strong> {app.stage.stage_number} — {app.stage.stage_name}</p>
                                    {app.stage.working_days && (
                                        <p><strong className="text-gray-700">Working Days:</strong> {app.stage.working_days}</p>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* ══════════════════════════════════════════════════
                MODALS
            ══════════════════════════════════════════════════ */}

            {/* EDIT (Stage 1) */}
            <ActionModal title="Edit Application" isOpen={modal === 'edit'} onClose={close}>
                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <FormField label="Date Filed" required>
                            <Input type="date" value={editForm.data.date_filed}
                                onChange={e => editForm.setData('date_filed', e.target.value)} />
                        </FormField>
                        <FormField label="Area (sqm)">
                            <Input type="number" step="0.0001" value={editForm.data.area_sqm}
                                onChange={e => editForm.setData('area_sqm', e.target.value)} />
                        </FormField>
                        <FormField label="Lot No.">
                            <Input type="number" value={editForm.data.lot_no}
                                onChange={e => editForm.setData('lot_no', e.target.value)} />
                        </FormField>
                        <FormField label="Block No.">
                            <Input type="number" value={editForm.data.block_no}
                                onChange={e => editForm.setData('block_no', e.target.value)} />
                        </FormField>
                    </div>
                    <FormField label="Survey No.">
                        <Input value={editForm.data.survey_no}
                            onChange={e => editForm.setData('survey_no', e.target.value)} />
                    </FormField>
                    <FormField label="Applicant Name" required>
                        <Input value={editForm.data.applicant_name}
                            onChange={e => editForm.setData('applicant_name', e.target.value)} />
                    </FormField>
                </div>
                <ModalFooter
                    onCancel={close}
                    onConfirm={() => editForm.put(`/applications/${app.id}`, { preserveScroll: true, onSuccess: close })}
                    confirmLabel={editForm.processing ? 'Saving…' : 'Save Changes'}
                    disabled={editForm.processing}
                />
            </ActionModal>

            {/* ADVANCE */}
            <ActionModal title={advancingTo27 ? 'Approve Application (Stage 27)' : `Advance to Stage ${nextStageNum}`} isOpen={modal === 'advance'} onClose={close}>
                <div className="space-y-3">
                    <p className="text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                        Current: <strong>Stage {currentStageNum} — {app.stage?.stage_name}</strong>
                    </p>

                    {advancingTo27 && (
                        <div className="text-xs text-blue-700 bg-blue-50 rounded-lg px-3 py-2">
                            This will mark the application as <strong>Approved</strong> by RED.
                        </div>
                    )}

                    {isStage6 && (
                        <FormField label="Patent No.">
                            <Input placeholder="Enter patent number (if available)"
                                value={advanceForm.data.patent_no}
                                onChange={e => advanceForm.setData('patent_no', e.target.value)} />
                        </FormField>
                    )}

                    {isStage15 && (
                        <FormField label="Serial No." required error={advanceForm.errors.serial_no}>
                            <Input placeholder="Enter serial number"
                                value={advanceForm.data.serial_no}
                                onChange={e => advanceForm.setData('serial_no', e.target.value)} />
                        </FormField>
                    )}

                    {isStage3or12 && perms.canAssignExaminer && (
                        <FormField label="Assign Examiner" error={advanceForm.errors.examiner_id}>
                            <select value={advanceForm.data.examiner_id}
                                onChange={e => advanceForm.setData('examiner_id', e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="">— Select examiner —</option>
                                {examiners.map(e => (
                                    <option key={e.id} value={e.id}>{e.employee_name}</option>
                                ))}
                            </select>
                        </FormField>
                    )}

                    <FormField label="Remarks">
                        <Textarea placeholder="Optional remarks…"
                            value={advanceForm.data.remarks}
                            onChange={e => advanceForm.setData('remarks', e.target.value)} />
                    </FormField>
                </div>
                <ModalFooter
                    onCancel={close}
                    onConfirm={() => submit(advanceForm, `/applications/${app.id}/advance`)}
                    confirmLabel={advanceForm.processing ? 'Processing…' : advancingTo27 ? 'Approve' : 'Advance Stage'}
                    disabled={advanceForm.processing}
                />
            </ActionModal>

            {/* RETURN */}
            <ActionModal title="Return to Previous Stage" isOpen={modal === 'return'} onClose={close}>
                <div className="space-y-3">
                    <FormField label="Target Stage" required error={returnForm.errors.target_stage_id}>
                        <select value={returnForm.data.target_stage_id}
                            onChange={e => returnForm.setData('target_stage_id', e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="">Select stage to return to…</option>
                            {prevStages.map(s => (
                                <option key={s.id} value={s.id}>
                                    Stage {s.stage_number}: {s.stage_name}
                                </option>
                            ))}
                        </select>
                    </FormField>
                    <FormField label="Reason for Return" required error={returnForm.errors.remarks}>
                        <Textarea placeholder="Explain why this is being returned…"
                            value={returnForm.data.remarks}
                            onChange={e => returnForm.setData('remarks', e.target.value)} />
                    </FormField>
                </div>
                <ModalFooter
                    onCancel={close}
                    onConfirm={() => submit(returnForm, `/applications/${app.id}/return`)}
                    confirmLabel={returnForm.processing ? 'Processing…' : 'Return Stage'}
                    confirmClass="bg-orange-500 hover:bg-orange-600"
                    disabled={returnForm.processing || !returnForm.data.target_stage_id || !returnForm.data.remarks}
                />
            </ActionModal>

            {/* REJECT */}
            <ActionModal title="Reject Application" isOpen={modal === 'reject'} onClose={close}>
                <div className="space-y-3">
                    <div className="text-xs text-red-700 bg-red-50 rounded-lg px-3 py-2">
                        ⚠ This will permanently deactivate the application and mark it as rejected.
                    </div>
                    <FormField label="Reason for Rejection" required error={rejectForm.errors.reason}>
                        <Textarea rows={4} placeholder="State the reason clearly…"
                            value={rejectForm.data.reason}
                            onChange={e => rejectForm.setData('reason', e.target.value)} />
                    </FormField>
                </div>
                <ModalFooter
                    onCancel={close}
                    onConfirm={() => submit(rejectForm, `/applications/${app.id}/reject`)}
                    confirmLabel={rejectForm.processing ? 'Rejecting…' : 'Confirm Rejection'}
                    confirmClass="bg-red-600 hover:bg-red-700"
                    disabled={rejectForm.processing || !rejectForm.data.reason}
                />
            </ActionModal>

            {/* ADR / PROTEST */}
            <ActionModal title="File for ADR" isOpen={modal === 'protest'} onClose={close}>
                <div className="space-y-3">
                    <div className="text-xs text-orange-700 bg-orange-50 rounded-lg px-3 py-2">
                        Filing for ADR (Administrative Dispute Resolution) will <strong>pause the TAT counter</strong> for this application.
                    </div>
                    <FormField label="Reason" required error={protestForm.errors.reason}>
                        <Textarea rows={4} placeholder="State the grounds for ADR filing…"
                            value={protestForm.data.reason}
                            onChange={e => protestForm.setData('reason', e.target.value)} />
                    </FormField>
                </div>
                <ModalFooter
                    onCancel={close}
                    onConfirm={() => submit(protestForm, `/applications/${app.id}/protest`)}
                    confirmLabel={protestForm.processing ? 'Filing…' : 'File ADR'}
                    confirmClass="bg-orange-500 hover:bg-orange-600"
                    disabled={protestForm.processing || !protestForm.data.reason}
                />
            </ActionModal>

            {/* ENDORSE SMD */}
            <ActionModal title="Endorse to SMD" isOpen={modal === 'smd'} onClose={close}>
                <div className="space-y-3">
                    <p className="text-xs text-gray-500">
                        Endorsing the map to SMD will stop the TAT counter for the period the map is with SMD.
                    </p>
                    <FormField label="Notes (optional)">
                        <Textarea placeholder="Optional endorsement notes…"
                            value={smdForm.data.reason}
                            onChange={e => smdForm.setData('reason', e.target.value)} />
                    </FormField>
                </div>
                <ModalFooter
                    onCancel={close}
                    onConfirm={() => submit(smdForm, `/applications/${app.id}/endorse-smd`)}
                    confirmLabel={smdForm.processing ? 'Endorsing…' : 'Endorse to SMD'}
                    confirmClass="bg-purple-600 hover:bg-purple-700"
                    disabled={smdForm.processing}
                />
            </ActionModal>

            {/* ASSIGN EXAMINER */}
            <ActionModal title="Assign Examiner" isOpen={modal === 'examiner'} onClose={close}>
                <div className="space-y-3">
                    <FormField label="Examiner" required error={examinerForm.errors.examiner_id}>
                        <select value={examinerForm.data.examiner_id}
                            onChange={e => examinerForm.setData('examiner_id', e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="">Select examiner…</option>
                            {examiners.map(e => (
                                <option key={e.id} value={e.id}>{e.employee_name}</option>
                            ))}
                        </select>
                    </FormField>
                    {app.examiner && (
                        <p className="text-xs text-gray-400">
                            Current examiner: <strong>{app.examiner.employee_name}</strong>
                        </p>
                    )}
                </div>
                <ModalFooter
                    onCancel={close}
                    onConfirm={() => submit(examinerForm, `/applications/${app.id}/assign-examiner`)}
                    confirmLabel={examinerForm.processing ? 'Assigning…' : 'Assign Examiner'}
                    confirmClass="bg-indigo-600 hover:bg-indigo-700"
                    disabled={examinerForm.processing || !examinerForm.data.examiner_id}
                />
            </ActionModal>
        </AppLayout>
    );
}
