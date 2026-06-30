<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AvailabilityResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'attendant_id' => $this->attendant_id,
            'attendant' => $this->whenLoaded('attendant', fn () => [
                'id' => $this->attendant->id,
                'name' => $this->attendant->name,
                'email' => $this->attendant->email,
            ]),
            'day_of_week' => $this->day_of_week,
            'start_time' => substr((string) $this->start_time, 0, 5),
            'end_time' => substr((string) $this->end_time, 0, 5),
            'active' => (bool) $this->active,
        ];
    }
}
