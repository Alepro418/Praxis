<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Api\V1\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\Auth\UserResource;
use App\Services\Auth\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(
        protected AuthService $authService,
    ) {}

    public function register(RegisterRequest $request): JsonResponse
    {
        $user = $this->authService->register(
            $request->validated('company'),
            $request->validated('user'),
        );

        return $this->success([
            'token' => $this->authService->createToken($user),
            'user' => new UserResource($user),
        ], 'Registro exitoso.', 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $user = $this->authService->attempt(
            $request->validated('email'),
            $request->validated('password'),
        );

        return $this->success([
            'token' => $this->authService->createToken($user),
            'user' => new UserResource($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return $this->success(new UserResource($request->user()));
    }

    public function logout(Request $request): JsonResponse
    {
        $this->authService->logout($request->user());

        return $this->success(null, 'Sesión cerrada correctamente.');
    }

    public function enable2fa(Request $request): JsonResponse
    {
        $result = $this->authService->enableTwoFactor($request->user());

        return $this->success($result, '2FA activado. Escanea el código QR con tu aplicación.');
    }

    public function verify2fa(Request $request): JsonResponse
    {
        $request->validate([
            'email' => ['required', 'email', 'exists:users,email'],
            'code' => ['required', 'string', 'size:6'],
        ]);

        $user = \App\Models\User::where('email', $request->email)->firstOrFail();
        $this->authService->verifyTwoFactor($user, $request->code);

        return $this->success(null, 'Código 2FA verificado correctamente.');
    }
}