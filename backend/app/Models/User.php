<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    public const ROLE_ADMIN = 'admin';
    public const ROLE_ATTENDANT = 'attendant';

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
    ];

    protected $hidden = ['password'];

    public function isAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }

    public function isAttendant(): bool
    {
        return $this->role === self::ROLE_ATTENDANT;
    }

    public function availabilities(): HasMany
    {
        return $this->hasMany(Availability::class, 'attendant_id');
    }

    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class, 'attendant_id');
    }
}
