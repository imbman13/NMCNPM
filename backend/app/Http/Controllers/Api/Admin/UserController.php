<?php

namespace App\Http\Controllers\Api\Admin;

use App\Helpers\ActivityLogger;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class UserController extends Controller
{
    // Danh sach tai khoan
    public function index(Request $request)
    {
        $query = User::query();

        // Tim kiem theo MSSV, ho ten hoac email
        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('mssv', 'like', "%{$search}%")
                    ->orWhere('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Loc theo vai tro
        if ($request->filled('role')) {
            $query->where('role', $request->role);
        }

        // Loc theo trang thai
        if ($request->filled('account_status')) {
            $query->where('account_status', $request->account_status);
        }

        $users = $query
            ->select([
                'id',
                'mssv',
                'name',
                'email',
                'role',
                'account_status',
                'date_of_birth',
                'school_name',
                'major_name',
                'phone',
                'created_at',
            ])
            ->latest()
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $users,
        ]);
    }

    // Tao tai khoan
    public function store(Request $request)
    {
        $validated = $request->validate([
            'mssv' => ['required', 'string', 'max:255', 'unique:users,mssv'],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', Rule::in(['student', 'teacher', 'admin'])],
            'date_of_birth' => ['nullable', 'date', 'before_or_equal:today'],
            'school_name' => ['nullable', 'string', 'max:255'],
            'major_name' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:20'],
        ]);

        $validated['account_status'] = 'active';

        $user = User::create($validated);

        // Ghi nhat ky tao tai khoan
        ActivityLogger::log(
            $request->user()->id,
            'user_created',
            'Tao tai khoan: ' . $user->mssv
                . ' - ' . $user->name
                . ' (Vai tro: ' . $user->role . ')'
        );

        return response()->json([
            'success' => true,
            'message' => 'Tao tai khoan thanh cong.',
            'data' => $user->only([
                'id',
                'mssv',
                'name',
                'email',
                'role',
                'account_status',
                'date_of_birth',
                'school_name',
                'major_name',
                'phone',
            ]),
        ], 201);
    }

    // Xem chi tiet tai khoan
    public function show(string $id)
    {
        $user = User::findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $user->only([
                'id',
                'mssv',
                'name',
                'email',
                'role',
                'account_status',
                'date_of_birth',
                'school_name',
                'major_name',
                'phone',
                'created_at',
            ]),
        ]);
    }

    // Cap nhat tai khoan
    public function update(Request $request, string $id)
    {
        $user = User::findOrFail($id);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],

            'email' => [
                'sometimes',
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],

            'date_of_birth' => [
                'sometimes',
                'nullable',
                'date',
                'before_or_equal:today',
            ],

            'school_name' => ['sometimes', 'nullable', 'string', 'max:255'],
            'major_name' => ['sometimes', 'nullable', 'string', 'max:255'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:20'],
        ]);

        $user->update($validated);

        // Ghi nhat ky cap nhat tai khoan
        ActivityLogger::log(
            $request->user()->id,
            'user_updated',
            'Cap nhat thong tin tai khoan: '
                . $user->mssv . ' - ' . $user->name
        );

        return response()->json([
            'success' => true,
            'message' => 'Cap nhat tai khoan thanh cong.',
            'data' => $user->fresh()->only([
                'id',
                'mssv',
                'name',
                'email',
                'role',
                'account_status',
                'date_of_birth',
                'school_name',
                'major_name',
                'phone',
            ]),
        ]);
    }

    // Thay doi vai tro
    public function updateRole(Request $request, string $id)
    {
        $user = User::findOrFail($id);

        $validated = $request->validate([
            'role' => ['required', Rule::in(['student', 'teacher', 'admin'])],
        ]);

        if ($user->id === $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Khong the tu thay doi vai tro cua tai khoan dang dang nhap.',
            ], 403);
        }

        $oldRole = $user->role;

        $user->update([
            'role' => $validated['role'],
        ]);

        // Ghi nhat ky thay doi vai tro
        ActivityLogger::log(
            $request->user()->id,
            'user_role_updated',
            'Thay doi vai tro tai khoan ' . $user->mssv
                . ' tu ' . $oldRole
                . ' thanh ' . $user->role
        );

        return response()->json([
            'success' => true,
            'message' => 'Cap nhat vai tro thanh cong.',
            'data' => $user->fresh()->only([
                'id',
                'mssv',
                'name',
                'role',
                'account_status',
            ]),
        ]);
    }

    // Khoa tai khoan
    public function block(Request $request, string $id)
    {
        $user = User::findOrFail($id);

        if ($user->id === $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Khong the tu khoa tai khoan dang dang nhap.',
            ], 403);
        }

        if ($user->account_status === 'blocked') {
            return response()->json([
                'success' => false,
                'message' => 'Tai khoan da bi khoa truoc do.',
            ], 409);
        }

        DB::transaction(function () use ($user) {
            $user->update([
                'account_status' => 'blocked',
            ]);

            // Thu hoi tat ca token cua tai khoan bi khoa
            $user->tokens()->delete();
        });

        // Ghi nhat ky khoa tai khoan
        ActivityLogger::log(
            $request->user()->id,
            'user_blocked',
            'Khoa tai khoan: ' . $user->mssv
                . ' - ' . $user->name
        );

        return response()->json([
            'success' => true,
            'message' => 'Khoa tai khoan thanh cong.',
        ]);
    }

    // Mo khoa tai khoan
    public function unblock(Request $request, string $id)
    {
        $user = User::findOrFail($id);

        if ($user->account_status === 'active') {
            return response()->json([
                'success' => false,
                'message' => 'Tai khoan dang hoat dong.',
            ], 409);
        }

        $user->update([
            'account_status' => 'active',
        ]);

        // Ghi nhat ky mo khoa tai khoan
        ActivityLogger::log(
            $request->user()->id,
            'user_unblocked',
            'Mo khoa tai khoan: ' . $user->mssv
                . ' - ' . $user->name
        );

        return response()->json([
            'success' => true,
            'message' => 'Mo khoa tai khoan thanh cong.',
        ]);
    }
    // Xoa tai khoan

