<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\PreRegistration;
use App\Models\User;
use App\Services\ErrorLogService;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Show the registration page.
     */
    public function create(): Response
    {
        return Inertia::render('auth/register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        // Validação - erros de validação serão automaticamente retornados pelo Laravel
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        try {
            $hasPreRegistration = PreRegistration::where('email', $request->email)->first();

            if (!$hasPreRegistration) {
                return redirect()->back()->with('error', 'Você não está autorizado a se registrar. Por favor, entre em contato com o administrador.');
            }

            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
            ]);

            event(new Registered($user));

            Auth::login($user);

            return redirect()->intended(route('dashboard', absolute: false));
        } catch (\Throwable $e) {
            ErrorLogService::log($e, $request, 'error', [
                'action' => 'user_registration',
                'email' => $request->email,
                'name' => $request->name
            ]);
            
            return redirect()->back()->with('error', 'Houve um problema ao criar a conta.');
        }
    }
}
