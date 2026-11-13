<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;

class ActivityLogController extends Controller
{
    // Danh sach nhat ky hoat dong
    public function index(Request $request)
    {
        // Kiem tra du lieu loc
        $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'action' => ['nullable', 'string', 'max:255'],
            'date_from' => ['nullable', 'date'],
            'date_to' => [
                'nullable',
                'date',
                'after_or_equal:date_from',
            ],
        ]);

        $query = ActivityLog::with([
            'user:id,mssv,name',
        ]);

        // Tim kiem theo noi dung, thao tac, MSSV hoac ho ten
        if ($request->filled('search')) {
            $keyword = $request->search;

            $query->where(function ($q) use ($keyword) {
                $q->where('action', 'like', "%{$keyword}%")
                    ->orWhere('description', 'like', "%{$keyword}%")
                    ->orWhereHas('user', function ($userQuery) use ($keyword) {
                        $userQuery->where('mssv', 'like', "%{$keyword}%")
                            ->orWhere('name', 'like', "%{$keyword}%");
                    });
            });
        }

        // Loc theo loai thao tac
        if ($request->filled('action')) {
            $query->where('action', $request->action);
        }

        // Loc tu ngay
        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        // Loc den ngay
        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        // Moi trang 10 nhat ky
        $logs = $query
            ->latest()
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $logs,
        ]);
    }
}
