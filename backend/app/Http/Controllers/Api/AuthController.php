<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\ActionLogService;
use App\Services\JwtService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Throwable;

class AuthController extends Controller
{
    public function __construct(
        private readonly JwtService $jwtService,
        private readonly ActionLogService $actionLogService
    ) {
    }

    public function login(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email' => ['required', 'string', 'max:160'],
            'password' => ['required', 'string'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Dados inválidos.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $credentials = $validator->validated();
        $user = User::where('email', $credentials['email'])->first();

        if (!$user || !$this->passwordMatches($credentials['password'], $user->password)) {
            return response()->json(['message' => 'Credenciais inválidas.'], 401);
        }

        $this->actionLogService->record(
            $request,
            'login',
            'user',
            $user->id,
            ['email' => $user->email],
            $user->id
        );

        return response()->json([
            'token' => $this->jwtService->issueToken($user),
            'user' => new UserResource($user),
        ]);
    }

    public function me(Request $request): UserResource
    {
        return new UserResource($request->user());
    }

    private function passwordMatches(string $plainPassword, string $hashedPassword): bool
    {
        try {
            return Hash::check($plainPassword, $hashedPassword);
        } catch (Throwable) {
            return password_verify($plainPassword, $hashedPassword);
        }
    }
}
