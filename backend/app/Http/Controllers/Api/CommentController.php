<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use App\Models\Document;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    // Xem danh sách bình luận của tài liệu
    public function index(Document $document)
    {
        if ($document->status !== 'approved') {
            return response()->json([
                'message' => 'Không tìm thấy tài liệu.',
            ], 404);
        }

        $comments = $document->comments()
            ->with('user:id,name,mssv')
            ->latest()
            ->paginate(10);

        return response()->json($comments);
    }

    // Xem chi tiết bình luận
    public function show(Comment $comment)
    {
        if ($comment->document->status !== 'approved') {
            return response()->json([
                'message' => 'Không tìm thấy bình luận.',
            ], 404);
        }

        return response()->json([
            'data' => $comment->load('user:id,name,mssv'),
        ]);
    }

    // Thêm bình luận
    public function store(Request $request, Document $document)
    {
        if ($document->status !== 'approved') {
            return response()->json([
                'message' => 'Không thể bình luận vào tài liệu chưa được duyệt.',
            ], 404);
        }

        $validated = $request->validate([
            'content' => ['required', 'string', 'max:5000'],
        ]);

        $comment = Comment::create([
            'document_id' => $document->id,
            'user_id' => $request->user()->id,
            'content' => $validated['content'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Thêm bình luận thành công.',
            'data' => $comment->load('user:id,name,mssv'),
        ], 201);
    }

    // Sửa bình luận
    public function update(Request $request, Comment $comment)
    {
        if (
            $request->user()->role !== 'admin'
            && (int) $comment->user_id !== (int) $request->user()->id
        ) {
            return response()->json([
                'message' => 'Bạn không có quyền sửa bình luận này.',
            ], 403);
        }

        $validated = $request->validate([
            'content' => ['required', 'string', 'max:5000'],
        ]);

        $comment->update([
            'content' => $validated['content'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Cập nhật bình luận thành công.',
            'data' => $comment->fresh()->load('user:id,name,mssv'),
        ]);
    }

    // Xóa bình luận
    public function destroy(Request $request, Comment $comment)
    {
        if (
            $request->user()->role !== 'admin'
            && (int) $comment->user_id !== (int) $request->user()->id
        ) {
            return response()->json([
                'message' => 'Bạn không có quyền xóa bình luận này.',
            ], 403);
        }

        $comment->delete();

        return response()->json([
            'success' => true,
            'message' => 'Xóa bình luận thành công.',
        ]);
    }
}
