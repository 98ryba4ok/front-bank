import chatReducer, {
  toggleChat, openChat, closeChat,
  addMessage, appendBotChunk, finishStreaming,
  setConnected, setWaiting, clearMessages,
} from './chatSlice'

const initialState = {
  messages: [],
  isOpen: false,
  isConnected: false,
  isWaiting: false,
}

describe('chatSlice', () => {
  it('начальное состояние корректное', () => {
    expect(chatReducer(undefined, { type: '@@INIT' })).toEqual(initialState)
  })

  it('toggleChat открывает и закрывает чат', () => {
    let state = chatReducer(initialState, toggleChat())
    expect(state.isOpen).toBe(true)
    state = chatReducer(state, toggleChat())
    expect(state.isOpen).toBe(false)
  })

  it('openChat открывает чат', () => {
    const state = chatReducer(initialState, openChat())
    expect(state.isOpen).toBe(true)
  })

  it('closeChat закрывает чат', () => {
    const state = chatReducer({ ...initialState, isOpen: true }, closeChat())
    expect(state.isOpen).toBe(false)
  })

  it('addMessage добавляет сообщение пользователя', () => {
    const state = chatReducer(initialState, addMessage({ id: '1', role: 'user', content: 'привет' }))
    expect(state.messages).toHaveLength(1)
    expect(state.messages[0].content).toBe('привет')
  })

  it('addMessage бота сбрасывает isWaiting', () => {
    const state = chatReducer(
      { ...initialState, isWaiting: true },
      addMessage({ id: '1', role: 'bot', content: '', isStreaming: true }),
    )
    expect(state.isWaiting).toBe(false)
  })

  it('addMessage пользователя не сбрасывает isWaiting', () => {
    const state = chatReducer(
      { ...initialState, isWaiting: true },
      addMessage({ id: '1', role: 'user', content: 'привет' }),
    )
    expect(state.isWaiting).toBe(true)
  })

  it('appendBotChunk добавляет чанк к сообщению', () => {
    const withMsg = chatReducer(initialState, addMessage({ id: '1', role: 'bot', content: 'При', isStreaming: true }))
    const state = chatReducer(withMsg, appendBotChunk({ id: '1', chunk: 'вет' }))
    expect(state.messages[0].content).toBe('Привет')
  })

  it('appendBotChunk игнорирует неизвестный id', () => {
    const withMsg = chatReducer(initialState, addMessage({ id: '1', role: 'bot', content: 'текст' }))
    const state = chatReducer(withMsg, appendBotChunk({ id: 'unknown', chunk: 'extra' }))
    expect(state.messages[0].content).toBe('текст')
  })

  it('finishStreaming завершает стриминг', () => {
    const withMsg = chatReducer(initialState, addMessage({ id: '1', role: 'bot', content: 'текст', isStreaming: true }))
    const state = chatReducer(withMsg, finishStreaming('1'))
    expect(state.messages[0].isStreaming).toBe(false)
  })

  it('setConnected устанавливает статус подключения', () => {
    const state = chatReducer(initialState, setConnected(true))
    expect(state.isConnected).toBe(true)
  })

  it('setWaiting устанавливает статус ожидания', () => {
    const state = chatReducer(initialState, setWaiting(true))
    expect(state.isWaiting).toBe(true)
  })

  it('clearMessages очищает сообщения', () => {
    const withMsg = chatReducer(initialState, addMessage({ id: '1', role: 'user', content: 'текст' }))
    const state = chatReducer(withMsg, clearMessages())
    expect(state.messages).toHaveLength(0)
  })
})
