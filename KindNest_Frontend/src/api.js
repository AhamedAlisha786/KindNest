
import axios from "axios";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080"
).replace(/\/+$/, "");
const CONFIGURED_UPLOAD_BASE_URL = import.meta.env.VITE_UPLOAD_BASE_URL
  ?.replace(/\/+$/, "");
const UPLOAD_BASE_URL =
  CONFIGURED_UPLOAD_BASE_URL || `${API_BASE_URL}/uploads`;

/** Start the backend-managed Google OAuth flow for a supported account role. */
export function getGoogleOAuthLoginUrl(role) {
  if (role !== "DONOR" && role !== "ORPHANAGE") {
    throw new Error("Google sign-in is available for donors and orphanages.");
  }

  const url = new URL(`${API_BASE_URL}/api/auth/google/login`);
  url.searchParams.set("role", role);
  return url.href;
}

async function postPasswordRecoveryRequest(path, payload, errorMessage) {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/password/${path}`,
      payload
    );
    return response.data;
  } catch (error) {
    if (!axios.isAxiosError(error)) throw error;

    const responseData = error.response?.data;
    const serverMessage =
      typeof responseData === "string"
        ? responseData
        : responseData?.message || responseData?.error;
    const message = !error.response
      ? `${errorMessage}. Check your connection and try again.`
      : serverMessage ||
        `${errorMessage} (status ${error.response.status}).`;

    throw new Error(message, { cause: error });
  }
}

export function sendPasswordResetOtp(email) {
  return postPasswordRecoveryRequest("forgot", { email }, "Could not send verification code");
}

export function verifyPasswordResetOtp(email, otp) {
  return postPasswordRecoveryRequest(
    "verify-otp",
    { email, otp },
    "Could not verify verification code"
  );
}

export function resetAccountPassword({ email, newPassword, confirmPassword }) {
  return postPasswordRecoveryRequest(
    "reset",
    { email, newPassword, confirmPassword },
    "Could not reset password"
  );
}

async function requestConversationApi(request, errorMessage) {
  try {
    const response = await request();
    return response.data;
  } catch (error) {
    if (!axios.isAxiosError(error)) throw error;

    const responseData = error.response?.data;
    const serverMessage =
      typeof responseData === "string"
        ? responseData
        : responseData?.message || responseData?.error;
    const message = !error.response
      ? `${errorMessage}. Check your connection and try again.`
      : serverMessage ||
        `${errorMessage} (status ${error.response.status}).`;

    throw new Error(message, { cause: error });
  }
}

export function getOrCreateConversation({ donorId, orphanageId, accessToken }) {
  return requestConversationApi(
    () =>
      axios.post(
        `${API_BASE_URL}/api/conservation/create`,
        {
          donorId,
          orphanageId,
        },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      ),
    "Could not start this conversation"
  );
}

export function getConversationMessages(conversationId, accessToken) {
  return requestConversationApi(
    () =>
      axios.get(
        `${API_BASE_URL}/api/conservation/${encodeURIComponent(
          conversationId
        )}/messages`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      ),
    "Could not load messages"
  );
}

export function getOrphanageConversations(orphanageId, accessToken) {
  return requestConversationApi(
    () =>
      axios.get(
        `${API_BASE_URL}/api/conservation/orphanage/${encodeURIComponent(
          orphanageId
        )}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      ),
    "Could not load donor conversations"
  );
}

