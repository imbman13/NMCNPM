<?php

namespace App\Http\Controllers\Api;

use App\Helpers\ActivityLogger;
use App\Http\Controllers\Controller;
use App\Models\BorrowRequest;
use App\Models\Document;
use App\Models\AppNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BorrowRequestController extends Controller
{
    // Gui yeu cau muon tai lieu
    public function store(Request $request)
    {
        $validated = $request->validate([
            'document_id' => ['required', 'integer', 'exists:documents,id'],
        ]);

        $user = $request->user();

        if ($user->account_status !== 'active') {
            return response()->json([
                'success' => false,
                'message' => 'Tai khoan cua ban khong hoat dong.',
            ], 403);
        }

        return DB::transaction(function () use ($validated, $user) {

            // Khoa tai lieu de tranh muon vuot so luong
            $document = Document::where('id', $validated['document_id'])
                ->lockForUpdate()
                ->first();

            if (!$document || $document->status !== 'approved') {
                return response()->json([
                    'success' => false,
                    'message' => 'Tai lieu khong ton tai hoac chua duoc duyet.',
                ], 404);
            }

            // Khong cho nguoi dang muon tai lieu cua chinh minh
            if ((int) $document->user_id === (int) $user->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ban khong the muon tai lieu do chinh minh dang.',
                ], 403);
            }

            // Chi cho muon tai lieu vat ly va thiet bi
            $physicalTypes = [
                'physical_document',
                'low_value_equipment',
                'high_value_equipment',
                'school_equipment',
            ];

            if (!in_array($document->resource_type, $physicalTypes)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Chi co the muon tai lieu vat ly hoac thiet bi.',
                ], 422);
            }

            if ($document->available_quantity < 1) {
                return response()->json([
                    'success' => false,
                    'message' => 'Tai lieu da het so luong co the muon.',
                ], 422);
            }

            // Kiem tra yeu cau muon trung lap
            $existingRequest = BorrowRequest::where('document_id', $document->id)
                ->where('user_id', $user->id)
                ->whereIn('status', ['pending', 'borrowed', 'approved'])
                ->exists();

            if ($existingRequest) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ban da co yeu cau dang cho duyet hoac dang muon tai lieu nay.',
                ], 409);
            }

            $borrowData = [
                'document_id' => $document->id,
                'user_id' => $user->id,
                'requested_at' => now(),
                'status' => 'pending',
            ];

            // Neu khong can Admin duyet thi cho muon ngay
            if (!$document->requires_borrow_approval) {

                $approvedAt = now();

                $borrowData['status'] = 'borrowed';
                $borrowData['approved_at'] = $approvedAt;

                if ($document->loan_duration_days) {
                    $borrowData['due_date'] = $approvedAt
                        ->copy()
                        ->addDays($document->loan_duration_days)
                        ->toDateString();
                }

                // Tru so luong tai lieu
                $document->available_quantity -= 1;
                $document->save();
            }

            // Tao yeu cau muon
            $borrowRequest = BorrowRequest::create($borrowData);

                // Ghi nhật ký hoạt động mượn tài liệu
ActivityLogger::log(
    $user->id,
    $borrowRequest->status === 'pending'
        ? 'borrow_requested'
        : 'borrow_approved',
    $borrowRequest->status === 'pending'
        ? 'Gửi yêu cầu mượn tài liệu: ' . $document->title
        : 'Mượn tài liệu thành công: ' . $document->title
);

            // Neu can Admin duyet: thong bao cho nguoi dang tai lieu
            if ($borrowRequest->status === 'pending') {

                AppNotification::create([
                    'user_id' => $document->user_id,
                    'document_id' => $document->id,
                    'borrow_request_id' => $borrowRequest->id,
                    'type' => 'borrow_request',
                    'message' => $user->name . ' da gui yeu cau muon tai lieu: '
                        . $document->title,
                    'is_read' => false,
                ]);

                $message = 'Da gui yeu cau muon. Vui long cho duyet.';
            } else {

                // Neu muon ngay: thong bao cho nguoi muon
                AppNotification::create([
                    'user_id' => $user->id,
                    'document_id' => $document->id,
                    'borrow_request_id' => $borrowRequest->id,
                    'type' => 'borrow_approved',
                    'message' => 'Ban da muon thanh cong tai lieu: '
                        . $document->title,
                    'is_read' => false,
                ]);

                $message = 'Muon tai lieu thanh cong.';
            }

            return response()->json([
                'success' => true,
                'message' => $message,
                'borrow_request' => $borrowRequest->load('document'),
            ], 201);
        });
    }

    // Xem danh sach yeu cau muon cua chinh minh
    
// Xem danh sách yêu cầu mượn của chính mình
public function index(Request $request)
{
    $query = BorrowRequest::with('document')
        ->where('user_id', $request->user()->id);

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

}
