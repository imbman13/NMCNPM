<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AuthController extends Controller
{
    // Đăng nhập bằng MSSV và mật khẩu
    public function login(Request $request)
    {
        $validated = $request->validate([
            'mssv' => ['required', 'string'],
            'password' => ['required', 'string'],
        ], [
            'mssv.required' => 'Vui lòng nhập MSSV.',
            'password.required' => 'Vui lòng nhập mật khẩu.',
        ]);

        // Tìm tài khoản theo MSSV
        $user = User::where('mssv', $validated['mssv'])->first();

        // Kiểm tra tài khoản và mật khẩu
        if (!$user || !Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'MSSV hoặc mật khẩu không chính xác.',
            ], 401);
        }

        // Kiểm tra tài khoản có bị khóa không
        if ($user->account_status !== 'active') {
            return response()->json([
                'success' => false,
                'message' => 'Tài khoản của bạn đã bị khóa.',
            ], 403);
        }

        // Tạo token đăng nhập
        $token = $user->createToken('hcmue-edu-exchange')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Đăng nhập thành công.',
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'mssv' => $user->mssv,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'account_status' => $user->account_status,
            ],
        ], 200);
    }

    // Đăng xuất
    public function logout(Request $request)
    {
        // Xóa token hiện tại
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Đăng xuất thành công.',
        ]);
    }
}
