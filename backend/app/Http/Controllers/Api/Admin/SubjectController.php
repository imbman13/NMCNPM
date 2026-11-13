<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SubjectController extends Controller
{
    // Danh sách và tìm kiếm môn học
    public function index(Request $request)
    {
        $query = Subject::query()->withCount('documents');

        if ($request->filled('q')) {
            $keyword = $request->q;

            $query->where(function ($q) use ($keyword) {
                $q->where('subject_code', 'like', "%{$keyword}%")
                  ->orWhere('subject_name', 'like', "%{$keyword}%");
            });
        }

        return response()->json($query->orderBy('subject_code')->paginate(10));
    }

    // Thêm môn học
    public function store(Request $request)
    {
        $validated = $request->validate([
            'subject_code' => ['required', 'string', 'max:20', 'unique:subjects,subject_code'],
            'subject_name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
        ]);

        $subject = Subject::create($validated);

        return response()->json([
            'message' => 'Thêm môn học thành công.',
            'data' => $subject,
        ], 201);
    }

    // Xem chi tiết môn học
    public function show(Subject $subject)
    {
        return response()->json([
            'data' => $subject->loadCount('documents'),
        ]);
    }

    // Cập nhật môn học
    public function update(Request $request, Subject $subject)
    {
        $validated = $request->validate([
            'subject_code' => [
                'required',
                'string',
                'max:20',
                Rule::unique('subjects', 'subject_code')->ignore($subject->id),
            ],
            'subject_name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
        ]);

        $subject->update($validated);

        return response()->json([
            'message' => 'Cập nhật môn học thành công.',
            'data' => $subject,
        ]);
    }

    // Xóa môn học
    public function destroy(Subject $subject)
    {
        if ($subject->documents()->exists()) {
            return response()->json([
                'message' => 'Không thể xóa môn học vì đang được sử dụng trong tài liệu.',
            ], 409);
        }

        $subject->delete();

        return response()->json([
            'message' => 'Xóa môn học thành công.',
        ]);
    }
}
