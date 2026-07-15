import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

describe('App', () => {
  it('renders Hello World by default', () => {
    render(<App />)
    expect(
      screen.getByRole('heading', { name: /hello world/i }),
    ).toBeInTheDocument()
  })

  it('greets the entered name', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByRole('textbox', { name: /name/i }), 'Monika')
    expect(
      screen.getByRole('heading', { name: /hello monika/i }),
    ).toBeInTheDocument()
  })

  it('falls back to Hello World when input is cleared', async () => {
    const user = userEvent.setup()
    render(<App />)
    const input = screen.getByRole('textbox', { name: /name/i })
    await user.type(input, 'Monika')
    await user.clear(input)
    expect(
      screen.getByRole('heading', { name: /hello world/i }),
    ).toBeInTheDocument()
  })

  it('starts the counter at 0', () => {
    render(<App />)
    expect(
      screen.getByRole('heading', { name: /counter: 0/i }),
    ).toBeInTheDocument()
  })

  it('increments and decrements the counter', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /increment/i }))
    await user.click(screen.getByRole('button', { name: /increment/i }))
    expect(
      screen.getByRole('heading', { name: /counter: 2/i }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /decrement/i }))
    expect(
      screen.getByRole('heading', { name: /counter: 1/i }),
    ).toBeInTheDocument()
  })

  it('decrements below zero', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /decrement/i }))
    expect(
      screen.getByRole('heading', { name: /counter: -1/i }),
    ).toBeInTheDocument()
  })
})
