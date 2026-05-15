import { useEffect, useRef, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import {
  closeChat, toggleChat, addMessage,
  appendBotChunk, finishStreaming, setConnected, setWaiting,
} from '../../features/chat/chatSlice'
import { useMetrics } from '../../hooks/useMetrics'
import { VITE_API_URL } from '../../config'
import { MessageIcon, CloseIcon, SendIcon } from '../Icons/Icons'
import styles from './ChatModal.module.css'

const ChatModal = () => {
  const dispatch = useAppDispatch()
  const { track } = useMetrics()
  const isOpen = useAppSelector((s) => s.chat.isOpen)
  const messages = useAppSelector((s) => s.chat.messages)
  const isWaiting = useAppSelector((s) => s.chat.isWaiting)
  const [input, setInput] = useState('')
  const wsRef = useRef<WebSocket | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const wsBase = (VITE_API_URL || 'http://localhost:8000').replace('http', 'ws')
    const wsUrl = `${wsBase}/ws/chat/`
    const ws = new WebSocket(wsUrl)
    wsRef.current = ws
    ws.onopen = () => dispatch(setConnected(true))
    ws.onclose = () => { dispatch(setConnected(false)); dispatch(setWaiting(false)) }
    ws.onmessage = (e) => {
      const data = JSON.parse(e.data)
      if (data.type === 'start') {
        dispatch(addMessage({ id: data.id, role: 'bot', content: '', isStreaming: true }))
      } else if (data.type === 'chunk') {
        dispatch(appendBotChunk({ id: data.id, chunk: data.content }))
      } else if (data.type === 'end') {
        dispatch(finishStreaming(data.id))
      }
    }
    setTimeout(() => inputRef.current?.focus(), 100)
    return () => { ws.close(); wsRef.current = null }
  }, [isOpen, dispatch])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    const text = input.trim()
    if (!text || !wsRef.current) return
    const id = crypto.randomUUID()
    dispatch(addMessage({ id, role: 'user', content: text }))
    dispatch(setWaiting(true))
    wsRef.current.send(JSON.stringify({ type: 'message', content: text }))
    track('bot_message_sent', { value: text.length })
    setInput('')
  }

  return (
    <>
      <button
        className={styles.fab}
        onClick={() => dispatch(toggleChat())}
        aria-label="Открыть чат с ИИ"
      >
        {isOpen ? <CloseIcon size={22} /> : <MessageIcon size={22} />}
      </button>

      {isOpen && (
        <div className={styles.panel}>
          <div className={styles.header}>
            <div className={styles.headerInfo}>
              <div className={styles.avatar}>
                <MessageIcon size={15} />
              </div>
              <div>
                <p className={styles.headerTitle}>ИИ-ассистент</p>
                <p className={styles.headerSub}>CineFind AI</p>
              </div>
            </div>
            <button className={styles.closeBtn} onClick={() => dispatch(closeChat())}>
              <CloseIcon size={16} />
            </button>
          </div>

          <div className={styles.messages}>
            {messages.length === 0 && (
              <div className={styles.empty}>
                <MessageIcon size={32} />
                <p>Спросите о любом фильме</p>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={`${styles.msg} ${styles[m.role]}`}>
                {m.content}
                {m.isStreaming && <span className={styles.cursor} />}
              </div>
            ))}
            {isWaiting && (
              <div className={`${styles.msg} ${styles.bot} ${styles.typing}`}>
                <span className={styles.dot} />
                <span className={styles.dot} />
                <span className={styles.dot} />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className={styles.inputRow}>
            <input
              ref={inputRef}
              className={styles.input}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Сообщение..."
            />
            <button
              className={styles.sendBtn}
              onClick={handleSend}
              disabled={!input.trim()}
              aria-label="Отправить"
            >
              <SendIcon size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default ChatModal
