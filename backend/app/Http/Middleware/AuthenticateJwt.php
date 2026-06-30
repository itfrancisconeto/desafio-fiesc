<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Services\JwtService;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Throwable;

class AuthenticateJwt
{
    public function __construct(private readonly JwtService $jwtService)
    {
    }

    public function handle(Request $request, Closure $next)
    {
        $token = $request->bearerToken();

        if (!$token) {
            return response()->json(['message' => 'Autenticação necessária.'], 401);
        }

        try {
            $payload = $this->jwtService->decode($token);
            $user = User::find($payload->sub);

            if (!$user) {
                return response()->json(['message' => 'Autenticação necessária.'], 401);
            }

            Auth::setUser($user);
            $request->setUserResolver(fn () => $user);
        } catch (Throwable) {
            return response()->json(['message' => 'Autenticação necessária.'], 401);
        }

        return $next($request);
    }
}
