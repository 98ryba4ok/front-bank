import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

interface ChatMessage {
  id: string
  role: 'user' | 'bot'
  content: string
  isStreaming?: boolean
}

interface ChatState {
  messages: ChatMessage[]
  isOpen: boolean
  isConnected: boolean
  isWaiting: boolean
}

const initialState: ChatState = {
  messages: [],
  isOpen: false,
  isConnected: false,
  isWaiting: false,
}

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    toggleChat(state) {
      state.isOpen = !state.isOpen
    },
    openChat(state) {
      state.isOpen = true
    },
    closeChat(state) {
      state.isOpen = false
    },
    addMessage(state, action: PayloadAction<ChatMessage>) {
      state.messages.push(action.payload)
      if (action.payload.role === 'bot') {
        state.isWaiting = false
      }
    },
    appendBotChunk(state, action: PayloadAction<{ id: string; chunk: string }>) {
      const msg = state.messages.find((m) => m.id === action.payload.id)
      if (msg) msg.content += action.payload.chunk
    },
    finishStreaming(state, action: PayloadAction<string>) {
      const msg = state.messages.find((m) => m.id === action.payload)
      if (msg) msg.isStreaming = false
    },
    setConnected(state, action: PayloadAction<boolean>) {
      state.isConnected = action.payload
    },
    setWaiting(state, action: PayloadAction<boolean>) {
      state.isWaiting = action.payload
    },
    clearMessages(state) {
      state.messages = []
    },
  },
})

export const {
  toggleChat,
  openChat,
  closeChat,
  addMessage,
  appendBotChunk,
  finishStreaming,
  setConnected,
  setWaiting,
  clearMessages,
} = chatSlice.actions
export default chatSlice.reducer
