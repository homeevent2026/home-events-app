const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendConfirmationEmail(order) {
  if (!order.userEmail) return;

  const isPaid = order.paymentStatus === "Paid";
  const orderId = order.id || order._id || "N/A";
  const addOnsList =
    Array.isArray(order.addOns) && order.addOns.length > 0
      ? order.addOns.map((a) => `${a.name} (₹${a.price})`).join(", ")
      : "None";

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: #0f172a; color: #ffffff; padding: 20px 24px;">
        <h1 style="margin: 0; font-size: 22px;">Home<span style="color: #f97316;">Events</span></h1>
        <p style="margin: 4px 0 0; font-size: 13px; color: #cbd5e1;">Booking Confirmation &amp; Payment Receipt</p>
      </div>

      <div style="padding: 24px; color: #1e293b;">
        <p style="margin-top: 0;">Hi <strong>${order.customerName || "Customer"}</strong>,</p>
        <p>Thank you for booking with HomeEvents! Your booking has been confirmed. Here is your bill summary:</p>

        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 8px 0; color: #64748b;">Booking ID</td>
            <td style="padding: 8px 0; text-align: right; font-weight: bold;">${orderId}</td>
          </tr>
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 8px 0; color: #64748b;">Experience</td>
            <td style="padding: 8px 0; text-align: right; font-weight: bold;">${order.experienceTitle || "-"}</td>
          </tr>
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 8px 0; color: #64748b;">Date &amp; Time</td>
            <td style="padding: 8px 0; text-align: right;">${order.date || "-"} • ${order.timeSlot || "-"}</td>
          </tr>
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 8px 0; color: #64748b;">Guests / Space</td>
            <td style="padding: 8px 0; text-align: right;">${order.guests || "-"} guests • ${order.spaceType || "-"}</td>
          </tr>
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 8px 0; color: #64748b;">Add-ons</td>
            <td style="padding: 8px 0; text-align: right;">${addOnsList}</td>
          </tr>
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 8px 0; color: #64748b;">Payment Method</td>
            <td style="padding: 8px 0; text-align: right;">${order.paymentMethod || "Pay on Setup"}</td>
          </tr>
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 8px 0; color: #64748b;">Payment Status</td>
            <td style="padding: 8px 0; text-align: right; color: ${isPaid ? "#16a34a" : "#d97706"}; font-weight: bold;">
              ${order.paymentStatus || "Pending"}
            </td>
          </tr>
          ${
            order.transactionId
              ? `<tr style="border-bottom: 1px solid #e2e8f0;">
                  <td style="padding: 8px 0; color: #64748b;">Transaction ID</td>
                  <td style="padding: 8px 0; text-align: right; font-family: monospace;">${order.transactionId}</td>
                </tr>`
              : ""
          }
          <tr>
            <td style="padding: 12px 0; font-size: 16px; font-weight: bold;">Total Amount</td>
            <td style="padding: 12px 0; text-align: right; font-size: 18px; font-weight: bold; color: #f97316;">
              ₹${Number(order.total || 0).toLocaleString("en-IN")}
            </td>
          </tr>
        </table>

        <p style="font-size: 12px; color: #64748b; margin-bottom: 0;">
          Free setup, teardown, and pickup are included with your booking. If you need any changes, reply to this email or check the Help Centre in the app.
        </p>
      </div>
    </div>
  `;

  const { error } = await resend.emails.send({
    from: "HomeEvents <onboarding@resend.dev>",
    to: order.userEmail,
    subject: `Booking Confirmed: ${order.experienceTitle || "HomeEvents"} (${orderId})`,
    html,
  });

  if (error) {
    console.error("Email send failed:", error);
    return false;
  }

  console.log("Confirmation email sent successfully to", order.userEmail);
  return true;
}

module.exports = sendConfirmationEmail;