<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tickets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->onDelete('cascade');
            $table->foreignId('passenger_id')->constrained()->onDelete('cascade');
            $table->string('ticket_number')->unique();
            $table->string('qr_code')->nullable();
            $table->string('qr_code_data');
            $table->string('pdf_path')->nullable();
            $table->enum('status', [
                'active',
                'used',
                'cancelled',
                'expired'
            ])->default('active');
            $table->boolean('is_validated')->default(false);
            $table->timestamp('validated_at')->nullable();
            $table->foreignId('validated_by')->nullable()->constrained('users')->onDelete('set null');
            $table->integer('download_count')->default(0);
            $table->timestamp('last_downloaded_at')->nullable();
            $table->timestamps();

            $table->index(['ticket_number']);
            $table->index(['qr_code_data']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tickets');
    }
};