export function getDonorConversations(donorId, accessToken) {
  return requestConversationApi(
    () =>
      axios.get(
        `${API_BASE_URL}/api/conservation/donor/${encodeURIComponent(donorId)}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      ),
    "Could not load your conversations"
  );
}

export function getChatWebSocketUrl() {
  return (
    import.meta.env.VITE_WEBSOCKET_URL ||
    `${API_BASE_URL.replace(/^http/, "ws")}/ws`
  );
}

export function getOrphanageDocumentUrl(document) {
  let responseUrl = null;

  if (document.storage_path) {
    try {
      return new URL(document.storage_path, `${API_BASE_URL}/`).href;
    } catch {
      throw new Error("The server returned an invalid document storage path.");
    }
  }

  if (document.fileUrl) {
    try {
      responseUrl = new URL(document.fileUrl, `${API_BASE_URL}/`);
    } catch {
      throw new Error("The server returned an invalid document URL.");
    }
  }

  if (CONFIGURED_UPLOAD_BASE_URL) {
    const storedFileName =
      document.storedFileName ||
      responseUrl?.pathname.split("/").filter(Boolean).at(-1);
    if (storedFileName) {
      let decodedFileName;
      try {
        decodedFileName = decodeURIComponent(storedFileName);
      } catch {
        decodedFileName = storedFileName;
      }
      return `${UPLOAD_BASE_URL}/${encodeURIComponent(
        decodedFileName
      )}`;
    }
  }

  if (responseUrl) return responseUrl.href;
  if (document.storedFileName) {
    return `${UPLOAD_BASE_URL}/${encodeURIComponent(document.storedFileName)}`;
  }
  return null;
}

export function getNeedInvoiceUrl(need) {
  const storedFileName =
    need.invoiceStoredFileName ||
    need.invoiceStoragePath?.split(/[\\/]/).pop();

  return storedFileName
    ? getOrphanageDocumentUrl({ storedFileName })
    : null;
}

function extractApiErrorMessage(result, fallback) {
  if (typeof result === "string" && result.trim()) {
    return result.trim();
  }
  if (result && typeof result === "object") {
    if (typeof result.message === "string" && result.message.trim()) {
      return result.message.trim();
    }
    if (typeof result.error === "string" && result.error.trim()) {
      return result.error.trim();
    }
    if (result.error && typeof result.error === "object") {
      const nested =
        result.error.description || result.error.message || result.error.code;
      if (typeof nested === "string" && nested.trim()) {
        return nested.trim();
      }
    }
    if (typeof result.description === "string" && result.description.trim()) {
      return result.description.trim();
    }
  }
  return fallback;
}

async function readApiResponse(response, errorMessage) {
  const responseBody = await response.text();
  let result = null;

  if (responseBody) {
    try {
      result = JSON.parse(responseBody);
    } catch {
      if (response.ok) {
        throw new Error("The server returned an invalid response.");
      }
    }
  }

  if (!response.ok) {
    throw new Error(
      extractApiErrorMessage(
        result,
        responseBody || `${errorMessage} (status ${response.status}).`
      )
    );
  }

  return result;
}

export async function authenticateUser({ email, password }, role) {
  let response;

  try {
    response = await fetch(
      `${API_BASE_URL}/api/login/authenticate?role=${encodeURIComponent(role)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      }
    );
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error("Could not log in. Check your connection and try again.", {
        cause: error,
      });
    }

    throw error;
  }

  const result = await readApiResponse(response, "Login failed");

  if (
    !result ||
    typeof result.accessToken !== "string" ||
    typeof result.refreshToken !== "string"
  ) {
    throw new Error("The server returned an invalid login response.");
  }

  return result;
}

export async function logoutUser({ accessToken, refreshToken }) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api/login/logout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      credentials: "include",
      body: JSON.stringify({ refreshToken }),
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error("Could not contact the server to revoke this session.", {
        cause: error,
      });
    }
    throw error;
  }

  return readApiResponse(response, "Logout failed");
}

export async function authenticateAdmin({ email, password }) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api/admin/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Could not log in. Check your connection and try again.",
        { cause: error }
      );
    }

    throw error;
  }

  const result = await readApiResponse(response, "Admin login failed");

  if (
    !result ||
    typeof result.accessToken !== "string" ||
    typeof result.refreshToken !== "string"
  ) {
    throw new Error("The server returned an invalid admin login response.");
  }

  return result;
}

async function postDonationRequest(path, payload, errorMessage, accessToken) {
  let response;

  try {
    const headers = {
      "Content-Type": "application/json",
    };
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    response = await fetch(`${API_BASE_URL}/api/donations${path}`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        `${errorMessage}. Check your connection and try again.`,
        { cause: error }
      );
    }

    throw error;
  }

  return response;
}

export async function createDonation({
  donorId,
  needId,
  amount,
  accessToken,
}) {
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount < 1) {
    throw new Error("Enter a donation amount of at least ₹1 (100 paise).");
  }

  const response = await postDonationRequest(
    "",
    { donorId, needId, amount: numericAmount },
    "Could not start your donation",
    accessToken
  );
  const result = await readApiResponse(response, "Could not start your donation");

  const donationId = String(result?.donationId ?? result?.id ?? "").trim();
  const razorpayOrderId = String(
    result?.razorpayOrderId ?? result?.orderId ?? result?.order_id ?? ""
  ).trim();
  const razorpayKeyId = String(
    result?.razorpayKeyId ??
      result?.keyId ??
      result?.key ??
      import.meta.env.VITE_RAZORPAY_KEY_ID ??
      ""
  ).trim();
  const parsedAmount = Number(result?.amount);
  const currency =
    typeof result?.currency === "string" && result.currency.trim()
      ? result.currency.trim().toUpperCase()
      : "INR";

  if (
    !result ||
    !donationId ||
    !razorpayOrderId ||
    !Number.isFinite(parsedAmount) ||
    parsedAmount <= 0 ||
    !razorpayKeyId
  ) {
    throw new Error("The server returned an invalid donation order.");
  }

  if (!razorpayOrderId.startsWith("order_")) {
    throw new Error(
      `Invalid Razorpay order ID "${razorpayOrderId}" from backend. Expected an ID starting with "order_".`
    );
  }

  const amountInPaise = Math.round(parsedAmount);
  if (amountInPaise < 100) {
    throw new Error(
      `Invalid Razorpay order amount (${amountInPaise} paise). The backend must return amount in paise (>= 100).`
    );
  }

  return {
    ...result,
    donationId,
    razorpayOrderId,
    razorpayKeyId,
    amount: amountInPaise,
    currency,
  };
}

