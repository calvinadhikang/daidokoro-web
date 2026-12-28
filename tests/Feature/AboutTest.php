<?php

namespace Tests\Feature;

use App\Models\OperatingClosure;
use App\Models\OperatingHour;
use App\Services\StoreHoursService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class AboutTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_about_path_redirects_to_the_story_homepage(): void
    {
        $this->get('/about')
            ->assertRedirect(route('home'))
            ->assertStatus(301);
    }

    public function test_about_page_shows_the_saved_weekly_hours(): void
    {
        OperatingHour::ensureWeekExists();
        Carbon::setTestNow(Carbon::parse('2026-06-27 10:00:00', StoreHoursService::TIMEZONE));

        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('about')
                ->where('schedule.date', '2026-06-27')
                ->where('schedule.day_of_week', 6)
                ->where('schedule.reason', 'open')
                ->where('schedule.closure_label', null)
                ->has('schedule.days', 7)
                ->where('schedule.days.0.sessions', [])
                ->where('schedule.days.6.sessions', [
                    ['starts_at' => '09:00', 'ends_at' => '12:00'],
                    ['starts_at' => '15:00', 'ends_at' => '18:00'],
                ])
            );
    }

    public function test_about_page_shows_a_closed_period_and_the_next_opening(): void
    {
        OperatingHour::ensureWeekExists();
        OperatingClosure::query()->create([
            'starts_at' => '2026-06-26',
            'ends_at' => '2026-06-28',
            'label' => 'Libur keluarga',
        ]);
        Carbon::setTestNow(Carbon::parse('2026-06-27 10:00:00', StoreHoursService::TIMEZONE));

        $this->get(route('home'))
            ->assertInertia(fn ($page) => $page
                ->where('schedule.reason', 'closed_period')
                ->where('schedule.closure_label', 'Libur keluarga')
                ->where('schedule.next_opening', 'Buka lagi Senin, 29 Jun pukul 09.00 WIB')
            );
    }

    public function test_about_page_does_not_invent_hours_that_were_never_saved(): void
    {
        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->has('schedule.days', 0));

        $this->assertDatabaseCount('operating_hours', 0);
    }

    public function test_share_tags_are_in_the_html_of_the_about_page(): void
    {
        $this->get(route('home'))
            ->assertSee('<html', false)
            ->assertSee('lang="id"', false)
            ->assertSee('<link rel="canonical" href="'.route('home').'">', false)
            ->assertSee('<meta property="og:url" content="'.route('home').'">', false)
            ->assertSee('<meta property="og:title" content="Daidokoro Sushi Kiosk | Sushi di Wiguna, Surabaya">', false)
            ->assertSee('<meta property="og:image" content="'.asset('images/about/share.jpg').'">', false)
            ->assertDontSee('ascona', false)
            ->assertDontSee('Ascona', false);
    }
}
