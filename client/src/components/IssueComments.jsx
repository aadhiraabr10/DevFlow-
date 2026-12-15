import { useCallback, useEffect, useState } from 'react';
import TextInput from './TextInput';
import Button from './Button';
import { addComment, getComments } from '../services/commentService';
import { formatDate, getApiErrorMessage } from '../utils/projectUtils';
import { getUserDisplayName } from '../utils/issueUtils';
import styles from './IssueComments.module.css';

function formatTimestamp(value) {
  if (!value) {
    return '—';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return `${formatDate(value, '—')} · ${date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  })}`;
}

export default function IssueComments({ issueId, canComment = true }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [content, setContent] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadComments = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await getComments(issueId);
      setComments(response.comments || []);
    } catch (fetchError) {
      setError(
        getApiErrorMessage(
          fetchError,
          'Unable to load comments. Please try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, [issueId]);

  useEffect(() => {
    if (issueId) {
      loadComments();
    }
  }, [issueId, loadComments]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setFormSuccess('');
    setFieldError('');

    if (!content.trim()) {
      setFieldError('Comment cannot be empty');
      return;
    }

    setSubmitting(true);
    try {
      const response = await addComment(issueId, content.trim());

      if (response.comment) {
        setComments((current) => [...current, response.comment]);
      } else {
        await loadComments();
      }

      setContent('');
      setFormSuccess(response.message || 'Comment added successfully.');
    } catch (submitError) {
      setFormError(
        getApiErrorMessage(
          submitError,
          'Unable to add your comment. Please try again.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className={styles.section} aria-label="Comments">
      <div className={styles.header}>
        <h2 className={styles.title}>Comments</h2>
        {!loading && !error && (
          <span className={styles.countChip}>{comments.length}</span>
        )}
      </div>

      {loading ? (
        <div className={styles.loadingState} role="status" aria-live="polite">
          <div className={styles.spinner} aria-hidden="true" />
          <p className={styles.loadingText}>Loading comments…</p>
        </div>
      ) : error ? (
        <div className={styles.errorState} role="alert">
          <p className={styles.errorTitle}>Couldn&apos;t load comments</p>
          <p className={styles.errorText}>{error}</p>
          <button
            type="button"
            onClick={loadComments}
            className={styles.retryButton}
          >
            Retry
          </button>
        </div>
      ) : comments.length === 0 ? (
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>No comments yet</p>
          <p className={styles.emptyText}>
            Be the first to comment on this issue.
          </p>
        </div>
      ) : (
        <ul className={styles.commentList}>
          {comments.map((comment) => (
            <li key={comment._id} className={styles.commentItem}>
              <div className={styles.commentHeader}>
                <span className={styles.authorName}>
                  {getUserDisplayName(comment.author, 'Unknown user')}
                </span>
                <span className={styles.timestamp}>
                  {formatTimestamp(comment.createdAt)}
                </span>
              </div>
              <p className={styles.commentContent}>{comment.content}</p>
            </li>
          ))}
        </ul>
      )}

      {canComment && !loading && !error && (
        <div className={styles.formWrap}>
          {formError && (
            <div className={styles.errorBanner} role="alert">
              {formError}
            </div>
          )}
          {formSuccess && (
            <div className={styles.successBanner} role="status">
              {formSuccess}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <TextInput
              label="Add a comment"
              name="newComment"
              placeholder="Write a comment..."
              value={content}
              onChange={(event) => {
                setContent(event.target.value);
                if (fieldError) {
                  setFieldError('');
                }
              }}
              error={fieldError}
              disabled={submitting}
              multiline
              rows={3}
            />

            <Button type="submit" loading={submitting}>
              Add comment
            </Button>
          </form>
        </div>
      )}
    </section>
  );
}
