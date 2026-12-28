<?php

namespace App\Http\Controllers;

use App\Services\StoreHoursService;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __construct(private StoreHoursService $storeHours) {}

    public function index(): Response
    {
        return Inertia::render('home', [
            'storeStatus' => $this->storeHours->status(),
            'nextSession' => $this->storeHours->nextSessionToday(),
        ])->withViewData('meta', [
            'title' => 'Order',
            'share_title' => 'Daidokoro',
            'description' => 'Japanese cuisine · order takeaway or dine in',
            'url' => route('home'),
            'image' => asset('images/about/share.jpg'),
            'image_alt' => 'Daidokoro Sushi Kiosk di Surabaya, dengan ikan utuh diperlihatkan di depan counter.',
        ]);
    }
}
