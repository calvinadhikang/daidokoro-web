<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreSeasonalFishArrivalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'quantity' => $this->nullableInteger('quantity'),
            'weight_grams' => $this->nullableInteger('weight_grams'),
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'arrived_on' => ['required', 'date'],
            'quantity' => ['nullable', 'integer', 'min:1'],
            'weight_grams' => ['nullable', 'integer', 'min:1'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if ($this->filled('quantity') || $this->filled('weight_grams')) {
                return;
            }

            $validator->errors()->add(
                'quantity',
                'Isi jumlah ekor, berat, atau keduanya.',
            );
        });
    }

    private function nullableInteger(string $key): mixed
    {
        $value = $this->input($key);

        if ($value === null || $value === '') {
            return null;
        }

        return $value;
    }
}
