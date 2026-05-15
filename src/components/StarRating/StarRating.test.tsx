import { render, screen, fireEvent } from '@testing-library/react'
import StarRating from './StarRating'

describe('StarRating', () => {
  it('рендерит 10 звёзд', () => {
    render(<StarRating />)
    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(10)
  })

  it('вызывает onChange при клике на звезду', () => {
    const onChange = jest.fn()
    render(<StarRating onChange={onChange} />)
    const buttons = screen.getAllByRole('button')
    fireEvent.click(buttons[4])
    expect(onChange).toHaveBeenCalledWith(5)
  })

  it('не вызывает onChange в режиме readOnly', () => {
    const onChange = jest.fn()
    render(<StarRating onChange={onChange} readOnly />)
    const buttons = screen.getAllByRole('button')
    fireEvent.click(buttons[0])
    expect(onChange).not.toHaveBeenCalled()
  })

  it('подсвечивает звёзды до текущего значения', () => {
    render(<StarRating value={3} />)
    const buttons = screen.getAllByRole('button')
    expect(buttons[0].className).toContain('active')
    expect(buttons[2].className).toContain('active')
    expect(buttons[3].className).not.toContain('active')
  })
})
