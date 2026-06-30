<?php

namespace App\Services;

use App\Models\Appointment;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AppointmentService
{
    public function __construct(private readonly AvailabilityService $availabilityService)
    {
    }

    public function create(array $data): Appointment
    {
        $date = Carbon::createFromFormat('Y-m-d', $data['date']);
        $time = $data['time'];

        if (!$this->availabilityService->isSlotAvailable((int) $data['attendant_id'], $date, $time)) {
            throw ValidationException::withMessages([
                'time' => ['Horário indisponível para o atendente selecionado.'],
            ]);
        }

        return DB::transaction(function () use ($data, $date, $time) {
            $scheduledAt = Carbon::parse($date->toDateString().' '.$time);

            $alreadyBooked = Appointment::query()
                ->scheduled()
                ->where('attendant_id', $data['attendant_id'])
                ->where('scheduled_at', $scheduledAt)
                ->lockForUpdate()
                ->exists();

            if ($alreadyBooked) {
                throw ValidationException::withMessages([
                    'time' => ['Horário indisponível para o atendente selecionado.'],
                ]);
            }

            return Appointment::create([
                'attendant_id' => $data['attendant_id'],
                'client_name' => $data['client_name'],
                'client_email' => $data['client_email'] ?? null,
                'scheduled_at' => $scheduledAt,
                'status' => Appointment::STATUS_SCHEDULED,
                'notes' => $data['notes'] ?? null,
            ]);
        });
    }

    public function cancel(Appointment $appointment): Appointment
    {
        if ($appointment->status === Appointment::STATUS_CANCELLED) {
            return $appointment;
        }

        $appointment->update(['status' => Appointment::STATUS_CANCELLED]);

        return $appointment->refresh();
    }
}
