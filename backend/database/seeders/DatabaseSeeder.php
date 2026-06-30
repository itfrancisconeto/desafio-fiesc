<?php

namespace Database\Seeders;

use App\Models\Appointment;
use App\Models\Availability;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::updateOrCreate(
            ['email' => 'admin@fiesc.local'],
            ['name' => 'Administrador FIESC', 'password' => Hash::make('password123'), 'role' => User::ROLE_ADMIN]
        );

        $ana = User::updateOrCreate(
            ['email' => 'ana.atendente@fiesc.local'],
            ['name' => 'Ana Atendente', 'password' => Hash::make('password123'), 'role' => User::ROLE_ATTENDANT]
        );

        $bruno = User::updateOrCreate(
            ['email' => 'bruno.atendente@fiesc.local'],
            ['name' => 'Bruno Atendente', 'password' => Hash::make('password123'), 'role' => User::ROLE_ATTENDANT]
        );

        foreach ([$ana, $bruno] as $attendant) {
            foreach ([1, 2, 3, 4, 5] as $day) {
                Availability::updateOrCreate(
                    ['attendant_id' => $attendant->id, 'day_of_week' => $day, 'start_time' => '08:00:00'],
                    ['end_time' => '12:00:00', 'active' => true]
                );

                Availability::updateOrCreate(
                    ['attendant_id' => $attendant->id, 'day_of_week' => $day, 'start_time' => '13:00:00'],
                    ['end_time' => '17:00:00', 'active' => true]
                );
            }
        }

        $nextBusinessDay = Carbon::now()->next(Carbon::MONDAY);

        Appointment::updateOrCreate(
            ['attendant_id' => $ana->id, 'scheduled_at' => $nextBusinessDay->copy()->setTime(9, 0)],
            ['client_name' => 'Cliente Exemplo 1', 'client_email' => 'cliente1@example.com', 'status' => Appointment::STATUS_SCHEDULED, 'notes' => 'Seed de demonstração']
        );

        Appointment::updateOrCreate(
            ['attendant_id' => $bruno->id, 'scheduled_at' => $nextBusinessDay->copy()->setTime(14, 0)],
            ['client_name' => 'Cliente Exemplo 2', 'client_email' => 'cliente2@example.com', 'status' => Appointment::STATUS_SCHEDULED, 'notes' => 'Seed de demonstração']
        );

        unset($admin);
    }
}
