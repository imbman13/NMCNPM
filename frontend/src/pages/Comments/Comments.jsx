
import { useEffect, useState } from 'react';
import api from '../../api/axios';
import './Comments.css';

function Comments({ documentId, currentUser }) {
    const [comments, setComments] = useState([]);
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editingContent, setEditingContent] = useState('');

    // Lấy danh sách bình luận
    async function fetchComments() {
        try {
            setLoading(true);
            setError('');

            const response = await api.get(
                `/documents/${documentId}/comments`
            );

            const result = response.data;
            const list = Array.isArray(result.data)
                ? result.data
                : Array.isArray(result.data?.data)
                    ? result.data.data
                    : Array.isArray(result.comments)
                        ? result.comments
                        : [];

            setComments(list);
        } catch (err) {
            console.error('Lỗi tải bình luận:', err.response?.data || err);
            setError(
                err.response?.data?.message ||
                'Không thể tải danh sách bình luận.'
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (documentId) {
            fetchComments();
        }
    }, [documentId]);

    // Thêm bình luận
    async function handleSubmit(event) {
        event.preventDefault();

        if (!content.trim()) {
            alert('Vui lòng nhập nội dung bình luận.');
            return;
        }

        try {
            setSending(true);

            await api.post(`/documents/${documentId}/comments`, {
                content: content.trim(),
            });

            setContent('');
            await fetchComments();
        } catch (err) {
            console.error('Lỗi gửi bình luận:', err.response?.data || err);
            alert(
                err.response?.data?.message ||
                'Không thể gửi bình luận.'
            );
        } finally {
            setSending(false);
        }
    }

    // Kiểm tra bình luận có thuộc người dùng hiện tại không
    function isOwner(comment) {
        const commentUserId = comment.user_id || comment.user?.id;
        return Number(commentUserId) === Number(currentUser?.id);
    }

    // Bắt đầu sửa
    function handleEdit(comment) {
        setEditingId(comment.id);
        setEditingContent(comment.content || '');
    }

    // Lưu bình luận đã sửa
    async function handleUpdate(commentId) {
        if (!editingContent.trim()) {
            alert('Nội dung bình luận không được để trống.');
            return;
        }

        try {
            await api.put(`/comments/${commentId}`, {
                content: editingContent.trim(),
            });

            setEditingId(null);
            setEditingContent('');
            await fetchComments();
        } catch (err) {
            console.error('Lỗi sửa bình luận:', err.response?.data || err);
            alert(
                err.response?.data?.message ||
                'Không thể cập nhật bình luận.'
            );
        }
    }

    // Xóa bình luận
    async function handleDelete(commentId) {
        const confirmed = window.confirm(
            'Bạn có chắc chắn muốn xóa bình luận này không?'
        );

        if (!confirmed) return;

        try {
            await api.delete(`/comments/${commentId}`);
            await fetchComments();
        } catch (err) {
            console.error('Lỗi xóa bình luận:', err.response?.data || err);
            alert(
                err.response?.data?.message ||
                'Không thể xóa bình luận.'
            );
        }
    }

    // Định dạng thời gian
    function formatDate(date) {
        if (!date) return '';

        return new Date(date).toLocaleString('vi-VN');
    }

    return (
        <section className="comments-section">
            <h3>Bình luận ({comments.length})</h3>

            <form className="comment-form" onSubmit={handleSubmit}>
                <textarea
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    placeholder="Chia sẻ ý kiến hoặc đặt câu hỏi về tài liệu..."
                    rows="3"
                />

                <button type="submit" disabled={sending}>
                    {sending ? 'Đang gửi...' : 'Gửi bình luận'}
                </button>
            </form>

            {error && <p className="comments-error">{error}</p>}

            {loading ? (
                <p className="comments-loading">
                    Đang tải bình luận...
                </p>
            ) : comments.length === 0 ? (
                <p className="comments-empty">
                    Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
                </p>
            ) : (
                <div className="comments-list">
                    {comments.map((comment) => (
                        <div className="comment-item" key={comment.id}>
                            <div className="comment-header">
                                <strong>
                                    {comment.user?.name ||
                                        comment.user?.mssv ||
                                        'Người dùng'}
                                </strong>

                                <span>
                                    {formatDate(
                                        comment.created_at ||
                                        comment.updated_at
                                    )}
                                </span>
                            </div>

                            {editingId === comment.id ? (
                                <div className="comment-edit">
                                    <textarea
                                        value={editingContent}
                                        onChange={(event) =>
                                            setEditingContent(event.target.value)
                                        }
                                        rows="3"
                                    />

                                    <div className="comment-actions">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleUpdate(comment.id)
                                            }
                                        >
                                            Lưu
                                        </button>

                                        <button
                                            type="button"
                                            className="comment-cancel"
                                            onClick={() => {
                                                setEditingId(null);
                                                setEditingContent('');
                                            }}
                                        >
                                            Hủy
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <p className="comment-content">
                                        {comment.content}
                                    </p>

                                        {(isOwner(comment) || currentUser?.role === 'admin') && (
                                            <div className="comment-actions">

                                                {isOwner(comment) && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEdit(comment)}
                                                    >
                                                        Sửa
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    className="comment-delete"
                                                    onClick={() => handleDelete(comment.id)}
                                                >
                                                    Xóa
                                                </button>

                                            </div>
                                        )}
                                </>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}

export default Comments;