<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('application_history', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('application_id');
            $table->unsignedBigInteger('from_stage_id')->nullable();
            $table->unsignedBigInteger('to_stage_id')->nullable();
            $table->string('action', 50)->default('advance'); // advance, return, reject, protest, endorse_smd
            $table->unsignedBigInteger('acted_by')->nullable();
            $table->text('remarks')->nullable();
            $table->decimal('days_elapsed', 10, 2)->nullable();
            $table->timestamps();

            $table->foreign('application_id')->references('id')->on('application');
            $table->foreign('from_stage_id')->references('id')->on('stages');
            $table->foreign('to_stage_id')->references('id')->on('stages');
            $table->foreign('acted_by')->references('id')->on('user');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('application_history');
    }
};
