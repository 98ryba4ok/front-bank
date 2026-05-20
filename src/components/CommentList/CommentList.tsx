import { useState } from 'react'
import { useGetMovieCommentsQuery, useAddCommentMutation } from '../../features/movies/moviesApi'
import { useAppSelector } from '../../app/hooks'
import { useMetrics } from '../../hooks/useMetrics'
import { useToast } from '../Toast/ToastProvider'
import styles from './CommentList.module.css'

interface Props {
  movieId: number
}

const CommentList = ({ movieId }: Props) => {
  const { data: comments = [], isLoading } = useGetMovieCommentsQuery(movieId)
  const [addComment, { isLoading: isSubmitting }] = useAddCommentMutation()
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated)
  const { track } = useMetrics()
  const { toast } = useToast()
  const [text, setText] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    await addComment({ movieId, text: text.trim() })
    track('comment_add', { movie_id: movieId })
    setText('')
    toast('Комментарий добавлен')
  }

  return (
    <div className={styles.root}>
      <h3 className={styles.heading}>Комментарии ({comments.length})</h3>
      {isLoading && (
        <ul className={styles.list}>
          {Array.from({ length: 3 }, (_, i) => (
            <li key={i} className={styles.skeletonItem}>
              <div className={styles.skeletonAuthor} />
              <div className={styles.skeletonLine} />
              <div className={`${styles.skeletonLine} ${styles.skeletonLineShort}`} />
            </li>
          ))}
        </ul>
      )}
      <ul className={styles.list}>
        {comments.map((c) => (
          <li key={c.id} className={styles.item}>
            <span className={styles.author}>{c.username}</span>
            <span className={styles.date}>{new Date(c.created_at).toLocaleDateString('ru-RU')}</span>
            <p className={styles.text}>{c.text}</p>
          </li>
        ))}
      </ul>
      {isAuthenticated && (
        <form onSubmit={handleSubmit} className={styles.form}>
          <textarea
            className={styles.textarea}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Написать комментарий..."
            rows={3}
          />
          <button type="submit" className={styles.submit} disabled={isSubmitting || !text.trim()}>
            Отправить
          </button>
        </form>
      )}
    </div>
  )
}

export default CommentList
