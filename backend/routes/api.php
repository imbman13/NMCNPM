<?php

use App\Http\Controllers\Api\Admin\ActivityLogController;
use App\Http\Controllers\Api\Admin\StatisticsController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\Admin\BorrowRequestController as AdminBorrowRequestController;
use App\Http\Controllers\Api\BorrowRequestController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\Admin\DocumentController as AdminDocumentController;
use App\Http\Controllers\Api\DocumentController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\Admin\MajorController;
use App\Http\Controllers\Api\Admin\SubjectController;

// API kiểm tra kết nối
Route::get('/test', function () {
    return response()->json([
        'success' => true,
        'message' => 'Ket noi ReactJS va Laravel thanh cong!',
        'application' => 'HCMUE EduExchange'
    ]);
});
// API thống kê cho Dashboard
Route::get('/dashboard/statistics', [
    StatisticsController::class,
    'dashboard'
]);

// API lấy thông tin người dùng
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// API quản trị: chỉ Admin được phép truy cập
Route::middleware(['auth:sanctum', 'admin'])
    ->prefix('admin')
    ->group(function () {

    // Quản ly nhat ky hoat dong
Route::get('/activity-logs', [
    ActivityLogController::class,
    'index'
]);

        // Quản lý ngành học
        Route::apiResource('majors', MajorController::class);

        // Quản lý môn học
        Route::apiResource('subjects', SubjectController::class);

        // Thong ke danh cho Admin
Route::get('/statistics', [
    StatisticsController::class,
    'index'
]);

// Quản lý và duyệt tài liệu
Route::get('/documents', [AdminDocumentController::class, 'index']);
Route::get('/documents/{document}', [AdminDocumentController::class, 'show']);

Route::get('/manage-documents', [
    AdminDocumentController::class,
    'manageIndex'
]);

Route::put('/documents/{document}', [
    AdminDocumentController::class,
    'update'
]);

Route::delete('/documents/{document}', [
    AdminDocumentController::class,
    'destroy'
]);

Route::patch('/documents/{document}/approve', [
    AdminDocumentController::class,
    'approve'
]);

Route::patch('/documents/{document}/reject', [
    AdminDocumentController::class,
    'reject'
]);
        // Quản lý yêu cầu mượn tài liệu
        Route::get('/borrow-requests', [
            AdminBorrowRequestController::class,
            'index'
        ]);

        Route::patch('/borrow-requests/{id}/approve', [
            AdminBorrowRequestController::class,
            'approve'
        ]);

        Route::patch('/borrow-requests/{id}/reject', [
            AdminBorrowRequestController::class,
            'reject'
        ]);

        Route::patch('/borrow-requests/{id}/return', [
            AdminBorrowRequestController::class,
            'returnItem'
        ]);

        // Quản lý tài khoản người dùng
        Route::get('/users', [AdminUserController::class, 'index']);
        Route::post('/users', [AdminUserController::class, 'store']);
        Route::get('/users/{id}', [AdminUserController::class, 'show']);
        Route::put('/users/{id}', [AdminUserController::class, 'update']);
        Route::delete('/users/{id}', [AdminUserController::class,'destroy']);

        Route::patch('/users/{id}/role', [
            AdminUserController::class,
            'updateRole'
        ]);

        Route::patch('/users/{id}/block', [
            AdminUserController::class,
            'block'
        ]);

        Route::patch('/users/{id}/unblock', [
            AdminUserController::class,
            'unblock'
        ]);
    });

    // API xem danh sách ngành học và môn học
Route::middleware('auth:sanctum')->group(function () {

    Route::get('/majors', [
        MajorController::class,
        'index'
    ]);

    Route::get('/subjects', [
        SubjectController::class,
        'index'
    ]);

});
// API quản lý tài liệu
Route::middleware('auth:sanctum')->group(function () {

    // Lấy danh sách tài liệu do người dùng hiện tại đăng
    Route::get('/my-documents', [
        DocumentController::class,
        'myDocuments'
    ]);

    Route::get('/documents', [DocumentController::class, 'index']);
    Route::post('/documents', [DocumentController::class, 'store']);
    Route::get('/documents/{document}', [DocumentController::class, 'show']);
});

// Quản lý bình luận
// Quản lý bình luận - yêu cầu đăng nhập
Route::middleware('auth:sanctum')->group(function () {

    Route::get('/documents/{document}/comments', [
        CommentController::class,
        'index'
    ]);

    Route::post('/documents/{document}/comments', [
        CommentController::class,
        'store'
    ]);

    Route::get('/comments/{comment}', [
        CommentController::class,
        'show'
    ]);

    Route::put('/comments/{comment}', [
        CommentController::class,
        'update'
    ]);

    Route::delete('/comments/{comment}', [
        CommentController::class,
        'destroy'
    ]);

});
    // API thông báo dành cho người dùng đã đăng nhập
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/notifications', [NotificationController::class, 'index']);

    Route::patch('/notifications/{id}/read', [
        NotificationController::class,
        'markAsRead'
    ]);

    Route::patch('/notifications/read-all', [
        NotificationController::class,
        'markAllAsRead'
    ]);

    Route::get('/borrow-requests', [BorrowRequestController::class, 'index']);
Route::post('/borrow-requests', [BorrowRequestController::class, 'store']);
});

// API đăng nhập
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {

    // Quan ly ho so ca nhan
    Route::get('/profile', [ProfileController::class, 'show']);

    Route::put('/profile', [ProfileController::class, 'update']);

    Route::patch('/profile/password', [
        ProfileController::class,
        'changePassword'
    ]);

    // Dang xuat
    Route::post('/logout', [AuthController::class, 'logout']);
});
