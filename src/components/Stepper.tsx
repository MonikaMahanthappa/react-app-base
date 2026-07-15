export type CheckoutStep = 'cart' | 'address' | 'summary'

const STEPS: { key: CheckoutStep; label: string }[] = [
  { key: 'cart', label: 'Cart' },
  { key: 'address', label: 'Address' },
  { key: 'summary', label: 'Review' },
]

interface StepperProps {
  current: CheckoutStep
  onNavigate: (step: CheckoutStep) => void
}

function Stepper({ current, onNavigate }: StepperProps) {
  const currentIndex = STEPS.findIndex((s) => s.key === current)

  return (
    <nav aria-label="Checkout steps" className="stepper">
      {STEPS.map((step, i) =>
        i < currentIndex ? (
          <button
            key={step.key}
            type="button"
            onClick={() => onNavigate(step.key)}
          >
            {i + 1}. {step.label}
          </button>
        ) : (
          <span
            key={step.key}
            aria-current={i === currentIndex ? 'step' : undefined}
          >
            {i + 1}. {step.label}
          </span>
        ),
      )}
    </nav>
  )
}

export default Stepper