export function isDonationTestMode() {
  if (import.meta.env.VITE_DONATION_TEST_MODE === "false") {
    return false;
  }
  return (
    (import.meta.env.VITE_RAZORPAY_KEY_ID || "").startsWith("rzp_test_") ||
    import.meta.env.DEV
  );
}

export function isDonationDemoMode() {
  return (
    isDonationTestMode() &&
    import.meta.env.VITE_DONATION_DEMO_MODE === "true"
  );
}

async function saveDemoDonation({ donationId, accessToken }) {
  const response = await postDonationRequest(
    `/${encodeURIComponent(donationId)}/demo`,
    {},
    "Could not save the demo donation",
    accessToken
  );
  const result = await readApiResponse(response, "Could not save the demo donation");

  if (result?.status !== "PENDING" || result?.demo !== true) {
    throw new Error("The server did not confirm the demo donation record.");
  }

  return result;
}

export async function verifyDonationPayment({
  donationId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  accessToken,
}) {
  const response = await postDonationRequest(
    "/verify-payment",
    {
      donationId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    },
    "Could not verify your payment",
    accessToken
  );
  const responseBody = await response.text();
  let result = responseBody;

  if (responseBody) {
    try {
      result = JSON.parse(responseBody);
    } catch {
      // Successful Spring String responses may be returned as plain text.
    }
  }

  if (!response.ok) {
    throw new Error(
      extractApiErrorMessage(
        result,
        `Could not verify your payment (status ${response.status}).`
      )
    );
  }

  if (
    result &&
    typeof result === "object" &&
    (result.verified === false || result.status === "FAILED")
  ) {
    throw new Error(
      result.message || "Payment signature verification failed."
    );
  }

  return result;
}

let razorpayScriptPromise;
const DONATION_CHECKOUT_TIMEOUT_MS = 2 * 60 * 1000;

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve();

  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Could not load Razorpay checkout."));
      document.body.appendChild(script);
    }).catch((error) => {
      razorpayScriptPromise = undefined;
      throw error;
    });
  }

  return razorpayScriptPromise;
}

