<?php

namespace Tests\Feature;

use App\Models\OperatingHour;
use App\Services\StoreHoursService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class HomeTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        OperatingHour::ensureWeekExists();
    }

    public function test_home_page_renders_successfully(): void
    {
        $response = $this->get(route('home'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('about')
            ->has('schedule')
        );
    }

    public function test_share_tags_are_in_the_html_of_the_home_page(): void
    {
        $this->get(route('home'))
            ->assertSee('lang="id"', false)
            ->assertSee('<link rel="canonical" href="'.route('home').'">', false)
            ->assertSee('<meta property="og:url" content="'.route('home').'">', false)
            ->assertSee('<meta property="og:title" content="Daidokoro Sushi Kiosk | Sushi di Wiguna, Surabaya">', false)
            ->assertSee('<meta property="og:image" content="'.asset('images/about/share.jpg').'">', false)
            ->assertDontSee('ascona', false)
            ->assertDontSee('Ascona', false);
    }

    public function test_next_session_returns_current_session_when_open(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-06-27 10:00:00', StoreHoursService::TIMEZONE));

        OperatingHour::query()
            ->where('day_of_week', 6)
            ->update([
                'is_closed' => false,
                'session_1_starts_at' => '09:00:00',
                'session_1_ends_at' => '12:00:00',
                'session_2_starts_at' => '15:00:00',
                'session_2_ends_at' => '18:00:00',
            ]);

        $nextSession = app(StoreHoursService::class)->nextSessionToday();

        $this->assertNotNull($nextSession);
        $this->assertSame('current', $nextSession['context']);
        $this->assertSame(1, $nextSession['session_number']);
        $this->assertSame('9:00 AM – 12:00 PM', $nextSession['time_range_formatted']);

        Carbon::setTestNow();
    }

    public function test_next_session_returns_upcoming_session_when_between_sessions(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-06-27 13:00:00', StoreHoursService::TIMEZONE));

        OperatingHour::query()
            ->where('day_of_week', 6)
            ->update([
                'is_closed' => false,
                'session_1_starts_at' => '09:00:00',
                'session_1_ends_at' => '12:00:00',
                'session_2_starts_at' => '15:00:00',
                'session_2_ends_at' => '18:00:00',
            ]);

        $nextSession = app(StoreHoursService::class)->nextSessionToday();

        $this->assertNotNull($nextSession);
        $this->assertSame('upcoming', $nextSession['context']);
        $this->assertSame(2, $nextSession['session_number']);
        $this->assertSame('3:00 PM – 6:00 PM', $nextSession['time_range_formatted']);

        Carbon::setTestNow();
    }

    public function test_next_session_is_null_on_weekly_closed_day(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-06-28 10:00:00', StoreHoursService::TIMEZONE));

        $nextSession = app(StoreHoursService::class)->nextSessionToday();

        $this->assertNull($nextSession);

        Carbon::setTestNow();
    }

    public function test_next_opening_is_later_today_when_between_sessions(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-06-27 13:00:00', StoreHoursService::TIMEZONE));

        $nextOpening = app(StoreHoursService::class)->nextOpening();

        $this->assertNotNull($nextOpening);
        $this->assertSame('Buka lagi hari ini pukul 15.00 WIB', $nextOpening['message']);

        Carbon::setTestNow();
    }

    public function test_next_opening_skips_weekly_closed_days(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-06-27 19:00:00', StoreHoursService::TIMEZONE));

        $nextOpening = app(StoreHoursService::class)->nextOpening();

        $this->assertNotNull($nextOpening);
        $this->assertSame('Buka lagi Senin, 29 Jun pukul 09.00 WIB', $nextOpening['message']);

        Carbon::setTestNow();
    }
}
