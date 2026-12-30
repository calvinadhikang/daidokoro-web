<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\NormalizesPhoneInput;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreOmakaseCustomerRequest extends FormRequest
{
    use NormalizesPhoneInput;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => trim((string) $this->input('name', '')),
        ]);
        $this->preparePhoneInput('phone', 'phone_country');
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $phoneRules = $this->phoneValidationRules('phone', 'phone_country');

        $rules = [
            'name' => ['required', 'string', 'max:255'],
            'phone_country' => $phoneRules['phone_country'],
            'phone' => $phoneRules['phone'],
        ];

        if ($this->route('omakaseSession') === null) {
            $rules['omakase_session_id'] = ['required', 'integer', 'exists:omakase_session,id'];
        }

        return $rules;
    }
}
