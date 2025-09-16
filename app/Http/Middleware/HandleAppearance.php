<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\View;
use Symfony\Component\HttpFoundation\Response;

class HandleAppearance
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Use user's theme preference if authenticated, otherwise fallback to system
        $appearance = $request->user() 
            ? ($request->user()->theme_preference ?? 'system')
            : 'system';
            
        View::share('appearance', $appearance);

        return $next($request);
    }
}
