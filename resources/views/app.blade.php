<!DOCTYPE html>
<html
    lang="{{ str_replace('_', '-', $htmlLang ?? app()->getLocale()) }}"
    translate="no"
    @class(['notranslate', 'dark' => ($appearance ?? 'system') == 'dark'])
>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="google" content="notranslate">

        <link rel="icon" href="/favicon.ico" sizes="32x32">
        <link rel="icon" href="/images/daidokoro-logo.png" type="image/png">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ isset($meta) ? $meta['title'].' - ' : '' }}{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
        @isset($meta)
            {{-- Rendered here because link-preview crawlers don't run JavaScript. --}}
            <meta name="description" content="{{ $meta['description'] }}">
            <link rel="canonical" href="{{ $meta['url'] }}">
            <meta property="og:type" content="website">
            <meta property="og:locale" content="id_ID">
            <meta property="og:site_name" content="Daidokoro Sushi Kiosk">
            <meta property="og:title" content="{{ $meta['share_title'] }}">
            <meta property="og:description" content="{{ $meta['description'] }}">
            <meta property="og:url" content="{{ $meta['url'] }}">
            <meta property="og:image" content="{{ $meta['image'] }}">
            <meta property="og:image:width" content="1200">
            <meta property="og:image:height" content="630">
            <meta property="og:image:alt" content="{{ $meta['image_alt'] }}">
            <meta name="twitter:card" content="summary_large_image">
        @endisset
    </head>
    <body class="font-sans antialiased notranslate" translate="no">
        <x-inertia::app />
    </body>
</html>
