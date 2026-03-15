<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agency_id')->constrained()->onDelete('cascade');
            $table->foreignId('bus_id')->constrained()->onDelete('cascade');
            $table->foreignId('route_id')->constrained()->onDelete('cascade');
            $table->date('departure_date');
            $table->time('departure_time');
            $table->time('arrival_time');
            $table->decimal('base_price', 10, 2);
            $table->decimal('vip_price', 10, 2)->nullable();
            $table->integer('total_seats');
            $table->integer('available_seats');
            $table->json('booked_seats')->nullable();
            $table->enum('status', [
                'scheduled',
                'boarding',
                'departed',
                'arrived',
                'cancelled',
                'delayed'
            ])->default('scheduled');
            $table->text('status_reason')->nullable();
            $table->time('delayed_departure_time')->nullable();
            $table->boolean('is_recurring')->default(false);
            $table->json('recurring_days')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['departure_date', 'status']);
            $table->index(['route_id', 'departure_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('schedules');
    }
};
