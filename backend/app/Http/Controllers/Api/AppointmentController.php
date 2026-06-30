<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AvailableSlotsRequest;
use App\Http\Requests\StoreAppointmentRequest;
use App\Http\Resources\AppointmentResource;
use App\Models\Appointment;
use App\Services\ActionLogService;
use App\Services\AppointmentService;
use App\Services\AvailabilityService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AppointmentController extends Controller
{
    public function __construct(
        private readonly AppointmentService $appointmentService,
        private readonly AvailabilityService $availabilityService,
        private readonly ActionLogService $actionLogService
    ) {
    }

    public function index(Request $request)
    {
        $request->validate([
            'date' => ['nullable', 'date'],
            'client_name' => ['nullable', 'string', 'max:255'],
            'attendant_id' => ['nullable', 'integer', 'exists:users,id'],
            'time' => ['nullable', 'date_format:H:i'],
            'status' => ['nullable', 'in:scheduled,cancelled'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $perPage = min((int) $request->input('per_page', 15), 100);

        $query = Appointment::query()
            ->with('attendant');

        if ($request->user()->isAttendant()) {
            $query->where('attendant_id', $request->user()->id);
        } elseif ($request->filled('attendant_id')) {
            $query->where('attendant_id', (int) $request->input('attendant_id'));
        }

        if ($request->filled('date')) {
            $query->whereDate('scheduled_at', $request->input('date'));
        }

        if ($request->filled('client_name')) {
            $query->where('client_name', 'like', '%' . $request->input('client_name') . '%');
        }

        if ($request->filled('time')) {
            $query->whereTime('scheduled_at', $this->normalizeTime($request->input('time')));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $appointments = $query
            ->orderByDesc('scheduled_at')
            ->paginate($perPage);

        return AppointmentResource::collection($appointments);
    }

    private function normalizeTime(string $time): string
    {
        return strlen($time) === 5 ? "{$time}:00" : $time;
    }

    public function availableSlots(AvailableSlotsRequest $request): JsonResponse
    {
        $data = $request->validated();

        if ($request->user()->isAttendant() && (int) $data['attendant_id'] !== $request->user()->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        $slots = $this->availabilityService->availableSlots(
            (int) $data['attendant_id'],
            Carbon::createFromFormat('Y-m-d', $data['date'])
        );

        return response()->json(['data' => $slots]);
    }

    public function store(StoreAppointmentRequest $request): JsonResponse
    {
        $data = $request->validated();

        if ($request->user()->isAttendant() && (int) $data['attendant_id'] !== $request->user()->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        $appointment = $this->appointmentService->create($data);
        $this->actionLogService->record($request, 'created', 'appointment', $appointment->id);

        return (new AppointmentResource($appointment->load('attendant')))->response()->setStatusCode(201);
    }

    public function cancel(Request $request, Appointment $appointment): AppointmentResource|JsonResponse
    {
        if ($request->user()->isAttendant() && $appointment->attendant_id !== $request->user()->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        $appointment = $this->appointmentService->cancel($appointment);
        $this->actionLogService->record($request, 'cancelled', 'appointment', $appointment->id);

        return new AppointmentResource($appointment->load('attendant'));
    }
}
