import type { Booking } from "./types";

export function paymentAction(booking: Booking) {
  if (booking.status === "paid" || booking.status === "cancelled") return null;
  switch (booking.customer_status) {
    case "payment_processing":
      return "resume";
    case "pending":
    case "failed":
      if (booking.status === "payment_processing") return "resume";
      return booking.status === "failed" || booking.customer_status === "failed" ? "retry" : "start";
    default:
      return null;
  }
}
