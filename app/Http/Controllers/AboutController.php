<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;

class AboutController extends Controller
{
    public function index(): RedirectResponse
    {
        return redirect()->route('home', [], 301);
    }
}
