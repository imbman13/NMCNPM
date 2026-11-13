<?php

namespace App\Http\Controllers\Api;
use App\Helpers\ActivityLogger;
use App\Models\DocumentView;
use App\Http\Controllers\Controller;
use App\Models\Document;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class DocumentController extends Controller
{
    // Lay danh sach tai lieu da duoc duyet
    
public function index(Request $request)
{
    $query = Document::with([
        'user:id,name',
        'majors:id,major_code,major_name',
        'subjects:id,subject_code,subject_name',
    ])->where('status', 'approved');

// Tim kiem chung
if ($request->filled('q')) {
    $keyword = $request->q;

    $query->where(function ($q) use ($keyword) {
        $q->where('document_code', 'like', "%{$keyword}%")
            ->orWhere('title', 'like', "%{$keyword}%")
            ->orWhere('author', 'like', "%{$keyword}%")
            ->orWhereHas('user', function ($userQuery) use ($keyword) {
                $userQuery->where('name', 'like', "%{$keyword}%");
            })
            ->orWhereHas('majors', function ($majorQuery) use ($keyword) {
                $majorQuery->where('major_name', 'like', "%{$keyword}%");
            })
            ->orWhereHas('subjects', function ($subjectQuery) use ($keyword) {
                $subjectQuery->where('subject_name', 'like', "%{$keyword}%");
            });
    });
}
    // Tim rieng theo ma tai lieu
    if ($request->filled('document_code')) {
        $query->where(
            'document_code',
            'like',
            '%' . $request->document_code . '%'
        );
    }

    // Tim rieng theo tieu de
    if ($request->filled('title')) {
        $query->where(
            'title',
            'like',
            '%' . $request->title . '%'
        );
    }

    // Tim rieng theo tac gia
    if ($request->filled('author')) {
        $query->where(
            'author',
            'like',
            '%' . $request->author . '%'
        );
    }

    // Loc theo loai tai lieu
    if ($request->filled('resource_type')) {
        $query->where(
            'resource_type',
            $request->resource_type
        );
    }

    // Loc theo ngay dang cu the
    if ($request->filled('posted_date')) {
        $query->whereDate(
            'posted_at',
            $request->posted_date
        );
    }

    // Loc tu ngay
    if ($request->filled('posted_from')) {
        $query->whereDate(
            'posted_at',
            '>=',
            $request->posted_from
        );
    }

    // Loc den ngay
    if ($request->filled('posted_to')) {
        $query->whereDate(
            'posted_at',
            '<=',
            $request->posted_to
        );
    }

    // Loc theo nganh hoc
    if ($request->filled('major_id')) {
        $query->whereHas('majors', function ($q) use ($request) {
            $q->where('majors.id', $request->major_id);
        });
    }

    // Loc theo mon hoc
    if ($request->filled('subject_id')) {
        $query->whereHas('subjects', function ($q) use ($request) {
            $q->where('subjects.id', $request->subject_id);
        });
    }

    // Sap xep moi nhat va phan trang
    return response()->json(
        $query->latest('posted_at')->paginate(10)
    );
}


    // ÄÄƒng táº£i tÃ i liá»‡u
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:50'],
            'author' => ['nullable', 'string', 'max:255'],

            'resource_type' => [
                'required',
                Rule::in([
                    'link',
                    'pdf',
                    'word',
                    'image',
                    'video',
                    'physical_document',
                    'low_value_equipment',
                    'high_value_equipment',
                    'school_equipment',
                ]),
            ],

            'file' => [
                'nullable',
                'file',
                'mimes:pdf,doc,docx,jpg,jpeg,png,gif,webp,mp4,mov',
                'max:102400',
            ],

            'external_url' => ['nullable', 'url', 'max:2048'],
            'description' => ['nullable', 'string', 'max:1000'],

            'total_quantity' => ['nullable', 'integer', 'min:1'],

            'loan_duration_days' => [
                                'nullable',
                                'integer',
                                'min:1',
                                'max:365',
                                    ],

            'requires_borrow_approval' => [
                'required',
                'boolean',
            ],

            'major_ids' => ['nullable', 'array'],
            'major_ids.*' => ['integer', 'distinct', 'exists:majors,id'],

            'subject_ids' => ['nullable', 'array'],
            'subject_ids.*' => ['integer', 'distinct', 'exists:subjects,id'],
        ]);

        $user = $request->user();

        // Chá»‰ tÃ i khoáº£n Ä‘ang hoáº¡t Ä‘á»™ng má»›i Ä‘Æ°á»£c Ä‘Äƒng tÃ i liá»‡u
        if ($user->account_status !== 'active') {
            return response()->json([
                'message' => 'TÃ i khoáº£n cá»§a báº¡n hiá»‡n khÃ´ng hoáº¡t Ä‘á»™ng.',
            ], 403);
        }

        // Kiá»ƒm tra tÃ i liá»‡u trá»±c tuyáº¿n
        if ($validated['resource_type'] === 'link') {
            if (empty($validated['external_url'])) {
                return response()->json([
                    'message' => 'Vui lÃ²ng cung cáº¥p Ä‘Æ°á»ng dáº«n tÃ i liá»‡u.',
                ], 422);
            }
        }

        // Kiá»ƒm tra file Ä‘á»‘i vá»›i tÃ i liá»‡u Ä‘iá»‡n tá»­ khÃ´ng pháº£i Ä‘Æ°á»ng dáº«n
        $physicalTypes = [
            'physical_document',
            'low_value_equipment',
            'high_value_equipment',
            'school_equipment',
        ];

        if (
            !in_array($validated['resource_type'], $physicalTypes)
            && $validated['resource_type'] !== 'link'
            && !$request->hasFile('file')
            && empty($validated['external_url'])
        ) {
            return response()->json([
                'message' => 'Vui lÃ²ng táº£i lÃªn file hoáº·c cung cáº¥p Ä‘Æ°á»ng dáº«n tÃ i liá»‡u.',
            ], 422);
        }

                // TÃ i liá»‡u váº­t lÃ½ pháº£i cÃ³ sá»‘ lÆ°á»£ng
        if (
            in_array($validated['resource_type'], $physicalTypes)
            && empty($validated['total_quantity'])
        ) {
            return response()->json([
                'message' => 'Vui lÃ²ng nháº­p sá»‘ lÆ°á»£ng tÃ i liá»‡u hoáº·c thiáº¿t bá»‹.',
            ], 422);
        }

        // TÃ i liá»‡u váº­t lÃ½ pháº£i cÃ³ thá»i háº¡n mÆ°á»£n
        if (
            in_array($validated['resource_type'], $physicalTypes)
            && empty($validated['loan_duration_days'])
        ) {
            return response()->json([
                'message' => 'Vui lÃ²ng chá»n thá»i háº¡n mÆ°á»£n tá»« 1 Ä‘áº¿n 365 ngÃ y.',
            ], 422);
        }

        $filePath = null;

       try {
    if ($request->hasFile('file')) {
        $filePath = $request->file('file')
            ->store('documents', 'public');
    }

    $document = DB::transaction(function () use (
        $validated,
        $user,
        $filePath,
        $physicalTypes
    ) {
        // Tá»± Ä‘á»™ng sinh mÃ£ tÃ i liá»‡u
        $date = now()->format('Ymd');
        $prefix = "DOC-{$date}-";

        $lastCode = Document::where(
            'document_code',
            'like',
            $prefix . '%'
        )
            ->lockForUpdate()
            ->orderByDesc('document_code')
            ->value('document_code');

        $number = 1;

        if ($lastCode) {
            $number = (int) substr($lastCode, -4) + 1;
        }

        $documentCode = $prefix . str_pad(
            $number,
            4,
            '0',
            STR_PAD_LEFT
        );

        // Sinh viÃªn pháº£i chá» duyá»‡t
        // Giáº£ng viÃªn vÃ  Admin Ä‘Æ°á»£c Ä‘Äƒng trá»±c tiáº¿p
        $status = $user->role === 'student'
            ? 'pending'
            : 'approved';

        $totalQuantity = $validated['total_quantity'] ?? null;

        $loanDurationDays = in_array(
            $validated['resource_type'],
            $physicalTypes
        )
            ? $validated['loan_duration_days']
            : null;

        $document = Document::create([
            'document_code' => $documentCode,
            'title' => $validated['title'],
           'author' => $validated['author'] ?? $user->mssv,
            'resource_type' => $validated['resource_type'],
            'file_path' => $filePath,
            'external_url' => $validated['external_url'] ?? null,
            'description' => $validated['description'] ?? null,
            'posted_at' => now(),
            'total_quantity' => $totalQuantity,
            'available_quantity' => $totalQuantity,
            'loan_duration_days' => $loanDurationDays,
            'requires_borrow_approval' =>
                $validated['requires_borrow_approval'],
            'status' => $status,
            'user_id' => $user->id,
            'approved_at' => $status === 'approved' ? now() : null,
        ]);

        // Gáº¯n cÃ¡c ngÃ nh há»c Ä‘Æ°á»£c chá»n
        $document->majors()->sync(
            $validated['major_ids'] ?? []
        );

        // Gáº¯n cÃ¡c mÃ´n há»c Ä‘Æ°á»£c chá»n
        $document->subjects()->sync(
            $validated['subject_ids'] ?? []
        );

        return $document;
    });

        // Ghi nháº­t kÃ½ hoáº¡t Ä‘á»™ng khi Ä‘Äƒng tÃ i liá»‡u thÃ nh cÃ´ng
    ActivityLogger::log(
        $user->id,
        'document_created',
        'ÄÄƒng tÃ i liá»‡u: ' . $document->title
    );

return response()->json([
    'message' => $document->status === 'pending'
        ? 'Đăng tài liệu thành công. Tài liệu đang chờ Admin duyệt.'
        : 'Đăng tài liệu thành công. Tài liệu đã được đăng và có thể hiển thị.',
    'data' => $document->load([
        'majors',
        'subjects',
        'user:id,name',
    ]),
], 201);

} catch (\Throwable $e) {
    // XÃ³a file náº¿u lÆ°u tÃ i liá»‡u tháº¥t báº¡i
    if ($filePath) {
        Storage::disk('public')->delete($filePath);
    }

    throw $e;
}

      
    }

    // Láº¥y danh sÃ¡ch tÃ i liá»‡u do ngÆ°á»i dÃ¹ng hiá»‡n táº¡i Ä‘Äƒng
