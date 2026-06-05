<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Application extends Model
{
    protected $table = 'application';

    protected $fillable = [
        'application_type', 'rfpa_application_type', 'application_number',
        'date_filed', 'lot_no', 'block_no', 'survey_no', 'area_sqm',
        'serial_no', 'patent_no',
        'applicant_name', 'applicant_sex', 'spouse_name', 'spouse_sex',
        'isActive', 'time_elapsed', 'stage_id',
        'examiner_id', 'investigator_id', 'assigned_by', 'assigned_to',
        'isAssignedMailing', 'AssignedInvestigation',
        'isRejected',       'dateRejected',     'reasonRejected',
        'isEndorsedSMD',    'dateEndorsedSMD',  'reasonEndorsedSMD',
        'isProtested',      'dateProtested',    'reasonProtested',
        'isCENROCompleted', 'dateCENROCompleted',
        'isApproved',       'dateApproved',
        'isCompleted',      'dateCompleted',
        'returnCounter',
    ];

    protected $casts = [
        'date_filed'         => 'datetime',
        'dateRejected'       => 'datetime',
        'dateEndorsedSMD'    => 'datetime',
        'dateProtested'      => 'datetime',
        'dateCENROCompleted' => 'date',
        'dateApproved'       => 'datetime',
        'dateCompleted'      => 'datetime',
        'area_sqm'           => 'decimal:4',
        'time_elapsed'       => 'decimal:2',
    ];

    // ── Application type constants ──────────────────────────────
    const TYPE_RFPA  = 'RFPA';
    const TYPE_MSA   = 'MSA';
    const TYPE_IGPSA = 'IGPSA';

    // ── RFPA sub-type constants ─────────────────────────────────
    const RFPA_SINGLE   = 'single';
    const RFPA_JOINT    = 'joint';
    const RFPA_MULTIPLE = 'multiple';

    // ── RFPA TAT limit ──────────────────────────────────────────
    const RFPA_MAX_DAYS = 120;

    // ── Special stage numbers ───────────────────────────────────
    const STAGE_TIME_START   = 6;   // TAT counting begins
    const STAGE_SMD_ENDORSE  = 9;   // Geodetic endorses to SMD
    const STAGE_SERIAL_INPUT = 15;  // serial_no input
    const STAGE_CENRO_DONE   = 26;  // isCENROCompleted + 120-day TAT end
    const STAGE_APPROVED     = 27;  // isApproved (RED only)
    const STAGE_COMPLETED    = 30;  // isCompleted

    // ── Relationships ───────────────────────────────────────────
    public function stage(): BelongsTo
    {
        return $this->belongsTo(Stage::class, 'stage_id');
    }

    public function examiner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'examiner_id');
    }

    public function investigator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'investigator_id');
    }

    public function assignedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_by');
    }

    public function assignedTo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function jointApplicants(): HasMany
    {
        return $this->hasMany(ApplicantJoint::class, 'application_id');
    }

    public function history(): HasMany
    {
        return $this->hasMany(ApplicationHistory::class, 'application_id')
                    ->orderBy('created_at', 'desc');
    }

    // ── Helpers ─────────────────────────────────────────────────

    /**
     * Generate a sequential application number: RFPA-2025-06-00042
     */
    public static function generateApplicationNumber(string $type): string
    {
        $year  = now()->format('Y');
        $month = now()->format('m');
        $count = self::where('application_type', $type)
                     ->whereYear('created_at', $year)
                     ->count() + 1;

        return sprintf('%s-%s-%s-%05d', $type, $year, $month, $count);
    }

    /**
     * RFPA elapsed percentage (0–100+).
     */
    public function getRfpaElapsedPercentageAttribute(): float
    {
        if ($this->application_type !== self::TYPE_RFPA || !$this->time_elapsed) {
            return 0;
        }
        return round(((float)$this->time_elapsed / self::RFPA_MAX_DAYS) * 100, 1);
    }
}
