<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Major;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MajorController extends Controller
{
    // Danh sách và tìm kiếm ngành học
public function index(Request $request)
{
    $query = Major::query()->withCount('documents');

    if ($request->filled('q')) {
        $keyword = $request->q;

        $query->where(function ($q) use ($keyword) {
            $q->where('major_code', 'like', "%{$keyword}%")
              ->orWhere('major_name', 'like', "%{$keyword}%");
        });
    }

    return response()->json([
        'data' => $query->orderBy('major_code')->get(),
    ]);
}

    // Thêm ngành học
    public function store(Request $request)
    {
        $validated = $request->validate([
            'major_code' => ['required', 'string', 'max:20', 'unique:majors,major_code'],
            'major_name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
        ]);

        $major = Major::create($validated);

        return response()->json([
            'message' => 'Thêm ngành học thành công.',
            'data' => $major,
        ], 201);
    }

    // Xem chi tiết ngành học
    public function show(Major $major)
    {
        return response()->json([
            'data' => $major->loadCount('documents'),
        ]);
    }

    // Cập nhật ngành học
    // Cập nhật ngành học
public function update(Request $request, Major $major)
{
    $validated = $request->validate([
        'major_code' => [
            'sometimes',
            'required',
            'string',
            'max:20',
            Rule::unique('majors', 'major_code')->ignore($major->id),
        ],

        'major_name' => [
            'sometimes',
            'required',
            'string',
            'max:255',
        ],

        'description' => ['sometimes', 'nullable', 'string'],
    ]);

    $major->update($validated);

    return response()->json([
        'message' => 'Cập nhật ngành học thành công.',
        'data' => $major,
    ]);
}

    // Xóa ngành học
    public function destroy(Major $major)
    {
        if ($major->documents()->exists()) {
            return response()->json([
                'message' => 'Không thể xóa ngành học vì đang được sử dụng trong tài liệu.',
            ], 409);
        }

        $major->delete();

        return response()->json([
            'message' => 'Xóa ngành học thành công.',
        ]);
    }
}
