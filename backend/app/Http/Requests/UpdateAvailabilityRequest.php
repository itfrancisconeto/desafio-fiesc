<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateAvailabilityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    public function rules(): array
    {
        return [
            'attendant_id' => ['required', 'exists:users,id'],
            'day_of_week' => ['required', 'integer', 'between:0,6'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i'],
            'active' => ['required', 'boolean'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            $attendant = User::find($this->input('attendant_id'));
            if ($attendant && !$attendant->isAttendant()) {
                $validator->errors()->add('attendant_id', 'O usuário selecionado precisa ser atendente.');
            }

            if ($this->input('start_time') && $this->input('end_time')) {
                if (strtotime($this->input('end_time')) <= strtotime($this->input('start_time'))) {
                    $validator->errors()->add('end_time', 'A hora final deve ser maior que a hora inicial.');
                }
            }
        });
    }
}
