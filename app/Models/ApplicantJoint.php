<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ApplicantJoint extends Model
{
    protected $table = 'applicant_joint';
    public $timestamps = false;

    protected $fillable = [
        'application_id',
        'applicant_name',
        'applicant_sex',
        'date_filed',
    ];

    protected $casts = [
        'date_filed' => 'datetime',
    ];

    public function application(): BelongsTo
    {
        return $this->belongsTo(Application::class, 'application_id');
    }
}
