<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Availability;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ApiEndpointsTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'password123';

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutMiddleware(ThrottleRequests::class);
    }

    public function test_health_endpoint_returns_ok(): void
    {
        $this->getJson('/api/health')
            ->assertOk();
    }

    public function test_login_endpoint_returns_token(): void
    {
        $admin = $this->createUser('admin');

        $response = $this->postJson('/api/login', [
            'email' => $admin->email,
            'password' => self::PASSWORD,
        ]);

        $response->assertOk();

        $this->assertNotEmpty($this->extractToken($response));
    }

    public function test_me_endpoint_returns_authenticated_user(): void
    {
        $admin = $this->createUser('admin');

        $this->withHeaders($this->authHeaders($admin))
            ->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('data.email', $admin->email);
    }

    public function test_users_index_endpoint_returns_ok(): void
    {
        $admin = $this->createUser('admin');
        $this->createUser('attendant');

        $this->withHeaders($this->authHeaders($admin))
            ->getJson('/api/users')
            ->assertOk()
            ->assertJsonStructure(['data']);
    }

    public function test_attendants_endpoint_returns_ok(): void
    {
        $admin = $this->createUser('admin');
        $attendant = $this->createUser('attendant');

        $response = $this->withHeaders($this->authHeaders($admin))
            ->getJson('/api/attendants');

        $response->assertOk()
            ->assertJsonStructure(['data']);

        $this->assertStringContainsString($attendant->email, json_encode($response->json()));
    }

    public function test_availabilities_index_endpoint_returns_ok(): void
    {
        $admin = $this->createUser('admin');
        $attendant = $this->createUser('attendant');

        $this->createAvailability($attendant);

        $this->withHeaders($this->authHeaders($admin))
            ->getJson('/api/availabilities')
            ->assertOk()
            ->assertJsonStructure(['data']);
    }

    public function test_appointments_index_endpoint_returns_ok(): void
    {
        $admin = $this->createUser('admin');
        $attendant = $this->createUser('attendant');

        $this->createAppointment($attendant);

        $this->withHeaders($this->authHeaders($admin))
            ->getJson('/api/appointments')
            ->assertOk()
            ->assertJsonStructure(['data']);
    }

    private function createUser(string $role = 'attendant', array $overrides = []): User
    {
        return User::query()->create(array_merge([
            'name' => ucfirst($role) . ' Teste',
            'email' => uniqid($role . '.', true) . '@fiesc.local',
            'password' => Hash::make(self::PASSWORD),
            'role' => $role,
        ], $overrides));
    }

    private function createAvailability(User $attendant, array $overrides = []): Availability
    {
        return Availability::query()->create(array_merge([
            'attendant_id' => $attendant->id,
            'day_of_week' => 1,
            'start_time' => '08:00',
            'end_time' => '12:00',
            'active' => true,
        ], $overrides));
    }

    private function createAppointment(User $attendant, array $overrides = []): Appointment
    {
        return Appointment::query()->create(array_merge([
            'attendant_id' => $attendant->id,
            'client_name' => 'Cliente Teste',
            'client_email' => 'cliente.teste@email.com',
            'scheduled_at' => Carbon::today()->next(Carbon::MONDAY)->setTime(8, 0),
            'status' => Appointment::STATUS_SCHEDULED,
            'notes' => 'Criado pelo teste.',
        ], $overrides));
    }

    private function authHeaders(User $user): array
    {
        return [
            'Authorization' => 'Bearer ' . $this->tokenFor($user),
            'Accept' => 'application/json',
        ];
    }

    private function tokenFor(User $user): string
    {
        $response = $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => self::PASSWORD,
        ]);

        $response->assertOk();

        return $this->extractToken($response);
    }

    private function extractToken($response): string
    {
        $json = $response->json();

        foreach ([
            'token',
            'access_token',
            'data.token',
            'data.access_token',
            'data.jwt',
        ] as $path) {
            $token = data_get($json, $path);

            if (!empty($token)) {
                return $token;
            }
        }

        $this->fail('Token JWT não encontrado na resposta de login: ' . json_encode($json));

        return '';
    }
}
