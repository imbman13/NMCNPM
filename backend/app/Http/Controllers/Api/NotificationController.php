<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class NotificationController extends Controller
{
    // Lấy danh sách thông báo của người đang đăng nhập
    public function index(Request $request)
    {
        $notifications = DB::table('app_notifications')
            ->where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->paginate(10);

        $unreadCount = DB::table('app_notifications')
            ->where('user_id', $request->user()->id)
            ->where('is_read', false)
            ->count();

        return response()->json([
            'unread_count' => $unreadCount,
            'data' => $notifications,
        ]);
    }

    // Đánh dấu một thông báo đã đọc
    public function markAsRead(Request $request, $id)
    {
        $updated = DB::table('app_notifications')
            ->where('id', $id)
            ->where('user_id', $request->user()->id)
            ->update([
                'is_read' => true,
                'updated_at' => now(),
            ]);

        if (!$updated) {
            return response()->json([
                'message' => 'Không tìm thấy thông báo hoặc thông báo đã được đọc.',
            ], 404);
        }

        return response()->json([
            'message' => 'Đã đánh dấu thông báo là đã đọc.',
        ]);
    }

    // Đánh dấu tất cả thông báo đã đọc
    public function markAllAsRead(Request $request)
    {
        $count = DB::table('app_notifications')
            ->where('user_id', $request->user()->id)
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'updated_at' => now(),
            ]);

        return response()->json([
            'message' => 'Đã đánh dấu tất cả thông báo là đã đọc.',
            'updated_count' => $count,
        ]);
    }
}
