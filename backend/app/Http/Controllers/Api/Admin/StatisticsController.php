<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Document;
use App\Models\DocumentView;
use App\Models\BorrowRequest;
use Illuminate\Support\Facades\DB;

class StatisticsController extends Controller
{
    // Thong ke tong quan danh cho Admin
    public function index()
    {
        // 1. Tong so tai lieu
        $totalDocuments = Document::count();

        // 2. Thong ke tai lieu theo trang thai
        $documentsByStatus = Document::select(
            'status',
            DB::raw('COUNT(*) as total')
        )
            ->groupBy('status')
            ->get();

        $pendingDocuments = Document::where('status', 'pending')->count();
        $approvedDocuments = Document::where('status', 'approved')->count();
        $rejectedDocuments = Document::where('status', 'rejected')->count();

        // 3. Tong luot xem tai lieu
        $totalViews = DocumentView::count();

        // 4. 5 tai lieu moi dang gan day
        $recentDocuments = Document::with('user:id,name')
            ->latest('posted_at')
            ->take(5)
            ->get([
                'id',
                'document_code',
                'title',
                'author',
                'status',
                'posted_at',
                'user_id',
            ]);

        // 5. Thong ke tai khoan theo vai tro
        $usersByRole = User::select(
            'role',
            DB::raw('COUNT(*) as total')
        )
            ->groupBy('role')
            ->get();

        // 6. Thong ke yeu cau muon theo trang thai
        $borrowRequestsByStatus = BorrowRequest::select(
            'status',
            DB::raw('COUNT(*) as total')
        )
            ->groupBy('status')
            ->get();

        // 7. Thong ke tai lieu dang theo tung thang
        // Lay du lieu trong 12 thang gan nhat
        $documentsPerMonth = Document::select(
            DB::raw("DATE_FORMAT(posted_at, '%Y-%m') as month"),
            DB::raw('COUNT(*) as total')
        )
            ->whereNotNull('posted_at')
            ->where(
                'posted_at',
                '>=',
                now()->subMonths(11)->startOfMonth()
            )
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        // 8. Top 5 tai lieu co luot xem cao nhat
        $topViewedDocuments = Document::leftJoin(
            'document_views',
            'documents.id',
            '=',
            'document_views.document_id'
        )
            ->select(
                'documents.id',
                'documents.document_code',
                'documents.title',
                'documents.author',
                DB::raw('COUNT(document_views.id) as total_views')
            )
            ->groupBy(
                'documents.id',
                'documents.document_code',
                'documents.title',
                'documents.author'
            )
            ->orderByDesc('total_views')
            ->limit(5)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'total_documents' => $totalDocuments,
                'pending_documents' => $pendingDocuments,
                'approved_documents' => $approvedDocuments,
                'rejected_documents' => $rejectedDocuments,
                'total_views' => $totalViews,
                'documents_by_status' => $documentsByStatus,
                'recent_documents' => $recentDocuments,

                // Du lieu thong ke bo sung
                'total_users' => User::count(),
                'users_by_role' => $usersByRole,
                'borrow_requests_by_status' => $borrowRequestsByStatus,
                'documents_per_month' => $documentsPerMonth,
                'top_viewed_documents' => $topViewedDocuments,
            ],
        ]);
    }

    // Thong ke tong quan danh cho Dashboard nguoi dung
    public function dashboard()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'total_documents' => Document::where(
                    'status',
                    'approved'
                )->count(),

                'total_views' => DocumentView::count(),

                'total_users' => User::count(),
            ],
        ]);
    }
}
