<?php

namespace App\Http\Controllers\Api\Admin;

use App\Helpers\ActivityLogger;
use App\Http\Controllers\Controller;
use App\Models\Document;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class DocumentController extends Controller
{
    // Lấy danh sách tài liệu chờ duyệt
    public function index()
    {
        $documents = Document::with([
            'user:id,name,mssv',
            'majors:id,major_code,major_name',
            'subjects:id,subject_code,subject_name',
        ])
            ->where('status', 'pending')
            ->latest()
            ->paginate(10);

        return response()->json($documents);
    }
    // Lấy danh sách tất cả tài liệu dành cho trang quản lý
public function manageIndex(Request $request)
{
    $query = Document::with([
        'user:id,name,mssv',
        'majors:id,major_code,major_name',
        'subjects:id,subject_code,subject_name',
    ]);

    // Tìm kiếm theo mã tài liệu, tên tài liệu hoặc tác giả
    if ($request->filled('search')) {
        $search = $request->search;

        $query->where(function ($q) use ($search) {
            $q->where('document_code', 'like', "%{$search}%")
                ->orWhere('title', 'like', "%{$search}%")
                ->orWhere('author', 'like', "%{$search}%");
        });
    }

    // Lọc theo trạng thái
    if ($request->filled('status')) {
        $query->where('status', $request->status);
    }

    $documents = $query->latest()->paginate(10);

    return response()->json($documents);
}
    // Xem chi tiết tài liệu cần duyệt
    public function show(Document $document)
    {
        return response()->json([
            'data' => $document->load([
                'user:id,name,mssv',
                'majors',
                'subjects',
            ]),
        ]);
    }


// Duyệt tài liệu
public function approve(Request $request, Document $document)
{
    $updated = DB::transaction(function () use ($request, $document) {
        $lockedDocument = Document::where('id', $document->id)
            ->lockForUpdate()
            ->firstOrFail();

        if ($lockedDocument->status !== 'pending') {
            return false;
        }

        // Cập nhật trạng thái tài liệu
        $lockedDocument->update([
            'status' => 'approved',
            'approved_by' => $request->user()->id,
            'approved_at' => now(),
        ]);

        // Tạo thông báo cho người đăng
        DB::table('app_notifications')->insert([
            'user_id' => $lockedDocument->user_id,
            'document_id' => $lockedDocument->id,
            'borrow_request_id' => null,
            'type' => 'document_approved',
            'message' => 'Tài liệu "' . $lockedDocument->title . '" của bạn đã được duyệt.',
            'is_read' => false,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return true;
    });

    if (!$updated) {
        return response()->json([
            'message' => 'Tài liệu này đã được xử lý trước đó.',
        ], 409);
    }

        // Ghi nhật ký duyệt tài liệu
    ActivityLogger::log(
        $request->user()->id,
        'document_approved',
        'Duyệt tài liệu: ' . $document->document_code
            . ' - ' . $document->title
    );

    return response()->json([
        'message' => 'Duyệt tài liệu thành công.',
        'data' => $document->fresh()->load([
            'user:id,name,mssv',
            'majors',
            'subjects',
        ]),
    ]);
}

// Cập nhật tài liệu
public function update(Request $request, Document $document)
{
    $validated = $request->validate([
        'title' => ['sometimes', 'required', 'string', 'max:50'],
        'author' => ['sometimes', 'required', 'string', 'max:255'],

        'file' => [
            'nullable',
            'file',
            'mimes:pdf,doc,docx,jpg,jpeg,png,gif,webp,mp4,mov',
            'max:102400',
        ],

        'external_url' => ['sometimes', 'nullable', 'url', 'max:2048'],
        'description' => ['sometimes', 'nullable', 'string', 'max:1000'],
        'total_quantity' => ['sometimes', 'integer', 'min:1'],

        'loan_duration_days' => [
            'sometimes',
            'integer',
            'min:1',
            'max:365',
        ],

        'requires_borrow_approval' => ['sometimes', 'boolean'],

        'major_ids' => ['sometimes', 'array'],
        'major_ids.*' => ['integer', 'distinct', 'exists:majors,id'],

        'subject_ids' => ['sometimes', 'array'],
        'subject_ids.*' => ['integer', 'distinct', 'exists:subjects,id'],
    ]);

    $physicalTypes = [
        'physical_document',
        'low_value_equipment',
        'high_value_equipment',
        'school_equipment',
    ];

    if (
        $document->resource_type === 'link'
        && empty($validated['external_url'] ?? $document->external_url)
    ) {
        return response()->json([
            'message' => 'Vui lòng cung cấp đường dẫn tài liệu.',
        ], 422);
    }

    // Kiểm tra số lượng đang được mượn
    if (
        in_array($document->resource_type, $physicalTypes)
        && isset($validated['total_quantity'])
    ) {
        $borrowedQuantity =
            $document->total_quantity - $document->available_quantity;

        if ($validated['total_quantity'] < $borrowedQuantity) {
            return response()->json([
                'message' => 'Số lượng mới không được nhỏ hơn số lượng tài liệu đang được mượn.',
            ], 422);
        }
    }

    $oldFilePath = $document->file_path;
    $newFilePath = null;

    try {
        if ($request->hasFile('file')) {
            $newFilePath = $request->file('file')
                ->store('documents', 'public');
        }

        DB::transaction(function () use (
            $document,
            $validated,
            $newFilePath,
            $physicalTypes
        ) {
            $updateData = [];

            $fields = [
                'title',
                'author',
                'external_url',
                'description',
                'requires_borrow_approval',
            ];

            foreach ($fields as $field) {
                if (array_key_exists($field, $validated)) {
                    $updateData[$field] = $validated[$field];
                }
            }

            if ($newFilePath) {
                $updateData['file_path'] = $newFilePath;
            }

            if (
                in_array($document->resource_type, $physicalTypes)
                && isset($validated['total_quantity'])
            ) {
                $borrowedQuantity =
                    $document->total_quantity - $document->available_quantity;

                $updateData['total_quantity'] =
                    $validated['total_quantity'];

                $updateData['available_quantity'] =
                    $validated['total_quantity'] - $borrowedQuantity;
            }

            if (
                in_array($document->resource_type, $physicalTypes)
                && isset($validated['loan_duration_days'])
            ) {
                $updateData['loan_duration_days'] =
                    $validated['loan_duration_days'];
            }

            $document->update($updateData);

            if (array_key_exists('major_ids', $validated)) {
                $document->majors()->sync($validated['major_ids']);
            }

            if (array_key_exists('subject_ids', $validated)) {
                $document->subjects()->sync($validated['subject_ids']);
            }
        });
        
        ActivityLogger::log(
            auth()->id(),
            'document_updated',
            'Cập nhật tài liệu: ' . $document->document_code . ' - ' . $document->title
        );

        if ($newFilePath && $oldFilePath) {
            Storage::disk('public')->delete($oldFilePath);
        }

        return response()->json([
            'success' => true,
            'message' => 'Cập nhật tài liệu thành công.',
            'data' => $document->fresh()->load([
                'user:id,name,mssv',
                'majors',
                'subjects',
            ]),
        ]);

    } catch (\Throwable $e) {
        if ($newFilePath) {
            Storage::disk('public')->delete($newFilePath);
        }

        throw $e;
    }
}

// Từ chối tài liệu
public function reject(Request $request, Document $document)
{
    $updated = DB::transaction(function () use ($request, $document) {
        $lockedDocument = Document::where('id', $document->id)
            ->lockForUpdate()
            ->firstOrFail();

        if ($lockedDocument->status !== 'pending') {
            return false;
        }

        // Cập nhật trạng thái tài liệu
        $lockedDocument->update([
            'status' => 'rejected',
            'approved_by' => $request->user()->id,
            'approved_at' => now(),
        ]);

        // Tạo thông báo cho người đăng
        DB::table('app_notifications')->insert([
            'user_id' => $lockedDocument->user_id,
            'document_id' => $lockedDocument->id,
            'borrow_request_id' => null,
            'type' => 'document_rejected',
            'message' => 'Tài liệu "' . $lockedDocument->title . '" của bạn đã bị từ chối.',
            'is_read' => false,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return true;
    });

    if (!$updated) {
        return response()->json([
            'message' => 'Tài liệu này đã được xử lý trước đó.',
        ], 409);
    }

        // Ghi nhật ký từ chối tài liệu
    ActivityLogger::log(
        $request->user()->id,
        'document_rejected',
        'Từ chối tài liệu: ' . $document->document_code
            . ' - ' . $document->title
    );

    return response()->json([
        'message' => 'Từ chối tài liệu thành công.',
        'data' => $document->fresh()->load([
            'user:id,name,mssv',
            'majors',
            'subjects',
        ]),
    ]);
}

// Xóa tài liệu

// Xóa tài liệu
public function destroy(Document $document)
{
    $result = DB::transaction(function () use ($document) {
        $lockedDocument = Document::where('id', $document->id)
            ->lockForUpdate()
            ->firstOrFail();

        // Không xóa tài liệu đã có lịch sử mượn
        if ($lockedDocument->borrowRequests()->exists()) {
            return false;
        }

        $filePath = $lockedDocument->file_path;

        // Xóa tài liệu
        // Các bảng liên kết sẽ được xử lý theo khóa ngoại
        $lockedDocument->delete();

        return $filePath;
    });

    if ($result === false) {
        return response()->json([
            'success' => false,
            'message' => 'Không thể xóa tài liệu vì đã có lịch sử mượn.',
        ], 409);
    }

    // Xóa file sau khi xóa dữ liệu thành công
    if ($result) {
        Storage::disk('public')->delete($result);
    }

    // Ghi nhật ký hoạt động
    ActivityLogger::log(
        auth()->id(),
        'document_deleted',
        'Xóa tài liệu: ' . $document->document_code
            . ' - ' . $document->title
    );

    return response()->json([
        'success' => true,
        'message' => 'Xóa tài liệu thành công.',
    ]);
}


}
