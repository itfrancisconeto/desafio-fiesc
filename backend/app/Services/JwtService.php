<?php

namespace App\Services;

use App\Models\User;
use RuntimeException;
use stdClass;

class JwtService
{
    public function issueToken(User $user): string
    {
        $now = time();
        $ttl = (int) env('JWT_TTL_MINUTES', 480) * 60;

        return $this->encode([
            'iss' => config('app.url'),
            'iat' => $now,
            'exp' => $now + $ttl,
            'sub' => $user->id,
            'email' => $user->email,
            'role' => $user->role,
        ]);
    }

    public function decode(string $token): stdClass
    {
        $parts = explode('.', $token);

        if (count($parts) !== 3) {
            throw new RuntimeException('Token JWT inválido.');
        }

        [$encodedHeader, $encodedPayload, $encodedSignature] = $parts;
        $expectedSignature = $this->base64UrlEncode(
            hash_hmac('sha256', "$encodedHeader.$encodedPayload", $this->secret(), true)
        );

        if (!hash_equals($expectedSignature, $encodedSignature)) {
            throw new RuntimeException('Assinatura JWT inválida.');
        }

        $payload = json_decode($this->base64UrlDecode($encodedPayload), false, flags: JSON_THROW_ON_ERROR);

        if (!isset($payload->exp) || time() >= (int) $payload->exp) {
            throw new RuntimeException('Token JWT expirado.');
        }

        return $payload;
    }

    private function encode(array $payload): string
    {
        $header = [
            'typ' => 'JWT',
            'alg' => 'HS256',
        ];

        $encodedHeader = $this->base64UrlEncode(json_encode($header, JSON_THROW_ON_ERROR));
        $encodedPayload = $this->base64UrlEncode(json_encode($payload, JSON_THROW_ON_ERROR));
        $encodedSignature = $this->base64UrlEncode(
            hash_hmac('sha256', "$encodedHeader.$encodedPayload", $this->secret(), true)
        );

        return "$encodedHeader.$encodedPayload.$encodedSignature";
    }

    private function base64UrlEncode(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }

    private function base64UrlDecode(string $value): string
    {
        $decoded = base64_decode(strtr($value, '-_', '+/'), true);

        if ($decoded === false) {
            throw new RuntimeException('Base64 JWT inválido.');
        }

        return $decoded;
    }

    private function secret(): string
    {
        return (string) env('JWT_SECRET', config('app.key'));
    }
}
