<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\Availability;
use Carbon\Carbon;

class AvailabilityService
{
    public const SLOT_MINUTES = 30;

    /**
     * Retorna horários disponíveis no formato HH:mm.
     */
    public function availableSlots(int $attendantId, Carbon $date): array
    {
        $windows = Availability::query()
            ->where('attendant_id', $attendantId)
            ->where('day_of_week', $date->dayOfWeek)
            ->where('active', true)
            ->orderBy('start_time')
            ->get();

        $occupied = Appointment::query()
            ->scheduled()
            ->where('attendant_id', $attendantId)
            ->whereDate('scheduled_at', $date->toDateString())
            ->get()
            ->map(fn (Appointment $appointment) => $appointment->scheduled_at->format('H:i'))
            ->all();

        $slots = [];

        foreach ($windows as $window) {
            $start = Carbon::parse($date->toDateString().' '.$window->start_time);
            $end = Carbon::parse($date->toDateString().' '.$window->end_time);

            while ($start->copy()->addMinutes(self::SLOT_MINUTES)->lte($end)) {
                $slot = $start->format('H:i');

                if (!in_array($slot, $occupied, true)) {
                    $slots[] = $slot;
                }

                $start->addMinutes(self::SLOT_MINUTES);
            }
        }

        return array_values(array_unique($slots));
    }

    public function isSlotAvailable(int $attendantId, Carbon $date, string $time): bool
    {
        return in_array($time, $this->availableSlots($attendantId, $date), true);
    }
}
