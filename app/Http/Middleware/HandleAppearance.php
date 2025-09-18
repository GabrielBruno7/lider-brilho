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
        $appearance = 'system'; // Default fallback
        
        if ($request->user()) {
            try {
                // Try to get theme preference, fallback to system if column doesn't exist
                $appearance = $request->user()->theme_preference ?? 'system';
            } catch (\Exception $e) {
                // If theme_preference column doesn't exist yet, use system default
                $appearance = 'system';
            }
        }
            
        View::share('appearance', $appearance);

        return $next($request);
    }
}
