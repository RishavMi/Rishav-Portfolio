import { BOOKING_LINK } from '../config'

export default function BookingLink({ className, children, onClick }) {
  return (
    <a
      className={className}
      href={BOOKING_LINK}
      onClick={onClick}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  )
}
