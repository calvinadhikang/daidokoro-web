<?php

namespace App\Http\Controllers;

use App\Services\StoreHoursService;
use Inertia\Inertia;
use Inertia\Response;

class AboutController extends Controller
{
    public function __construct(private StoreHoursService $storeHours) {}

    public function index(): Response
    {
        return Inertia::render('about', [
            'schedule' => $this->storeHours->publicSchedule(),
        ])->withViewData('meta', [
            'title' => 'Sushi di Wiguna, Surabaya',
            'share_title' => 'Daidokoro Sushi Kiosk | Sushi di Wiguna, Surabaya',
            'description' => 'Kenali Daidokoro, dapur sushi di Wiguna, Surabaya. Jelajahi cerita ikan, pengalaman omakase, lokasi, dan informasi sebelum berkunjung.',
            'url' => route('about'),
            'image' => asset('images/about/share.jpg'),
            'image_alt' => 'Daidokoro Sushi Kiosk di Surabaya, dengan ikan utuh diperlihatkan di depan counter.',
        ]);
    }
}
