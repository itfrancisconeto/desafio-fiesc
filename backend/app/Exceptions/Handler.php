<?php

namespace App\Exceptions;

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;

class Handler extends ExceptionHandler
{
    public function render($request, Throwable $e)
    {
        if (!$request->is('api/*')) {
            return parent::render($request, $e);
        }

        $this->report($e);

        if ($e instanceof ValidationException) {
            return response()->json([
                'message' => 'Dados inválidos.',
                'errors' => $e->errors(),
            ], 422);
        }

        if ($e instanceof AuthorizationException) {
            return $this->safeError('Acesso negado.', 403);
        }

        if ($e instanceof ModelNotFoundException) {
            return $this->safeError('Registro não encontrado.', 404);
        }

        $status = $e instanceof HttpExceptionInterface ? $e->getStatusCode() : 500;
        $message = match ($status) {
            400 => 'Requisição inválida.',
            401 => 'Autenticação necessária.',
            403 => 'Acesso negado.',
            404 => 'Registro não encontrado.',
            default => 'Não foi possível processar a solicitação.',
        };

        return $this->safeError($message, $status);
    }

    private function safeError(string $message, int $status): JsonResponse
    {
        return response()->json(['message' => $message], $status);
    }
}
