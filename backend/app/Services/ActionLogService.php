<?php

namespace App\Services;

use App\Models\ActionLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Throwable;

class ActionLogService
{
    /**
     * Registra ações críticas sem quebrar o fluxo principal.
     *
     * O $actingUserId é aceito explicitamente para rotas públicas, como login,
     * evitando acionar o guard web/session em rotas API sem sessão.
     */
    public function record(
        Request $request,
        string $action,
        string $entity,
        ?int $entityId = null,
        array $payload = [],
        ?int $actingUserId = null
    ): void {
        try {
            $userId = $actingUserId ?? $this->safeRequestUserId($request);

            ActionLog::create([
                'user_id' => $userId,
                'action' => $action,
                'entity' => $entity,
                'entity_id' => $entityId,
                'payload' => $payload,
                'ip' => $request->ip(),
                'created_at' => now(),
            ]);
        } catch (Throwable $e) {
            Log::error('Falha ao gravar action log', [
                'message' => $e->getMessage(),
                'action' => $action,
                'entity' => $entity,
                'entity_id' => $entityId,
            ]);
        }
    }

    private function safeRequestUserId(Request $request): ?int
    {
        try {
            return $request->user()?->id;
        } catch (Throwable) {
            return null;
        }
    }
}
