<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AppointmentResource extends JsonResource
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
            'client_name' => $this->client_name,
            'client_email' => $this->client_email,
            'scheduled_at' => $this->scheduled_at?->format('Y-m-d H:i'),
            'date' => $this->scheduled_at?->format('Y-m-d'),
            'time' => $this->scheduled_at?->format('H:i'),
            'status' => $this->status,
            'notes' => $this->notes,
        ];
    }
}
