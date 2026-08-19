<?php

namespace App\Services\Auth;

use App\Models\Branch;
use App\Models\Company;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use PragmaRX\Google2FA\Google2FA;

class AuthService
{
    public function __construct(
        protected Google2FA $google2fa,
    ) {}

    /**
     * Crea la empresa, su sucursal principal y el primer usuario administrador.
     */
    public function register(array $companyData, array $userData): User
    {
        $company = Company::create($companyData);

        $branch = Branch::create([
            'company_id' => $company->id,
            'name' => 'Principal',
            'address' => $companyData['address'],
            'phone' => $companyData['phone'] ?? null,
        ]);

        $user = User::create([
            'company_id' => $company->id,
            'branch_id' => $branch->id,
            'name' => $userData['name'],
            'email' => $userData['email'],
            'password' => $userData['password'],
            'is_active' => true,
        ]);

        $user->assignRole('Admin');

        return $user;
    }

    public function attempt(string $email, string $password): User
    {
        $user = User::where('email', $email)->first();

        if (! $user || ! Hash::check($password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Las credenciales proporcionadas son incorrectas.'],
            ]);
        }

        if (! $user->is_active) {
            throw ValidationException::withMessages([
                'email' => ['La cuenta de usuario está desactivada.'],
            ]);
        }

        $user->update(['last_login_at' => now()]);

        return $user;
    }

    public function createToken(User $user): string
    {
        return $user->createToken('praxis-auth')->plainTextToken;
    }

    public function logout(User $user): void
    {
        $user->currentAccessToken()->delete();
    }

    /**
     * Genera un secreto 2FA y la URI de aprovisionamiento (QR) para el usuario.
     */
    public function enableTwoFactor(User $user): array
    {
        $secret = $this->google2fa->generateSecretKey();
        $user->update(['two_factor_secret' => $secret]);

        return [
            'secret' => $secret,
            'qr_code_url' => $this->google2fa->getQRCodeUrl(
                config('app.name'),
                $user->email,
                $secret,
            ),
            'recovery_codes' => null,
        ];
    }

    public function verifyTwoFactor(User $user, string $code): bool
    {
        $secret = $user->two_factor_secret;

        if (! $secret) {
            throw ValidationException::withMessages([
                'code' => ['La autenticación de dos factores no está activada.'],
            ]);
        }

        $valid = $this->google2fa->verifyKey($secret, $code);

        if (! $valid) {
            throw ValidationException::withMessages([
                'code' => ['El código proporcionado es inválido.'],
            ]);
        }

        $user->update(['two_factor_recovery_codes' => json_encode($this->generateRecoveryCodes())]);

        return true;
    }

    protected function generateRecoveryCodes(): array
    {
        return collect(range(1, 10))->map(fn () => strtoupper(bin2hex(random_bytes(5))))->all();
    }
}