public function destroy(Request $request, string $id)
{
    $user = User::findOrFail($id);

    // Khong cho phep tu xoa tai khoan dang dang nhap
    if ($user->id === $request->user()->id) {
        return response()->json([
            'success' => false,
            'message' => 'Khong the xoa tai khoan dang dang nhap.',
        ], 403);
    }

    // Kiem tra lich su yeu cau muon
    if ($user->borrowRequests()->exists()) {
        return response()->json([
            'success' => false,
            'message' => 'Khong the xoa tai khoan vi nguoi dung co lich su muon tai lieu. Ban co the khoa tai khoan nay.',
        ], 409);
    }

    // Kiem tra binh luan
    if ($user->comments()->exists()) {
        return response()->json([
            'success' => false,
            'message' => 'Khong the xoa tai khoan vi nguoi dung da co binh luan. Ban co the khoa tai khoan nay.',
        ], 409);
    }

    $mssv = $user->mssv;
    $name = $user->name;

    try {
        DB::transaction(function () use ($user) {
            $user->tokens()->delete();
            $user->delete();
        });
    } catch (\Illuminate\Database\QueryException $e) {
        return response()->json([
            'success' => false,
            'message' => 'Khong the xoa tai khoan vi van con du lieu lien quan trong he thong. Hay khoa tai khoan thay vi xoa.',
        ], 409);
    }

    ActivityLogger::log(
        $request->user()->id,
        'user_deleted',
        'Xoa tai khoan: ' . $mssv . ' - ' . $name
    );

    return response()->json([
        'success' => true,
        'message' => 'Xoa tai khoan thanh cong.',
    ]);
}

}
