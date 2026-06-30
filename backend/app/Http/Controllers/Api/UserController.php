<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\ActionLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function __construct(private readonly ActionLogService $actionLogService)
    {
    }

    public function index(Request $request)
    {
        $users = User::query()
            ->when($request->filled('name'), function ($query) use ($request) {
                $term = $request->query('name');

                $query->where(function ($subQuery) use ($term) {
                    $subQuery
                        ->where('name', 'like', "%{$term}%")
                        ->orWhere('email', 'like', "%{$term}%");
                });
            })
            ->when($request->filled('role'), fn ($query) => $query->where('role', $request->query('role')))
            ->orderBy('name')
            ->paginate((int) $request->query('per_page', 10));

        return UserResource::collection($users);
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        $data = $request->validated();

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => ($data['is_admin'] ?? false) ? User::ROLE_ADMIN : User::ROLE_ATTENDANT,
        ]);

        $this->actionLogService->record($request, 'created', 'user', $user->id, ['email' => $user->email]);

        return (new UserResource($user))->response()->setStatusCode(201);
    }

    public function show(User $user): UserResource
    {
        return new UserResource($user);
    }

    public function update(UpdateUserRequest $request, User $user): UserResource|JsonResponse
    {
        $currentUser = $request->user();

        if (!$currentUser->isAdmin() && $currentUser->id !== $user->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        $data = $request->validated();

        $payload = [
            'name' => $data['name'],
            'email' => $data['email'],
        ];

        if (!empty($data['password'])) {
            if (Hash::check($data['password'], $user->password)) {
                return response()->json([
                    'message' => 'Dados inválidos.',
                    'errors' => [
                        'password' => ['A nova senha deve ser diferente da senha atual.'],
                    ],
                ], 422);
            }

            $payload['password'] = Hash::make($data['password']);
        }

        if ($currentUser->isAdmin()) {
            $payload['role'] = ($data['is_admin'] ?? false) ? User::ROLE_ADMIN : User::ROLE_ATTENDANT;
        }

        $user->update($payload);

        $this->actionLogService->record($request, 'updated', 'user', $user->id, ['email' => $user->email]);

        return new UserResource($user->refresh());
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        if ($request->user()->id === $user->id) {
            return response()->json(['message' => 'Não é permitido excluir o próprio usuário.'], 400);
        }

        $userId = $user->id;
        $email = $user->email;
        $user->delete();

        $this->actionLogService->record($request, 'deleted', 'user', $userId, ['email' => $email]);

        return response()->json([], 204);
    }
}
