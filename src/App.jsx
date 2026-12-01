import { useEffect, useState } from 'react'
import './App.css'

const dateFormat = new Intl.DateTimeFormat('ja-JP', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

// className は、カードのカテゴリー表示の色分けに使う
const CATEGORIES = [
  { name: '仕事', className: 'work' },
  { name: '個人', className: 'private' },
  { name: 'アイデア', className: 'idea' },
]
const ALL = 'すべて'
const STORAGE_KEY = 'memo-app:memos'

// 保存済みのメモを読み込む。読めないデータがあっても、画面は表示できるようにする
const loadMemos = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!Array.isArray(saved)) return []

    return (
      saved
        .filter((memo) => memo?.id && typeof memo.text === 'string')
        // 日時は文字列で保存されているので、Date に戻す
        .map((memo) => ({
          ...memo,
          category: CATEGORIES.some(({ name }) => name === memo.category)
            ? memo.category
            : CATEGORIES[0].name,
          createdAt: new Date(memo.createdAt),
        }))
        .filter((memo) => !Number.isNaN(memo.createdAt.getTime()))
    )
  } catch {
    return []
  }
}

function App() {
  const [text, setText] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0].name)
  const [filter, setFilter] = useState(ALL)
  // ページを開いた時に、保存済みのメモを読み込む
  const [memos, setMemos] = useState(loadMemos)
  // 編集中のメモ（null はどれも編集していない状態）
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')
  const [editCategory, setEditCategory] = useState(CATEGORIES[0].name)

  // メモの追加・編集・削除のたびに保存する
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memos))
    } catch (error) {
      console.error('メモを保存できませんでした', error)
    }
  }, [memos])

  const addMemo = (event) => {
    event.preventDefault()
    const body = text.trim()
    if (!body) return

    // 作成日時は、追加した時点のものを保持する
    const memo = { id: crypto.randomUUID(), text: body, category, createdAt: new Date() }
    // 新しいメモを一覧の上に置く
    setMemos((prev) => [memo, ...prev])
    setText('')
    // 絞り込み中に別のカテゴリーで追加した場合も、追加したメモが見えるようにする
    if (filter !== ALL) setFilter(category)
  }

  const changeFilter = (name) => {
    setFilter(name)
    // 絞り込んだカテゴリーを、追加フォームの選択にも反映する
    if (name !== ALL) setCategory(name)
    // 編集中のカードが隠れることがあるので、編集は取り消す
    cancelEdit()
  }

  const startEdit = (memo) => {
    setEditingId(memo.id)
    setEditText(memo.text)
    setEditCategory(memo.category)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditText('')
  }

  const saveEdit = (event) => {
    event.preventDefault()
    const body = editText.trim()
    // 空にした場合は保存せず、編集を続ける
    if (!body) return

    setMemos((prev) =>
      prev.map((memo) =>
        memo.id === editingId ? { ...memo, text: body, category: editCategory } : memo,
      ),
    )
    // 絞り込み中にカテゴリーを変えた場合も、保存したメモが見えるようにする
    if (filter !== ALL && editCategory !== filter) {
      setFilter(editCategory)
      setCategory(editCategory)
    }
    cancelEdit()
  }

  const deleteMemo = (id) => {
    setMemos((prev) => prev.filter((memo) => memo.id !== id))
    if (id === editingId) cancelEdit()
  }

  const handleEditKeyDown = (event) => {
    // 日本語の変換中の Esc は、変換の取り消しに使う
    if (event.key === 'Escape' && !event.nativeEvent.isComposing) cancelEdit()
  }

  const visibleMemos = filter === ALL ? memos : memos.filter((memo) => memo.category === filter)

  return (
    <main className="app">
      <h1>メモアプリ</h1>

      <form className="memo-form" onSubmit={addMemo}>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="カテゴリー"
        >
          {CATEGORIES.map(({ name }) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="メモを入力…"
          aria-label="メモ"
        />
        <button type="submit">追加</button>
      </form>

      <div className="memo-filters" role="group" aria-label="カテゴリーで絞り込み">
        {[ALL, ...CATEGORIES.map(({ name }) => name)].map((name) => (
          <button
            type="button"
            key={name}
            className={filter === name ? 'memo-button primary' : 'memo-button'}
            aria-pressed={filter === name}
            onClick={() => changeFilter(name)}
          >
            {name}
            <span className="memo-count">
              {name === ALL ? memos.length : memos.filter((memo) => memo.category === name).length}
            </span>
          </button>
        ))}
      </div>

      {visibleMemos.length === 0 ? (
        <p className="memo-empty">
          {memos.length === 0 ? 'まだメモはありません' : `「${filter}」のメモはありません`}
        </p>
      ) : (
        <ul className="memo-list">
          {visibleMemos.map((memo) => (
            <li className="memo-card" key={memo.id}>
              {memo.id === editingId ? (
                <form className="memo-edit" onSubmit={saveEdit} onKeyDown={handleEditKeyDown}>
                  <div className="memo-edit-categories" role="group" aria-label="カテゴリーを変更">
                    {CATEGORIES.map(({ name }) => (
                      <button
                        type="button"
                        key={name}
                        className={editCategory === name ? 'memo-button primary' : 'memo-button'}
                        aria-pressed={editCategory === name}
                        onClick={() => setEditCategory(name)}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={editText}
                    onChange={(event) => setEditText(event.target.value)}
                    aria-label="メモを編集"
                    autoFocus
                  />
                  <div className="memo-actions">
                    <button type="submit" className="memo-button primary">
                      保存
                    </button>
                    <button type="button" className="memo-button" onClick={cancelEdit}>
                      キャンセル
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <span
                    className={`memo-category ${CATEGORIES.find(({ name }) => name === memo.category).className}`}
                  >
                    {memo.category}
                  </span>
                  <p className="memo-text">{memo.text}</p>
                  <div className="memo-footer">
                    <time className="memo-date" dateTime={memo.createdAt.toISOString()}>
                      {dateFormat.format(memo.createdAt)}
                    </time>
                    <div className="memo-actions">
                      <button type="button" className="memo-button" onClick={() => startEdit(memo)}>
                        編集
                      </button>
                      <button
                        type="button"
                        className="memo-button danger"
                        onClick={() => deleteMemo(memo.id)}
                      >
                        削除
                      </button>
                    </div>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