export async function startDonationCheckout({
  donorId,
  needId,
  amount,
  description,
  accessToken,
}) {
  const order = await createDonation({ donorId, needId, amount, accessToken });
  const isTestOrder = order.razorpayKeyId.startsWith("rzp_test_");
  const isDemoMode = isDonationDemoMode();
  if (isDemoMode && !isTestOrder) {
    throw new Error(
      "Demo donations require Razorpay test credentials. Checkout was not opened."
    );
  }

  await loadRazorpayCheckout();

  if (!window.Razorpay) {
    throw new Error("Razorpay checkout did not initialize.");
  }

  return new Promise((resolve, reject) => {
    let completionStarted = false;
    let settled = false;
    let checkoutDismissed = false;
    let lastPaymentError = "";
    let checkoutTimeoutId;
    let checkoutOpenedAt = 0;
    let checkout;
    const clearCheckoutTimeout = () => {
      if (checkoutTimeoutId !== undefined) {
        window.clearTimeout(checkoutTimeoutId);
        checkoutTimeoutId = undefined;
      }
    };
    const rejectOnce = (error) => {
      if (settled) return;
      settled = true;
      clearCheckoutTimeout();
      reject(error);
    };
    const finishCheckoutTimeout = async (closeCheckout = true) => {
      if (settled || completionStarted || !isDemoMode) return;
      completionStarted = true;
      clearCheckoutTimeout();

      if (closeCheckout && !checkoutDismissed) {
        try {
          checkout.close();
        } catch (error) {
          console.warn(
            "Could not close Razorpay checkout at timeout; continuing the demo-save flow.",
            error
          );
        }
      }

      try {
        await saveDemoDonation({ donationId: order.donationId, accessToken });
        if (settled) return;
        settled = true;
        resolve({
          donationId: order.donationId,
          needId,
          amount: Number(amount),
          currency: order.currency,
          razorpayOrderId: order.razorpayOrderId,
          recordedAt: new Date().toISOString(),
          demoMode: true,
        });
      } catch (error) {
        rejectOnce(
          error instanceof Error
            ? error
            : new Error("Could not save the demo donation.")
        );
      }
    };

    try {
      const razorpayOptions = {
        key: order.razorpayKeyId,
        amount: order.amount,
        currency: order.currency,
        name: "KindNest",
        description: String(description || "Verified KindNest donation")
          .replace(/[^\x20-\x7E]/g, " ")
          .trim()
          .slice(0, 255),
        order_id: order.razorpayOrderId,
        theme: {
          color: "#a83223",
        },
        handler: async (payment) => {
          if (settled || completionStarted) return;
          completionStarted = true;
          clearCheckoutTimeout();
          try {
            if (
              !payment?.razorpay_order_id ||
              !payment?.razorpay_payment_id ||
              !payment?.razorpay_signature
            ) {
              throw new Error("Razorpay returned incomplete payment details.");
            }

            await verifyDonationPayment({
              donationId: order.donationId,
              razorpayOrderId: payment.razorpay_order_id,
              razorpayPaymentId: payment.razorpay_payment_id,
              razorpaySignature: payment.razorpay_signature,
              accessToken,
            });
            if (!settled) {
              settled = true;
              clearCheckoutTimeout();
              resolve({
                donationId: order.donationId,
                needId,
                amount: Number(amount),
                currency: order.currency,
                razorpayOrderId: payment.razorpay_order_id,
                razorpayPaymentId: payment.razorpay_payment_id,
                verifiedAt: new Date().toISOString(),
                testMode: isTestOrder,
              });
            }
          } catch (error) {
            rejectOnce(error);
          }
        },
        modal: {
          ondismiss: () => {
            checkoutDismissed = true;
            if (!completionStarted) {
              if (
                isDemoMode &&
                Date.now() - checkoutOpenedAt >=
                  DONATION_CHECKOUT_TIMEOUT_MS - 100
              ) {
                void finishCheckoutTimeout(false);
              } else {
                rejectOnce(
                  new Error(lastPaymentError || "Payment was cancelled.")
                );
              }
            }
          },
        },
      };

      if (isDemoMode) {
        razorpayOptions.timeout = DONATION_CHECKOUT_TIMEOUT_MS / 1000;
      }

      checkout = new window.Razorpay(razorpayOptions);

      checkout.on("payment.failed", (event) => {
        if (settled || completionStarted) return;
        const failureDescription =
          event?.error?.description ||
          event?.error?.reason ||
          "Your payment could not be completed.";
        lastPaymentError = failureDescription;
        if (
          isDemoMode &&
          Date.now() - checkoutOpenedAt >= DONATION_CHECKOUT_TIMEOUT_MS - 100
        ) {
          void finishCheckoutTimeout(false);
        }
      });

      if (isDemoMode) {
        checkoutTimeoutId = window.setTimeout(() => {
          void finishCheckoutTimeout();
        }, DONATION_CHECKOUT_TIMEOUT_MS);
      }

      checkoutOpenedAt = Date.now();
      checkout.open();
    } catch (error) {
      rejectOnce(
        error instanceof Error
          ? error
          : new Error("Could not open Razorpay checkout.")
      );
    }
  });
}

