<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('buses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agency_id')->constrained()->onDelete('cascade');
            $table->string('bus_number')->unique();
            $table->string('plate_number')->unique();
            $table->string('brand')->nullable();
            $table->string('model')->nullable();
            $table->year('year')->nullable();
            $table->enum('bus_type', ['Classic', 'VIP'])->default('Classic');
            $table->integer('total_seats');
            $table->integer('seats_per_row')->default(4);
            $table->json('seat_layout')->nullable();
            $table->boolean('has_ac')->default(false);
            $table->boolean('has_wifi')->default(false);
            $table->boolean('has_tv')->default(false);
            $table->boolean('has_usb_charging')->default(false);
            $table->boolean('has_refreshments')->default(false);
            $table->boolean('has_toilet')->default(false);
            $table->boolean('has_legroom')->default(false);
            $table->json('images')->nullable();
            $table->enum('status', ['active', 'maintenance', 'inactive'])->default('active');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('buses');
    }
};
