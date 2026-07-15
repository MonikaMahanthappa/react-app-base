interface QuantityStepperProps {
  name: string
  quantity: number
  max: number
  onIncrement: () => void
  onDecrement: () => void
}

function QuantityStepper({
  name,
  quantity,
  max,
  onIncrement,
  onDecrement,
}: QuantityStepperProps) {
  return (
    <span className="quantity-stepper">
      <button
        type="button"
        aria-label={`Remove ${name}`}
        disabled={quantity === 0}
        onClick={onDecrement}
      >
        −
      </button>
      <span>{quantity}</span>
      <button
        type="button"
        aria-label={`Add ${name}`}
        disabled={quantity >= max}
        onClick={onIncrement}
      >
        +
      </button>
    </span>
  )
}

export default QuantityStepper
