<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class User extends Model
{
    protected $table = 'user';

    protected $fillable = [
        'user_id',
        'user_type',
        'stage_access',
        'employee_name',
        'isActive',
    ];

    protected $casts = [
        'isActive' => 'boolean',
    ];

    // User type hierarchy constants
    const TYPE_ADMIN         = 'admin';
    const TYPE_RED           = 'red';
    const TYPE_ARD_TS        = 'ard-ts';
    const TYPE_DIVISION_CHIEF = 'division_chief';
    const TYPE_SECTION_CHIEF = 'section_chief';
    const TYPE_UNIT_HEAD     = 'unit_head';
    const TYPE_EXAMINER      = 'examiner';
    const TYPE_INVESTIGATOR  = 'investigator';
    const TYPE_GEODETIC      = 'geodetic_engineer';
    const TYPE_EMPLOYEE      = 'employee';

    const HIERARCHY = [
        self::TYPE_ADMIN          => 10,
        self::TYPE_RED            => 9,
        self::TYPE_ARD_TS         => 8,
        self::TYPE_DIVISION_CHIEF => 7,
        self::TYPE_SECTION_CHIEF  => 6,
        self::TYPE_UNIT_HEAD      => 5,
        self::TYPE_EXAMINER       => 4,
        self::TYPE_INVESTIGATOR   => 4,
        self::TYPE_GEODETIC       => 4,
        self::TYPE_EMPLOYEE       => 1,
    ];

    public function assignedStages(): HasMany
    {
        return $this->hasMany(UserAssignmentStage::class, 'user_id');
    }

    public function assignedApplications(): HasMany
    {
        return $this->hasMany(Application::class, 'assigned_to');
    }

    public function examinedApplications(): HasMany
    {
        return $this->hasMany(Application::class, 'examiner_id');
    }

    public function getHierarchyLevel(): int
    {
        return self::HIERARCHY[$this->user_type] ?? 0;
    }

    public function canManageUsers(): bool
    {
        return in_array($this->user_type, [
            self::TYPE_ADMIN,
            self::TYPE_RED,
            self::TYPE_ARD_TS,
            self::TYPE_DIVISION_CHIEF,
            self::TYPE_SECTION_CHIEF,
        ]);
    }

    public function canRejectApplications(): bool
    {
        return in_array($this->user_type, [
            self::TYPE_ADMIN,
            self::TYPE_RED,
            self::TYPE_ARD_TS,
            self::TYPE_DIVISION_CHIEF,
            self::TYPE_SECTION_CHIEF,
            self::TYPE_UNIT_HEAD,
            self::TYPE_EXAMINER,
            self::TYPE_INVESTIGATOR,
            self::TYPE_GEODETIC,
        ]);
    }

    public function canAssignExaminer(): bool
    {
        return in_array($this->user_type, [
            self::TYPE_ADMIN,
            self::TYPE_RED,
            self::TYPE_ARD_TS,
            self::TYPE_DIVISION_CHIEF,
            self::TYPE_SECTION_CHIEF,
            self::TYPE_UNIT_HEAD,
        ]);
    }

    public function canActivateUsers(): bool
    {
        return in_array($this->user_type, [
            self::TYPE_ADMIN,
            self::TYPE_RED,
            self::TYPE_ARD_TS,
            self::TYPE_DIVISION_CHIEF,
        ]);
    }

    public function canEndorseSMD(): bool
    {
        return $this->user_type === self::TYPE_GEODETIC || $this->user_type === self::TYPE_ADMIN;
    }

    public function getStageAccessArray(): array
    {
        if (empty($this->stage_access)) return [];
        return array_map('trim', explode(',', $this->stage_access));
    }

    public function hasAccessToStage(int $stageId): bool
    {
        if (in_array($this->user_type, [self::TYPE_ADMIN, self::TYPE_RED, self::TYPE_ARD_TS])) {
            return true;
        }
        return in_array($stageId, $this->getStageAccessArray());
    }
}
