<?php

namespace App\Http;

use Illuminate\Foundation\Http\Kernel as HttpKernel;
use Illuminate\Routing\Middleware\ThrottleRequests;

class Kernel extends HttpKernel
{
    protected $middleware = [
        \App\Http\Middleware\CorsMiddleware::class,
        \Illuminate\Foundation\Http\Middleware\PreventRequestsDuringMaintenance::class,
        \Illuminate\Foundation\Http\Middleware\ValidatePostSize::class,
        \App\Http\Middleware\TrimStrings::class,
        \Illuminate\Foundation\Http\Middleware\ConvertEmptyStringsToNull::class,
    ];

    protected $middlewareGroups = [
        'api' => [
            'throttle:api',
            \Illuminate\Routing\Middleware\SubstituteBindings::class,
        ],
    ];

    protected $routeMiddleware = [
        'auth.jwt' => \App\Http\Middleware\AuthenticateJwt::class,
        'admin' => \App\Http\Middleware\EnsureAdmin::class,
        'throttle' => ThrottleRequests::class,
    ];

    protected $middlewareAliases = [
        'auth.jwt' => \App\Http\Middleware\AuthenticateJwt::class,
        'admin' => \App\Http\Middleware\EnsureAdmin::class,
        'throttle' => ThrottleRequests::class,
    ];
}