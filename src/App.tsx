import { useState } from 'react'

function App() {
  const [name, setName] = useState('')
  const [count, setCount] = useState(0)

  return (
    <>
      <h1>Hello {name.trim() || 'World'}</h1>
      <input
        type="text"
        placeholder="Enter a name"
        aria-label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <h2>Counter: {count}</h2>
      <button type="button" onClick={() => setCount((c) => c - 1)}>
        Decrement
      </button>
      <button type="button" onClick={() => setCount((c) => c + 1)}>
        Increment
      </button>
    </>
  )
}

export default App
