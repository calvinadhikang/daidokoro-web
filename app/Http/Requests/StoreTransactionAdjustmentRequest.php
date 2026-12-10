<?php

namespace App\Http\Requests;

use App\Models\TransactionAdjustment;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTransactionAdjustmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('description')) {
            $this->merge([
                'description' => trim((string) $this->input('description')),
            ]);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'type' => ['required', Rule::in([
                TransactionAdjustment::TYPE_CHARGE,
                TransactionAdjustment::TYPE_DISCOUNT,
            ])],
            'description' => ['required', 'string', 'max:80'],
            'amount' => ['required', 'integer', 'min:1'],
        ];
    }
}
