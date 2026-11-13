<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Document extends Model
{
    protected $fillable = [
        'document_code',
        'title',
        'author',
        'resource_type',
        'file_path',
        'external_url',
        'description',
        'posted_at',
        'total_quantity',
        'available_quantity',
        'loan_duration_days',
        'requires_borrow_approval',
        'status',
        'user_id',
        'approved_by',
        'approved_at',
    ];

    protected function casts(): array
    {
        return [
            'posted_at' => 'datetime',
            'approved_at' => 'datetime',
            'requires_borrow_approval' => 'boolean',
            'total_quantity' => 'integer',
            'available_quantity' => 'integer',
            'loan_duration_days' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function majors(): BelongsToMany
    {
        return $this->belongsToMany(Major::class);
    }

    public function subjects(): BelongsToMany
    {
        return $this->belongsToMany(Subject::class);
    }

    public function borrowRequests(): HasMany
    {
        return $this->hasMany(BorrowRequest::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }

    public function appNotifications(): HasMany
    {
        return $this->hasMany(AppNotification::class);
    }

    public function documentViews(): HasMany
    {
        return $this->hasMany(DocumentView::class);
    }
}
