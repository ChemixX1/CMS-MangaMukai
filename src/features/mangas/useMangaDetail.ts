import { useEffect, useState } from 'react'
import { fetchChapters, fetchCommentCount, fetchManga, type Chapter, type MangaDetail } from '@/services/mangaApi'

interface DetailResult {
  id: number | null
  manga: MangaDetail | null
  chapters: Chapter[]
  error: string | null
}

interface CommentsResult {
  id: number | null
  count: number | null
}

/** Carga en paralelo la ficha de la serie y su lista de capítulos; después, el total de comentarios. */
export function useMangaDetail(id: number) {
  const [result, setResult] = useState<DetailResult>({ id: null, manga: null, chapters: [], error: null })
  const [comments, setComments] = useState<CommentsResult>({ id: null, count: null })

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    const load = async () => {
      let chapters: Chapter[]
      try {
        const [manga, loaded] = await Promise.all([fetchManga(id, signal), fetchChapters(id, signal)])
        chapters = loaded
        setResult({ id, manga, chapters, error: null })
      } catch (err: unknown) {
        if (signal.aborted) return
        const error = err instanceof Error ? err.message : 'No se pudo cargar la serie'
        setResult({ id, manga: null, chapters: [], error })
        return
      }

      // Los comentarios se cuentan aparte: si fallan, la ficha sigue siendo válida.
      try {
        const count = await fetchCommentCount(
          chapters.map((c) => c.id),
          signal,
        )
        setComments({ id, count })
      } catch {
        if (!signal.aborted) setComments({ id, count: null })
      }
    }

    void load()
    return () => controller.abort()
  }, [id])

  const loading = result.id !== id
  return {
    manga: loading ? null : result.manga,
    chapters: loading ? [] : result.chapters,
    error: loading ? null : result.error,
    /** null mientras carga o si la API de comentarios falla. */
    commentCount: comments.id === id ? comments.count : null,
    loading,
  }
}