export async function getUnderReviewRegistrations() {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/registrations/under-review`
  );
  const registrations = await readApiResponse(
    response,
    "Could not load under-review registrations"
  );

  if (!Array.isArray(registrations)) {
    throw new Error("The server returned an invalid registrations list.");
  }

  return registrations;
}

export async function getAllOrphanages() {
  const response = await fetch(
    `${API_BASE_URL}/api/orphanage-registrations/allOrphanages`
  );
  const orphanages = await readApiResponse(
    response,
    "Could not load orphanages"
  );

  if (!Array.isArray(orphanages)) {
    throw new Error("The server returned an invalid orphanages list.");
  }

  return orphanages;
}

export async function getTotalChildrenInCare() {
  const response = await fetch(
    `${API_BASE_URL}/api/orphanage-registrations/total-children`
  );
  const result = await readApiResponse(
    response,
    "Could not load children in care total"
  );

  if (
    !result ||
    !Number.isInteger(result.totalChildren) ||
    result.totalChildren < 0
  ) {
    throw new Error("The server returned an invalid children in care total.");
  }

  return result.totalChildren;
}

export function getOrphanagePhotoUrl(photo) {
  const photoUrl =
    typeof photo === "string"
      ? photo
      : photo?.fileUrl || photo?.url || photo?.imageUrl || photo?.photoUrl;

  if (typeof photoUrl === "string" && photoUrl.trim()) {
    let responseUrl;
    try {
      responseUrl = new URL(photoUrl, `${API_BASE_URL}/`);
    } catch {
      throw new Error("The server returned an invalid orphanage photo URL.");
    }

    if (!["http:", "https:"].includes(responseUrl.protocol)) {
      throw new Error("The server returned an invalid orphanage photo URL.");
    }

    return responseUrl.href;
  }

  if (photo?.storedFileName) {
    return getOrphanageDocumentUrl(photo);
  }

  return null;
}

export async function approveOrphanageRegistration(id) {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/registrations/${encodeURIComponent(id)}/approve`,
    { method: "PUT" }
  );
  return readApiResponse(response, "Could not approve registration");
}

export async function declineOrphanageRegistration(id) {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/registrations/${encodeURIComponent(id)}/decline`,
    { method: "DELETE" }
  );
  return readApiResponse(response, "Could not decline registration");
}

export async function createOrphanageRegistration({
  registration,
  operatingLicense,
  taxExemptionLetter,
  facilitySafetyReport,
}) {
  const formData = new FormData();

  // JSON registration details
  formData.append(
    "registration",
    new Blob(
      [JSON.stringify(registration)],
      { type: "application/json" }
    )
  );

  // Required documents
  formData.append("operatingLicense", operatingLicense);
  formData.append("taxExemptionLetter", taxExemptionLetter);

  // Optional document
  if (facilitySafetyReport) {
    formData.append(
      "facilitySafetyReport",
      facilitySafetyReport
    );
  }

  const response = await fetch(
    `${API_BASE_URL}/api/orphanage-registrations`,
    {
      method: "POST",
      body: formData,
    }
  );

  const responseBody = await response.text();

  if (!response.ok) {
    let message = responseBody;

    try {
      const errorBody = JSON.parse(responseBody);

      message =
        errorBody.message ||
        errorBody.error ||
        responseBody;
    } catch {
      // Keep original response text.
    }

    throw new Error(
      message ||
      `Registration failed with status ${response.status}.`
    );
  }

  if (!responseBody) {
    return {};
  }

  try {
    return JSON.parse(responseBody);
  } catch {
    throw new Error(
      "The server returned an invalid registration response."
    );
  }
}

export async function createDonorRegistration(registration) {
  const response = await fetch(`${API_BASE_URL}/api/donors/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(registration),
  });

  const responseBody = await response.text();
  let result = null;

  if (responseBody) {
    try {
      result = JSON.parse(responseBody);
    } catch {
      if (response.ok) {
        throw new Error(
          "The server returned an invalid donor registration response."
        );
      }
    }
  }

  if (!response.ok) {
    const message =
      result?.message ||
      result?.error ||
      responseBody ||
      `Donor registration failed with status ${response.status}.`;

    throw new Error(message);
  }

  return result ?? {};
}

export async function getDonorById(id, signal) {
  const response = await fetch(
    `${API_BASE_URL}/api/donors/getDonorById/${encodeURIComponent(id)}`,
    { signal }
  );
  const result = await readApiResponse(response, "Could not load donor profile");

  if (
    !result ||
    typeof result !== "object" ||
    Array.isArray(result) ||
    String(result.id) !== String(id)
  ) {
    throw new Error("The server returned an invalid donor profile.");
  }

  return {
    id: result.id,
    firstName: typeof result.firstName === "string" ? result.firstName : "",
    lastName: typeof result.lastName === "string" ? result.lastName : "",
    email: typeof result.email === "string" ? result.email : "",
    givingType: typeof result.givingType === "string" ? result.givingType : "",
    createdAt: typeof result.createdAt === "string" ? result.createdAt : "",
    supportedCauses: Array.isArray(result.supportedCauses)
      ? result.supportedCauses.filter((cause) => typeof cause === "string")
      : [],
  };
}


// ─── Orphanage portal ───────────────────────────────────────────────────────

/**
 * GET /api/orphanage-registrations/getOrphanageById/{id}
 * Returns the full OrphanageRegistration object for the given UUID.
 */
