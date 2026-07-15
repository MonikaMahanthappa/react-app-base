import { useState } from 'react'

function App() {
  const [name, setName] = useState('')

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
    </>
  )
}

export default App
