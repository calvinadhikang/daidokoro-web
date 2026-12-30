<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OmakaseCustomer extends Model
{
    protected $table = 'omakase_customer';

    protected $fillable = ['omakase_session_id', 'customer_id'];

    public function omakaseSession(): BelongsTo
    {
        return $this->belongsTo(OmakaseSession::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }
}
