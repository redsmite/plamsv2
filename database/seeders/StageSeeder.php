<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema; // Added Schema facade import

class StageSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Disable foreign key constraints to allow truncating
        Schema::disableForeignKeyConstraints();

        // Clear existing
        DB::table('stages')->truncate();

        // 2. Re-enable foreign key constraints right after truncation
        Schema::enableForeignKeyConstraints();

        $stages = [
            ['stage_number' => 1,  'stage_name' => 'Application Entry / Intake',          'application_type' => 'RFPA', 'working_days' => 1,  'isTimeStop' => 0],
            ['stage_number' => 2,  'stage_name' => 'LRU Unit Head Approval',               'application_type' => 'RFPA', 'working_days' => 2,  'isTimeStop' => 0],
            ['stage_number' => 3,  'stage_name' => 'Examiner Assignment',                  'application_type' => 'RFPA', 'working_days' => 2,  'isTimeStop' => 0],
            ['stage_number' => 4,  'stage_name' => 'Initial Records Verification',         'application_type' => 'RFPA', 'working_days' => 3,  'isTimeStop' => 0],
            ['stage_number' => 5,  'stage_name' => 'Document Completeness Check',          'application_type' => 'RFPA', 'working_days' => 3,  'isTimeStop' => 0],
            ['stage_number' => 6,  'stage_name' => 'Patent Processing (TAT Start)',        'application_type' => 'RFPA', 'working_days' => 5,  'isTimeStop' => 0],
            ['stage_number' => 7,  'stage_name' => 'Technical Evaluation',                 'application_type' => 'RFPA', 'working_days' => 7,  'isTimeStop' => 0],
            ['stage_number' => 8,  'stage_name' => 'Survey Records Review',                'application_type' => 'RFPA', 'working_days' => 5,  'isTimeStop' => 0],
            ['stage_number' => 9,  'stage_name' => 'Geodetic Endorsement to SMD',          'application_type' => 'RFPA', 'working_days' => 5,  'isTimeStop' => 1],
            ['stage_number' => 10, 'stage_name' => 'Map Verification',                     'application_type' => 'RFPA', 'working_days' => 5,  'isTimeStop' => 0],
            ['stage_number' => 11, 'stage_name' => 'Area Computation Review',              'application_type' => 'RFPA', 'working_days' => 5,  'isTimeStop' => 0],
            ['stage_number' => 12, 'stage_name' => 'Secondary Examiner Assignment',        'application_type' => 'RFPA', 'working_days' => 2,  'isTimeStop' => 0],
            ['stage_number' => 13, 'stage_name' => 'Legal Clearance',                      'application_type' => 'RFPA', 'working_days' => 7,  'isTimeStop' => 0],
            ['stage_number' => 14, 'stage_name' => 'Conflict of Interest Check',           'application_type' => 'RFPA', 'working_days' => 5,  'isTimeStop' => 0],
            ['stage_number' => 15, 'stage_name' => 'Serial Number Assignment',             'application_type' => 'RFPA', 'working_days' => 3,  'isTimeStop' => 0],
            ['stage_number' => 16, 'stage_name' => 'Title Preparation',                   'application_type' => 'RFPA', 'working_days' => 5,  'isTimeStop' => 0],
            ['stage_number' => 17, 'stage_name' => 'Initial Title Review',                 'application_type' => 'RFPA', 'working_days' => 3,  'isTimeStop' => 0],
            ['stage_number' => 18, 'stage_name' => 'Section Chief Review',                 'application_type' => 'RFPA', 'working_days' => 3,  'isTimeStop' => 0],
            ['stage_number' => 19, 'stage_name' => 'Division Chief Review',                'application_type' => 'RFPA', 'working_days' => 3,  'isTimeStop' => 0],
            ['stage_number' => 20, 'stage_name' => 'ARD-TS Review',                        'application_type' => 'RFPA', 'working_days' => 5,  'isTimeStop' => 0],
            ['stage_number' => 21, 'stage_name' => 'RED Pre-Approval Review',              'application_type' => 'RFPA', 'working_days' => 5,  'isTimeStop' => 0],
            ['stage_number' => 22, 'stage_name' => 'Compliance Verification',              'application_type' => 'RFPA', 'working_days' => 3,  'isTimeStop' => 0],
            ['stage_number' => 23, 'stage_name' => 'Final Technical Review',               'application_type' => 'RFPA', 'working_days' => 5,  'isTimeStop' => 0],
            ['stage_number' => 24, 'stage_name' => 'Transmittal Preparation',              'application_type' => 'RFPA', 'working_days' => 3,  'isTimeStop' => 0],
            ['stage_number' => 25, 'stage_name' => 'Pre-CENRO Completion Check',           'application_type' => 'RFPA', 'working_days' => 3,  'isTimeStop' => 0],
            ['stage_number' => 26, 'stage_name' => 'CENRO Completion (120 Days End)',      'application_type' => 'RFPA', 'working_days' => null,'isTimeStop' => 1],
            ['stage_number' => 27, 'stage_name' => 'RED Approval',                        'application_type' => 'RFPA', 'working_days' => 5,  'isTimeStop' => 0],
            ['stage_number' => 28, 'stage_name' => 'Post-Approval Processing',             'application_type' => 'RFPA', 'working_days' => 3,  'isTimeStop' => 0],
            ['stage_number' => 29, 'stage_name' => 'Title Registration Preparation',       'application_type' => 'RFPA', 'working_days' => 3,  'isTimeStop' => 0],
            ['stage_number' => 30, 'stage_name' => 'Application Completed / Released',     'application_type' => 'RFPA', 'working_days' => 1,  'isTimeStop' => 0],
        ];

        // Mass-insert optimization (optional tip: insert all at once instead of loop)
        DB::table('stages')->insert($stages);

        $this->command->info('Seeded ' . count($stages) . ' RFPA stages.');
    }
}