export async function getOrphanageById(id) {
  const response = await fetch(
    `${API_BASE_URL}/api/orphanage-registrations/getOrphanageById/${encodeURIComponent(id)}`
  );
  return readApiResponse(response, "Could not load orphanage details");
}

async function requestOrphanageApi(path, {
  method = "GET",
  accessToken,
  body,
  formData,
  errorMessage,
  notFoundValue,
} = {}) {
  const headers = {};
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    ...(formData ? { body: formData } : {}),
  });
  if (response.status === 404 && notFoundValue !== undefined) {
    return notFoundValue;
  }
  return readApiResponse(response, errorMessage);
}

export async function getOrphanageProfile(registrationId, accessToken) {
  const path = `/api/orphanage-profiles/${encodeURIComponent(registrationId)}`;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  });

  if (response.status === 404) return null;
  return readApiResponse(response, "Could not load your profile");
}

export function hasOrphanageProfileData(profile) {
  if (!profile || typeof profile !== "object") return false;

  const fields = [
    "displayName",
    "shortDescription",
    "aboutUs",
    "mission",
    "vision",
    "publicEmail",
    "publicPhone",
    "websiteUrl",
    "totalCapacity",
    "currentChildrenCount",
    "minimumAge",
    "maximumAge",
    "primarySpecialization",
    "profilePhotoUrl",
    "logoUrl",
    "foundedYear",
    "campusAcreage",
    "campusSetting",
    "residentAgeRange",
    "directorPhotoUrl",
    "directorQuote",
    "directorTitle",
    "directorCredentials",
    "licenseAgency",
    "licenseIssueDate",
    "licenseRenewalDate",
    "taxId",
    "registeredLegalEntityName",
    "volunteerProgramUrl",
  ];

  return (
    fields.some((field) => {
      const value = profile[field];
      if (typeof value === "string") return value.trim().length > 0;
      return typeof value === "number" && Number.isFinite(value);
    }) ||
    profile.volunteerProgramEnabled === true ||
    profile.publicVisibility === false ||
    (Array.isArray(profile.teamMembers) &&
      profile.teamMembers.some((member) => {
        if (!member || typeof member !== "object") return false;
        if (member.id || member.staffId || member.staffMemberId) return true;
        return [
          "name",
          "firstName",
          "lastName",
          "role",
          "designation",
          "credentials",
          "qualification",
          "compliance",
        ].some((field) => {
          const value = member[field];
          return typeof value === "string" && value.trim().length > 0;
        });
      }))
  );
}

export function saveOrphanageProfile(
  registrationId,
  profile,
  accessToken,
  exists
) {
  return requestOrphanageApi(
    `/api/orphanage-profiles/${encodeURIComponent(registrationId)}`,
    {
      method: exists ? "PUT" : "POST",
      accessToken,
      body: profile,
      errorMessage: "Could not save your profile",
    }
  );
}

export async function uploadOrphanageProfilePhoto(
  registrationId,
  asset,
  file,
  accessToken
) {
  const formData = new FormData();
  formData.append("file", file);
  const result = await requestOrphanageApi(
    `/api/orphanage-profiles/${encodeURIComponent(registrationId)}/${asset}`,
    {
      method: "POST",
      accessToken,
      formData,
      errorMessage: "Could not upload your profile photo",
    }
  );
  if (typeof result?.url !== "string" || !result.url) {
    throw new Error("The server did not return a photo URL.");
  }
  return result.url;
}

export function deleteOrphanageProfilePhoto(registrationId, asset, accessToken) {
  return requestOrphanageApi(
    `/api/orphanage-profiles/${encodeURIComponent(registrationId)}/${asset}`,
    {
      method: "DELETE",
      accessToken,
      errorMessage: "Could not remove your profile photo",
    }
  );
}

export async function getFacilitiesByRegistrationId(registrationId, accessToken) {
  const facilities = await requestOrphanageApi(
    `/api/facilities/registration/${encodeURIComponent(registrationId)}`,
    {
      accessToken,
      errorMessage: "Could not load facility photos",
      notFoundValue: [],
    }
  );
  if (facilities == null) return [];
  if (!Array.isArray(facilities)) {
    throw new Error("The server returned an invalid facility list.");
  }
  return facilities;
}

export function createFacility(registrationId, facility, accessToken) {
  return requestOrphanageApi(
    `/api/facilities/${encodeURIComponent(registrationId)}`,
    {
      method: "POST",
      accessToken,
      body: facility,
      errorMessage: "Could not add the facility",
    }
  );
}

