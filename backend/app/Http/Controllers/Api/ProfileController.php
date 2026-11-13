<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Hash;

class ProfileController extends Controller
{
    // Xem thông tin cá nhân
    public function show(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'success' => true,
            'message' => 'Lấy thông tin cá nhân thành công.',
            'data' => $user->only([
                'id',
                'mssv',
                'name',
                'email',
                'date_of_birth',
                'school_name',
                'major_name',
                'phone',
                'role',
                'account_status',
            ]),
        ]);
    }

    // Cập nhật thông tin cá nhân
    public function update(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],

            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],

            'date_of_birth' => [
                'nullable',
                'date',
                'before_or_equal:today',
            ],

            'school_name' => ['nullable', 'string', 'max:255'],

            'major_name' => ['nullable', 'string', 'max:255'],

            'phone' => ['nullable', 'string', 'max:20'],
        ]);

        $user->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Cập nhật thông tin cá nhân thành công.',
            'data' => $user->fresh()->only([
                'id',
                'mssv',
                'name',
                'email',
                'date_of_birth',
                'school_name',
                'major_name',
                'phone',
                'role',
                'account_status',
            ]),
        ]);
    }

    // Đổi mật khẩu
    public function changePassword(Request $request)
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string'],

            'new_password' => [
                'required',
                'string',
                'min:8',
                'confirmed',
            ],
        ]);

        $user = $request->user();

        if (!Hash::check($validated['current_password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Mật khẩu hiện tại không chính xác.',
            ], 422);
        }

        $user->password = $validated['new_password'];
        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'Đổi mật khẩu thành công.',
        ]);
    }
}
