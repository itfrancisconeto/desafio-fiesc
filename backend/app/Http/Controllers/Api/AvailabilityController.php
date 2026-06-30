<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAvailabilityRequest;
use App\Http\Requests\UpdateAvailabilityRequest;
use App\Http\Resources\AvailabilityResource;
use App\Http\Resources\UserResource;
use App\Models\Availability;
use App\Models\User;
use App\Services\ActionLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AvailabilityController extends Controller
{
    public function __construct(private readonly ActionLogService $actionLogService)
    {
    }

    public function index(Request $request)
    {
        $request->validate([
            'attendant_id' => ['nullable', 'integer', 'exists:users,id'],
            'day_of_week' => ['nullable', 'integer', 'between:0,6'],
            'start_time' => ['nullable', 'date_format:H:i'],
            'end_time' => ['nullable', 'date_format:H:i'],
            'active' => ['nullable', 'boolean'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $perPage = min((int) $request->input('per_page', 15), 100);

        $query = Availability::query()
            ->with('attendant');

        if ($request->user()->isAttendant()) {
            $query->where('attendant_id', $request->user()->id);
        } elseif ($request->filled('attendant_id')) {
            $query->where('attendant_id', (int) $request->input('attendant_id'));
        }

        if ($request->filled('day_of_week')) {
            $query->where('day_of_week', (int) $request->input('day_of_week'));
        }

        if ($request->filled('start_time')) {
            $query->where('start_time', $this->normalizeTime($request->input('start_time')));
        }

        if ($request->filled('end_time')) {
            $query->where('end_time', $this->normalizeTime($request->input('end_time')));
        }

        if ($request->filled('active')) {
            $query->where(
                'active',
                filter_var($request->input('active'), FILTER_VALIDATE_BOOLEAN)
            );
        }

        $availabilities = $query
            ->orderBy('attendant_id')
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->paginate($perPage);

        return AvailabilityResource::collection($availabilities);
    }

    private function normalizeTime(string $time): string
    {
        return strlen($time) === 5 ? "{$time}:00" : $time;
    }

    public function store(StoreAvailabilityRequest $request): JsonResponse
    {
        $availability = Availability::create($request->validated());
        $this->actionLogService->record($request, 'created', 'availability', $availability->id);

        return (new AvailabilityResource($availability->load('attendant')))->response()->setStatusCode(201);
    }

    public function update(UpdateAvailabilityRequest $request, Availability $availability): AvailabilityResource
    {
        $availability->update($request->validated());
        $this->actionLogService->record($request, 'updated', 'availability', $availability->id);

        return new AvailabilityResource($availability->refresh()->load('attendant'));
    }

    public function destroy(Request $request, Availability $availability): JsonResponse
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        $id = $availability->id;
        $availability->delete();
        $this->actionLogService->record($request, 'deleted', 'availability', $id);

        return response()->json([], 204);
    }

    public function attendants()
    {
        return UserResource::collection(
            User::where('role', User::ROLE_ATTENDANT)->orderBy('name')->get()
        );
    }
}