export function createFacilityWithPhoto(
  registrationId,
  facility,
  file,
  accessToken
) {
  const formData = new FormData();
  formData.append("name", facility.name);
  if (facility.description) formData.append("description", facility.description);
  if (file) formData.append("file", file);
  return requestOrphanageApi(
    `/api/facilities/${encodeURIComponent(registrationId)}/upload`,
    {
      method: "POST",
      accessToken,
      formData,
      errorMessage: "Could not add the facility photo",
    }
  );
}

export function updateFacility(registrationId, facilityId, facility, accessToken) {
  return requestOrphanageApi(
    `/api/facilities/${encodeURIComponent(registrationId)}/${encodeURIComponent(facilityId)}`,
    {
      method: "PUT",
      accessToken,
      body: facility,
      errorMessage: "Could not update the facility",
    }
  );
}

export function uploadFacilityPhoto(registrationId, facilityId, file, accessToken) {
  const formData = new FormData();
  formData.append("file", file);
  return requestOrphanageApi(
    `/api/facilities/${encodeURIComponent(registrationId)}/${encodeURIComponent(facilityId)}/photo`,
    {
      method: "POST",
      accessToken,
      formData,
      errorMessage: "Could not upload the facility photo",
    }
  );
}

export function deleteFacilityPhoto(registrationId, facilityId, accessToken) {
  return requestOrphanageApi(
    `/api/facilities/${encodeURIComponent(registrationId)}/${encodeURIComponent(facilityId)}/photo`,
    {
      method: "DELETE",
      accessToken,
      errorMessage: "Could not remove the facility photo",
    }
  );
}

export async function getStaffByRegistrationId(registrationId, accessToken) {
  const staff = await requestOrphanageApi(
    `/api/orphanage-staff/registration/${encodeURIComponent(registrationId)}`,
    {
      accessToken,
      errorMessage: "Could not load your care team",
      notFoundValue: [],
    }
  );
  if (staff == null) return [];
  if (!Array.isArray(staff)) {
    throw new Error("The server returned an invalid care team list.");
  }
  return staff;
}

export function addStaffMember(registrationId, staffMember, accessToken) {
  return requestOrphanageApi(
    `/api/orphanage-staff/registration/${encodeURIComponent(registrationId)}`,
    {
      method: "POST",
      accessToken,
      body: staffMember,
      errorMessage: "Could not add the team member",
    }
  );
}

export function updateStaffMember(staffId, staffMember, accessToken) {
  return requestOrphanageApi(
    `/api/orphanage-staff/${encodeURIComponent(staffId)}`,
    {
      method: "PUT",
      accessToken,
      body: staffMember,
      errorMessage: "Could not update the team member",
    }
  );
}

// ─── Needs ───────────────────────────────────────────────────────────────────

export const NEED_CATEGORY_ENUM = [
  "OTHER",
  "MEDICAL",
  "SHELTER",
  "CLOTHING",
  "FOOD",
  "EDUCATION",
];

/**
 * GET /api/needs/need/{orphanageId}
 * Returns the Need(s) associated with the given orphanage UUID.
 */
export async function getNeedsByOrphanageId(orphanageId) {
  const response = await fetch(
    `${API_BASE_URL}/api/needs/need/${encodeURIComponent(orphanageId)}`
  );
  const result = await readApiResponse(
    response,
    "Could not load needs for this orphanage"
  );

  if (Array.isArray(result)) {
    return result;
  }

  if (result === null) {
    return [];
  }

  if (result && Array.isArray(result.content)) {
    return result.content;
  }

  throw new Error("The server returned an invalid needs list.");
}

export async function getSuccessfulDonationsByNeed(needId, accessToken, signal) {
  const response = await fetch(
    `${API_BASE_URL}/api/donations/need/${encodeURIComponent(needId)}/successful`,
    {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      signal,
    }
  );
  const donations = await readApiResponse(
    response,
    "Could not load successful donation records"
  );

  if (!Array.isArray(donations)) {
    throw new Error("The server returned an invalid successful donations list.");
  }

  return donations;
}

/** GET /api/donations/donor/{donorId} */
export async function getDonationsByDonor(donorId, accessToken, signal) {
  const response = await fetch(
    `${API_BASE_URL}/api/donations/donor/${encodeURIComponent(donorId)}`,
    {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      signal,
    }
  );
  const donations = await readApiResponse(response, "Could not load your donations");

  if (!Array.isArray(donations)) {
    throw new Error("The server returned an invalid donor donations list.");
  }

  return donations;
}

