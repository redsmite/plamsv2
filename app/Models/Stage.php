<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Stage extends Model
{
    protected $table = 'stages';

    protected $fillable = [
        'stage_name',
        'application_type',
        'working_days',
        'isTimeStop',
        'stage_number',
    ];

    public function assignedUsers(): HasMany
    {
        return $this->hasMany(UserAssignmentStage::class, 'stage_id');
    }

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class, 'stage_id');
    }

    /**
     * Get deadline color class based on elapsed_days vs working_days
     */
    public static function getDeadlineStatus(float $elapsedDays, ?int $workingDays): string
    {
        if (!$workingDays) return 'none';

        $pct = ($elapsedDays / $workingDays) * 100;

        if ($pct < 20)       return 'green';
        if ($pct < 60)       return 'blue';
        if ($pct < 80)       return 'yellow';
        if ($pct <= 100)     return 'red';
        return 'overdue';
    }
}