public function myDocuments(Request $request)
{
    $query = Document::with([
        'user:id,name',
        'majors:id,major_code,major_name',
        'subjects:id,subject_code,subject_name'
    ])
    ->where('user_id', $request->user()->id);

    // TÃ¬m kiáº¿m theo mÃ£ tÃ i liá»‡u, tÃªn tÃ i liá»‡u hoáº·c tÃ¡c giáº£
    if ($request->filled('q')) {
        $keyword = $request->q;

        $query->where(function ($q) use ($keyword) {
            $q->where('document_code', 'like', "%{$keyword}%")
                ->orWhere('title', 'like', "%{$keyword}%")
                ->orWhere('author', 'like', "%{$keyword}%");
        });
    }

    // Lá»c theo tráº¡ng thÃ¡i tÃ i liá»‡u
    if ($request->filled('status')) {
        $query->where('status', $request->status);
    }

    // Lá»c theo loáº¡i tÃ i liá»‡u
    if ($request->filled('resource_type')) {
        $query->where('resource_type', $request->resource_type);
    }

    // Sáº¯p xáº¿p tÃ i liá»‡u má»›i nháº¥t trÆ°á»›c
    $documents = $query
        ->orderByDesc('created_at')
        ->paginate(10);

    return response()->json([
        'success' => true,
        'message' => 'Lay danh sach tai lieu cua ban thanh cong',
        'data' => $documents
    ]);
}
    // Xem chi tiet tai lieu va ghi nhan luot truy cap
public function show(Request $request, Document $document)
{
    

    $user = $request->user();

    // Tai khoan bi khoa khong duoc xem tai lieu
    if (!$user || $user->account_status !== 'active') {
        return response()->json([
            'success' => false,
            'message' => 'Tai khoan khong hoat dong.',
        ], 403);
    }

    // Tai lieu chua duyet chi chu so huu hoac Admin duoc xem
    if (
        $document->status !== 'approved'
        && $user->id !== $document->user_id
        && $user->role !== 'admin'
    ) {
        return response()->json([
            'success' => false,
            'message' => 'Khong tim thay tai lieu.',
        ], 404);
    }

    // Ghi nhan luot xem tai lieu
    DocumentView::create([
        'document_id' => $document->id,
        'user_id' => $user->id,
        'viewed_at' => now(),
    ]);

    return response()->json([
        'success' => true,
        'data' => $document->load([
            'user:id,name',
            'majors',
            'subjects',
        ]),
    ]);
}
}

