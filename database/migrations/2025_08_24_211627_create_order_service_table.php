<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('order_service', function (Blueprint $table) {
            $table->string('order_id', 55);
            $table->foreign('order_id')->references('id')->on('orders')->onDelete('cascade');
            $table->string('service_id', 55);
            $table->foreign('service_id')->references('id')->on('services')->onDelete('cascade');
            $table->decimal('price', 10, 2);
            $table->timestamps();
        });
    }

    public function down(): void {
        Schema::dropIfExists('order_service');
    }
};
