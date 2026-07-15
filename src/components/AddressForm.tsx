import type { Address } from '../cart'

interface AddressFormProps {
  address: Address
  onChange: (address: Address) => void
  onContinue: () => void
}

function AddressForm({ address, onChange, onContinue }: AddressFormProps) {
  const complete = Object.values(address).every((v) => v.trim() !== '')

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onContinue()
      }}
    >
      <h2>Delivery address</h2>
      <label>
        Name
        <input
          type="text"
          required
          value={address.name}
          onChange={(e) => onChange({ ...address, name: e.target.value })}
        />
      </label>
      <label>
        Email
        <input
          type="email"
          required
          value={address.email}
          onChange={(e) => onChange({ ...address, email: e.target.value })}
        />
      </label>
      <label>
        Phone number
        <input
          type="tel"
          required
          value={address.phone}
          onChange={(e) => onChange({ ...address, phone: e.target.value })}
        />
      </label>
      <label>
        Address
        <input
          type="text"
          required
          value={address.address}
          onChange={(e) => onChange({ ...address, address: e.target.value })}
        />
      </label>
      <button type="submit" disabled={!complete}>
        Continue →
      </button>
    </form>
  )
}

export default AddressForm
