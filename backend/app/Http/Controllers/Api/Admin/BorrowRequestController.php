<?php

namespace App\Http\Controllers\Api\Admin;

use App\Helpers\ActivityLogger;
use App\Http\Controllers\Controller;
use App\Models\BorrowRequest;
use App\Models\AppNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BorrowRequestController extends Controller
{
    // Admin xem danh sach yeu cau muon
    
public function index(Request $request)
{
    $query = BorrowRequest::with([
        'document',
        'user',
        'approver',
    ]);

    // Include legacy approved requests in the active-loan filter.
    if ($request->filled('status')) {
        if ($request->status === 'borrowed') {
            $query->whereIn('status', ['borrowed', 'approved']);
        } else {
            $query->where('status', $request->status);
        }
    }

    $borrowRequests = $query
        ->orderByDesc('requested_at')
        ->paginate(10);

    return response()->json([
        'success' => true,
        'data' => $borrowRequests,
    ]);
}


    // Admin duyet yeu cau muon
    public function approve(Request $request, $id)
    {
        return DB::transaction(function () use ($request, $id) {

            $borrowRequest = BorrowRequest::where('id', $id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($borrowRequest->status !== 'pending') {
                return response()->json([
                    'success' => false,
                    'message' => 'Yeu cau nay khong con o trang thai cho duyet.',
                ], 422);
            }

            // Khoa tai lieu de kiem tra va cap nhat so luong
            $document = $borrowRequest->document()
                ->lockForUpdate()
                ->first();

            if (!$document || $document->status !== 'approved') {
                return response()->json([
                    'success' => false,
                    'message' => 'Tai lieu khong ton tai hoac chua duoc duyet.',
                ], 404);
            }

            if ($document->available_quantity < 1) {
                return response()->json([
                    'success' => false,
                    'message' => 'Tai lieu da het so luong co the muon.',
                ], 422);
            }

            $approvedAt = now();

            // Duyệt thành công nghĩa là khoản mượn đang có hiệu lực.
            $borrowRequest->status = 'borrowed';
            $borrowRequest->approved_by = $request->user()->id;
            $borrowRequest->approved_at = $approvedAt;

            // Tinh han tra theo so ngay do nguoi dang tai lieu quy dinh
            if ($document->loan_duration_days) {
                $borrowRequest->due_date = $approvedAt
                    ->copy()
                    ->addDays($document->loan_duration_days)
                    ->toDateString();
            }

            $borrowRequest->save();

            // Tru so luong tai lieu sau khi duyet
            $document->available_quantity -= 1;
            $document->save();

            // Thong bao cho nguoi muon
            AppNotification::create([
                'user_id' => $borrowRequest->user_id,
                'document_id' => $document->id,
                'borrow_request_id' => $borrowRequest->id,
                'type' => 'borrow_approved',
                'message' => 'Yeu cau muon tai lieu "'
                    . $document->title . '" cua ban da duoc chap nhan.',
                'is_read' => false,
            ]);

            // Ghi nhat ky duyet yeu cau muon
            ActivityLogger::log(
                $request->user()->id,
                'borrow_approved',
                'Duyet yeu cau muon tai lieu: '
                    . $document->document_code
                    . ' - ' . $document->title
            );

            return response()->json([
                'success' => true,
                'message' => 'Da duyet yeu cau muon thanh cong.',
                'borrow_request' => $borrowRequest->load([
                    'document',
                    'user',
                    'approver',
                ]),
            ]);
        });
    }

    // Admin tu choi yeu cau muon
    public function reject(Request $request, $id)
    {
        return DB::transaction(function () use ($request, $id) {

            $borrowRequest = BorrowRequest::where('id', $id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($borrowRequest->status !== 'pending') {
                return response()->json([
                    'success' => false,
                    'message' => 'Yeu cau nay khong con o trang thai cho duyet.',
                ], 422);
            }

            $borrowRequest->status = 'rejected';
            $borrowRequest->approved_by = $request->user()->id;
            $borrowRequest->save();

            // Thong bao cho nguoi muon
            AppNotification::create([
                'user_id' => $borrowRequest->user_id,
                'document_id' => $borrowRequest->document_id,
                'borrow_request_id' => $borrowRequest->id,
                'type' => 'borrow_rejected',
                'message' => 'Yeu cau muon tai lieu "'
                    . $borrowRequest->document->title
                    . '" cua ban da bi tu choi.',
                'is_read' => false,
            ]);

            // Ghi nhat ky tu choi yeu cau muon
            ActivityLogger::log(
                $request->user()->id,
                'borrow_rejected',
                'Tu choi yeu cau muon tai lieu: '
                    . $borrowRequest->document->document_code
                    . ' - ' . $borrowRequest->document->title
            );

            return response()->json([
                'success' => true,
                'message' => 'Da tu choi yeu cau muon.',
                'borrow_request' => $borrowRequest->load([
                    'document',
                    'user',
                    'approver',
                ]),
            ]);
        });
    }

    // Admin xac nhan da nhan lai tai lieu
    public function returnItem(Request $request, $id)
    {
        return DB::transaction(function () use ($request, $id) {

            $borrowRequest = BorrowRequest::where('id', $id)
                ->lockForUpdate()
                ->firstOrFail();

            if (!in_array($borrowRequest->status, ['borrowed', 'approved'], true)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Chi co the tra tai lieu dang duoc muon.',
                ], 422);
            }

            $document = $borrowRequest->document()
                ->lockForUpdate()
                ->first();

            if (!$document) {
                return response()->json([
                    'success' => false,
                    'message' => 'Khong tim thay tai lieu.',
                ], 404);
            }

            // Kiem tra so luong truoc khi cong lai
            if (
                $document->total_quantity === null ||
                $document->available_quantity === null ||
                $document->available_quantity >= $document->total_quantity
            ) {
                return response()->json([
                    'success' => false,
                    'message' => 'So luong tai lieu khong hop le.',
                ], 422);
            }

            // Cap nhat trang thai tra tai lieu
            $borrowRequest->status = 'returned';
            $borrowRequest->returned_at = now();
            $borrowRequest->save();

            // Cong lai so luong tai lieu
            $document->available_quantity += 1;
            $document->save();

            // Thong bao cho nguoi muon
            AppNotification::create([
                'user_id' => $borrowRequest->user_id,
                'document_id' => $document->id,
                'borrow_request_id' => $borrowRequest->id,
                'type' => 'borrow_returned',
                'message' => 'Tai lieu "' . $document->title
                    . '" da duoc xac nhan tra thanh cong.',
                'is_read' => false,
            ]);

            // Ghi nhat ky xac nhan tra tai lieu
            ActivityLogger::log(
                $request->user()->id,
                'borrow_returned',
                'Xac nhan tra tai lieu: '
                    . $document->document_code
                    . ' - ' . $document->title
            );

            return response()->json([
                'success' => true,
                'message' => 'Da xac nhan tra tai lieu thanh cong.',
                'borrow_request' => $borrowRequest->load([
                    'document',
                    'user',
                    'approver',
                ]),
            ]);
        });
    }
}
