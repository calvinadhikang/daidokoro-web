<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreMenuRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $channelIds = $this->input('sales_channel_ids');

        if (! is_string($channelIds)) {
            return;
        }

        $decoded = json_decode($channelIds, true);

        if (is_array($decoded)) {
            $this->merge([
                'sales_channel_ids' => $decoded,
            ]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'price' => ['required', 'integer', 'min:0'],
            'pricing_type' => ['nullable', 'in:standard,weight_based'],
            'sales_channel_id' => ['nullable', 'integer', 'exists:sales_channels,id'],
            'sales_channel_ids' => ['nullable', 'array'],
            'sales_channel_ids.*' => ['integer', 'exists:sales_channels,id'],
            'is_available' => ['boolean'],
            'is_recommended' => ['boolean'],
            'image' => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp', 'max:'.config('media.menu_image_max_kb', 5120)],
            'remove_image' => ['sometimes', 'boolean'],
            'category_ids' => ['nullable', 'array'],
            'category_ids.*' => ['integer', 'exists:categories,id'],
            'addon_groups' => ['nullable', 'array'],
            'addon_groups.*.name' => ['required', 'string', 'max:255'],
            'addon_groups.*.selection_type' => ['required', 'in:single,multiple'],
            'addon_groups.*.is_required' => ['boolean'],
            'addon_groups.*.options' => ['required', 'array', 'min:1'],
            'addon_groups.*.options.*.name' => ['required', 'string', 'max:255'],
            'addon_groups.*.options.*.price' => ['required', 'integer', 'min:0'],
            'addon_groups.*.options.*.is_available' => ['boolean'],
        ];
    }

    public function hasDescription(): bool
    {
        return $this->exists('description');
    }

    /**
     * Availability defaults to on. Form posts send "0"/"1", which must not be
     * cast with a plain boolean (the string "0" is truthy in PHP).
     */
    public function wantsAvailable(): bool
    {
        if (! $this->exists('is_available')) {
            return true;
        }

        return $this->boolean('is_available');
    }

    public function normalizedDescription(): ?string
    {
        $description = $this->validated('description');

        if (! is_string($description)) {
            return null;
        }

        $description = str_replace(["\r\n", "\r"], "\n", trim($description));

        return $description === '' ? null : $description;
    }
}