export async function getSuccessfulDonationTotalByNeed(needId, signalOrOptions) {
  const isSignal =
    typeof AbortSignal !== "undefined" &&
    signalOrOptions instanceof AbortSignal;
  const signal = isSignal ? signalOrOptions : signalOrOptions?.signal;
  const accessToken = isSignal ? undefined : signalOrOptions?.accessToken;

  const response = await fetch(
    `${API_BASE_URL}/api/donations/need/${encodeURIComponent(needId)}/total`,
    {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      signal,
    }
  );
  const result = await readApiResponse(
    response,
    "Could not load the verified donation total"
  );
  const rawTotal =
    result && typeof result === "object"
      ? result.total ?? result.totalAmount ?? result.amount ?? 0
      : result ?? 0;
  const total = Number(rawTotal);

  if (!Number.isFinite(total) || total < 0) {
    throw new Error("The server returned an invalid verified donation total.");
  }

  return total;
}

export async function getNeedsPage({ page = 0, size = 10, signal } = {}) {
  if (!Number.isInteger(page) || page < 0) {
    throw new Error("The community needs page must be a non-negative integer.");
  }
  if (!Number.isInteger(size) || size < 1) {
    throw new Error("The community needs page size must be a positive integer.");
  }

  const query = new URLSearchParams({ page: String(page), size: String(size) });
  const response = await fetch(`${API_BASE_URL}/api/needs/Allneeds?${query}`, {
    signal,
  });
  const result = await readApiResponse(response, "Could not load community needs");

  if (Array.isArray(result)) {
    return {
      content: result,
      number: 0,
      size,
      totalElements: result.length,
      totalPages: result.length ? 1 : 0,
      first: true,
      last: true,
    };
  }

  if (!result || !Array.isArray(result.content)) {
    throw new Error("The server returned an invalid paginated community needs list.");
  }

  const totalElements = Number(result.totalElements ?? result.content.length);
  const totalPages = Number(
    result.totalPages ?? Math.ceil(totalElements / size)
  );
  const pageNumber = Number(result.number ?? page);
  const pageSize = Number(result.size ?? size);

  if (
    !Number.isInteger(totalElements) ||
    totalElements < 0 ||
    !Number.isInteger(totalPages) ||
    totalPages < 0 ||
    !Number.isInteger(pageNumber) ||
    pageNumber < 0 ||
    !Number.isInteger(pageSize) ||
    pageSize < 1
  ) {
    throw new Error("The server returned invalid pagination details for community needs.");
  }

  return {
    content: result.content,
    number: pageNumber,
    size: pageSize,
    totalElements,
    totalPages,
    first: typeof result.first === "boolean" ? result.first : pageNumber === 0,
    last:
      typeof result.last === "boolean"
        ? result.last
        : pageNumber >= totalPages - 1,
  };
}

export async function getAllNeeds(signal) {
  const firstPage = await getNeedsPage({ page: 0, signal });
  const needs = [...firstPage.content];

  for (let page = 1; page < firstPage.totalPages; page += 1) {
    const nextPage = await getNeedsPage({ page, signal });
    needs.push(...nextPage.content);
  }

  return needs;
}

/**
 * POST /api/needs/{orphanageId}   (multipart/form-data)
 * Creates a new Need for the given orphanage.
 *
 * @param {string}  orphanageId   – UUID of the orphanage
 * @param {object}  needRequest   – NeedRequestDTO fields (plain JS object)
 * @param {File|null} invoiceFile – optional invoice file
 * @param {string}  accessToken   – JWT bearer token
 */
export async function createNeed(orphanageId, needRequest, invoiceFile, accessToken) {
  const formData = new FormData();

  formData.append(
    "request",
    new Blob([JSON.stringify(needRequest)], { type: "application/json" })
  );

  if (invoiceFile) {
    formData.append("invoice", invoiceFile);
  }

  const response = await fetch(
    `${API_BASE_URL}/api/needs/${encodeURIComponent(orphanageId)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: formData,
    }
  );

  return readApiResponse(response, "Could not post the need");
}

export async function updateNeed(needId, needRequest, invoiceFile, accessToken) {
  const formData = new FormData();

  formData.append(
    "request",
    new Blob([JSON.stringify(needRequest)], { type: "application/json" })
  );

  if (invoiceFile) {
    formData.append("invoice", invoiceFile);
  }

  const response = await fetch(
    `${API_BASE_URL}/api/needs/${encodeURIComponent(needId)}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: formData,
    }
  );

  return readApiResponse(response, "Could not update the need");
}

export async function deleteNeed(needId, accessToken) {
  const response = await fetch(
    `${API_BASE_URL}/api/needs/${encodeURIComponent(needId)}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  return readApiResponse(response, "Could not delete the need");
}
