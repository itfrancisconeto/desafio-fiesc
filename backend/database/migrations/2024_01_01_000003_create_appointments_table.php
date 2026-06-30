<?php

use App\Models\Appointment;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('attendant_id')->constrained('users')->cascadeOnDelete();
            $table->string('client_name', 120);
            $table->string('client_email', 160)->nullable();
            $table->dateTime('scheduled_at');
            $table->enum('status', [Appointment::STATUS_SCHEDULED, Appointment::STATUS_CANCELLED])->default(Appointment::STATUS_SCHEDULED);
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->index(['attendant_id', 'scheduled_at', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};
