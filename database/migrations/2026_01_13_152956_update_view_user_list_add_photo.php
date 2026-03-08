<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::statement("
            CREATE OR REPLACE VIEW view_user_list AS
            SELECT 
                u.user_id,
                u.name AS user_name,
                r.role_id, 
                r.role_name,
                u.email,
                u.phone_number,
                u.status,
                u.profile_photo,
                u.created_at
            FROM 
                USERS u
            JOIN 
                ROLES r ON u.role_id = r.role_id
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert to previous version (without profile_photo)
        DB::statement("
            CREATE OR REPLACE VIEW view_user_list AS
            SELECT 
                u.user_id,
                u.name AS user_name,
                r.role_id, 
                r.role_name,
                u.email,
                u.phone_number,
                u.status,
                u.created_at
            FROM 
                USERS u
            JOIN 
                ROLES r ON u.role_id = r.role_id
        ");
    }
};
