# HelpNest Payment System Documentation

## Overview

The payment system uses **Razorpay** for secure payment processing. All payment operations are protected with authentication and signature verification.

---

## Security Features

✅ **Signature Verification** - All payments verified using HMAC SHA256
✅ **User Authorization** - Only booking owner can initiate/verify payment
✅ **Double Payment Prevention** - Prevents paying for already completed bookings
✅ **No Frontend Trust** - Backend verifies every payment independently
✅ **Secure Key Management** - Keys stored in environment variables

---

## Payment Flow

### Step 1: Create Payment Order
**Endpoint:** `POST /api/payments/create-order`

**Authentication:** Required (Bearer token)

**Request Body:**
```json
{
  "bookingId": "booking_id_here"
}
```

**Success Response (201):**
```json
{
  "message": "Order created successfully",
  "order": {
    "id": "order_xxxxxxxxxxxxx",
    "amount": 500000,
    "currency": "INR",
    "receipt": "booking_id_here"
  }
}
```

**Error Responses:**
- `400` - Missing bookingId or booking already paid
- `403` - Unauthorized (not booking owner)
- `404` - Booking not found

---

### Step 2: Frontend Payment Processing

Using the order details from Step 1, frontend displays Razorpay checkout:

```javascript
const options = {
  key: "RAZORPAY_KEY_ID",
  amount: order.amount,
  currency: order.currency,
  order_id: order.id,
  handler: function(response) {
    // Send to backend for verification
    verifyPayment(response);
  },
  prefill: {
    name: "User Name",
    email: "user@example.com"
  }
};

const razorpay = new Razorpay(options);
razorpay.open();
```

---

### Step 3: Verify Payment Signature
**Endpoint:** `POST /api/payments/verify`

**Authentication:** Required (Bearer token)

**Request Body:**
```json
{
  "razorpay_order_id": "order_xxxxxxxxxxxxx",
  "razorpay_payment_id": "pay_xxxxxxxxxxxxx",
  "razorpay_signature": "signature_string_here",
  "bookingId": "booking_id_here"
}
```

**Success Response (200):**
```json
{
  "message": "Payment verified successfully",
  "booking": {
    "id": "booking_id",
    "paymentStatus": "completed",
    "orderId": "order_xxxxxxxxxxxxx",
    "paymentId": "pay_xxxxxxxxxxxxx"
  }
}
```

**Error Responses:**
- `400` - Missing details, invalid signature, or already paid
- `403` - Unauthorized (not booking owner)
- `404` - Booking not found

---

## Backend Implementation Details

### Payment Controller Methods

#### `createOrder(req, res, next)`

**Logic:**
1. Extract bookingId from request
2. Validate booking exists and belongs to user
3. Check booking is not already paid
4. Create Razorpay order with:
   - Amount = totalAmount * 100 (paise)
   - Currency = INR
   - Receipt = bookingId
5. Return order details

**Key Checks:**
```javascript
if (booking.paymentStatus === 'completed') {
  return res.status(400).json({ message: 'Booking already paid' });
}
```

---

#### `verifyPayment(req, res, next)`

**Logic:**
1. Extract payment details from request
2. Validate booking exists and belongs to user
3. Prevent double verification
4. Generate HMAC SHA256 signature:
   ```javascript
   const hmac = crypto
     .createHmac('sha256', RAZORPAY_KEY_SECRET)
     .update(`${razorpay_order_id}|${razorpay_payment_id}`)
     .digest('hex');
   ```
5. Compare with provided signature
6. If valid:
   - Update booking.paymentStatus = "completed"
   - Store orderId and paymentId
   - Save booking
7. Return success response

**Signature Verification (CRITICAL):**
```javascript
if (hmac !== razorpay_signature) {
  return res.status(400).json({ message: 'Payment verification failed' });
}
```

---

## Booking Model Updates

New fields added:
```javascript
orderId: {
  type: String,
  default: null,
},
paymentId: {
  type: String,
  default: null,
},
```

These store Razorpay transaction IDs for record-keeping and refund processing.

---

## API Routes

```
POST /api/payments/create-order     → Protected
POST /api/payments/verify           → Protected
```

---

## Environment Variables

Required in `.env`:
```
RAZORPAY_KEY_ID=rzp_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_secret_key
```

Get these from Razorpay Dashboard:
- Dashboard → Settings → API Keys → Copy Key ID & Key Secret

---

## Payment Status Values

| Status | Meaning |
|--------|---------|
| pending | Payment not initiated or failed |
| completed | Payment verified successfully |
| failed | Payment attempt failed |
| refunded | Payment refunded |

---

## Error Handling

| Status | Error Message | When |
|--------|---------------|------|
| 400 | Missing required payment details | Incomplete request |
| 400 | Booking already paid | Double payment attempt |
| 400 | Payment verification failed | Signature mismatch |
| 403 | Unauthorized to pay for this booking | User trying to pay someone else's booking |
| 404 | Booking not found | Invalid bookingId |

---

## Security Best Practices

✅ **Never Log Sensitive Data**
- Don't log payment IDs or signatures
- Don't expose keys in responses

✅ **Always Verify Server-Side**
- Never trust frontend payment confirmation
- Always verify HMAC signature

✅ **Prevent Double Spending**
- Check paymentStatus before creating order
- Check paymentStatus before verifying
- Use database transactions if needed

✅ **Store Transaction IDs**
- Keep orderId and paymentId for refund processing
- Use for reconciliation

---

## Testing Payment Flow

### Create Order Test
```bash
curl -X POST http://localhost:5000/api/payments/create-order \
  -H "Authorization: Bearer your_token" \
  -H "Content-Type: application/json" \
  -d '{"bookingId": "booking_id_here"}'
```

### Verify Payment Test (requires actual Razorpay response)
```bash
curl -X POST http://localhost:5000/api/payments/verify \
  -H "Authorization: Bearer your_token" \
  -H "Content-Type: application/json" \
  -d '{
    "razorpay_order_id": "order_xxxxx",
    "razorpay_payment_id": "pay_xxxxx",
    "razorpay_signature": "signature_xxxx",
    "bookingId": "booking_id_here"
  }'
```

---

## Refund Processing (Future Enhancement)

Structure ready for refunds:
- paymentId stored for Razorpay refund API
- orderId for transaction tracking
- paymentStatus can be updated to "refunded"

```javascript
// Future refund controller
export const refundPayment = async (req, res, next) => {
  // Use booking.paymentId with Razorpay SDK
  // const refund = await razorpay.payments.refund(paymentId);
  // booking.paymentStatus = 'refunded';
};
```

---

## Troubleshooting

**Q: Signature verification fails**
- Check RAZORPAY_KEY_SECRET is correct
- Verify order_id and payment_id are correct
- Ensure HMAC calculation follows: `${order_id}|${payment_id}`

**Q: Payment shows as pending after successful payment**
- Verify /verify endpoint was called
- Check network request reached backend
- Verify signature matches

**Q: Same booking can be paid multiple times**
- Ensure paymentStatus check is working
- Query database directly to verify paymentStatus

---

## Dependencies

- `razorpay` - Razorpay SDK
- `crypto` - Node.js built-in for signature verification
- `mongoose` - For Booking model updates

---
