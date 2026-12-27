# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Direct messaging setup

Set the backend URL and the Grace Sanctuary UUID in `.env.local`:

```env
VITE_API_BASE_URL=http://localhost:8080
VITE_GRACE_SANCTUARY_ID=<sanctuary-uuid>
VITE_WEBSOCKET_URL=ws://localhost:8080/ws
```

Unauthenticated development sessions use the shared static demo conversation.
Signed-in donor and orphanage accounts use the REST and WebSocket services by
default; set `VITE_CHAT_MODE=mock` to force the demo.

Live messaging uses the signed-in account's `userId` and access token. A donor
can open “To Talk” on a sanctuary profile; the orphanage portal loads its donor
conversations using the orphanage account's `userId`. The donor Messages tab
uses `VITE_GRACE_SANCTUARY_ID` as its default sanctuary; profile-originated
conversations use that profile's ID instead.

## Sanctuary donations

The Sanctuary Profile sends one-time donations to `POST /api/donations`, opens
Razorpay Checkout using the order response, and verifies the returned payment
with `POST /api/donations/verify-payment`. The authenticated donor's `userId` is
sent as `donorId`, and the frontend reports success only after the backend
verification request succeeds. The Checkout window closes after five minutes.
This is a frontend timeout; the backend-created Razorpay Order itself is not
expired by the current API.

The profile's active needs are sample content, so map them to UUIDs from the
backend in `.env.local`:

```env
VITE_DONATION_NEED_ID_BEDDING=<backend-need-uuid>
VITE_DONATION_NEED_ID_LAPTOPS=<backend-need-uuid>
VITE_DONATION_NEED_ID_FORMULA=<backend-need-uuid>
```

The Razorpay public key ID is read from the backend's
`DonationPaymentResponse.razorpayKeyId`. Keep the Razorpay key secret exclusively
in the backend; never put it in a `VITE_` variable or frontend source. Monthly
donations are not enabled because the provided API only creates one-time orders.

In Vite development, donation checkout uses a no-charge test flow by default:
it opens Razorpay Checkout with the backend-created order, then closes it and
shows a clearly marked simulated confirmation after a short delay. This requires
Razorpay test credentials (`rzp_test_...`) and a valid backend need UUID. The
order remains pending because no payment is made or verified. Set
`VITE_DONATION_TEST_MODE=false` in `.env.local` to use the normal checkout flow
locally; use only Razorpay test credentials when doing so. The simulation is
disabled in production, where confirmation still requires successful backend
payment verification.

The conversation REST controller must use `@RequestMapping("/api/conservation")`
in addition to `@RestController`; the latter does not set a URL mapping. For
`convertAndSendToUser` delivery, the WebSocket connection must also have a
principal whose name matches the recipient UUID.

## AI chatbot setup

The floating chatbot sends questions to the Spring Boot `POST /api/chat`
endpoint at `http://localhost:8081` by default. If the chat controller runs at
a different URL, set `VITE_CHAT_API_URL` to its full endpoint. Restart Vite
after changing environment variables. This chat URL is separate from
`VITE_API_BASE_URL`, which configures the rest of the backend API.

The widget sends `{ "conversationId": null, "question": "..." }` for a new
conversation, then reuses the returned `conversationId` for follow-up questions.
It displays the returned `answer` and any `sources`. `GET /api/chat/test-count`
is a backend diagnostic endpoint and is not called by the widget. You can
check it independently with:

```sh
curl http://localhost:8080/api/chat/test-count
```

When the frontend and backend use different origins, configure Spring Boot CORS
to allow the frontend origin (for example, `http://localhost:5173`) to make
requests to `/api/chat`.
