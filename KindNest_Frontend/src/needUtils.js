import { getNeedInvoiceUrl } from "./api";
import { formatINR } from "./currency";

const CATEGORY_DETAILS = {
  FOOD: { value: "Nutrition", label: "Food & Nutrition" },
  CLOTHING: { value: "Clothing", label: "Clothing & Apparel" },
  SHELTER: { value: "Warmth", label: "Infrastructure & Warmth" },
  EDUCATION: { value: "Education", label: "School & Education" },
  MEDICAL: { value: "Healthcare", label: "Pediatric & First Aid" },
  OTHER: { value: "Other", label: "Other Support" },
};

function firstText(...values) {
  return values.find((value) => typeof value === "string" && value.trim())?.trim() || "";
}

function toAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : 0;
}

export function getNeedFulfillmentLabel(need) {
  return need.fulfillment === "goods" ? "In-kind goods" : "Direct funds";
}

export function mapApiNeed(need) {
  if (!need || typeof need !== "object") {
    throw new Error("The server returned an invalid community need.");
  }

  const id = need.id ?? need.needId;
  if (id === undefined || id === null || String(id).trim() === "") {
    throw new Error("The server returned a community need without an ID.");
  }

  const categoryKey = String(need.category || "OTHER").toUpperCase();
  const category = CATEGORY_DETAILS[categoryKey] || CATEGORY_DETAILS.OTHER;
  const urgencyValue = String(need.urgency || "").toLowerCase();
  const urgency = /critical|urgent|48/.test(urgencyValue)
    ? "critical"
    : urgencyValue.includes("high")
      ? "high"
      : "normal";
  const requestType = String(need.requestType || need.fulfillment || "").toLowerCase();
  const fulfillment = /goods|wishlist|physical|item/.test(requestType)
    ? "goods"
    : "funds";
  const goal = toAmount(need.targetBudget ?? need.goal);
  const raised = toAmount(need.raised ?? need.amountRaised ?? need.collectedAmount);
  const percent = Math.min(
    100,
    Math.max(
      0,
      toAmount(
        need.percent ??
          (goal > 0 ? Math.round((raised / goal) * 100) : 0)
      )
    )
  );
  const invoiceImage =
    need.invoiceContentType?.startsWith("image/")
      ? getNeedInvoiceUrl(need)
      : null;
  const metricValue =
    need.childrenCount ?? need.beneficiaryCount ?? need.quantity;
  const regionValue = firstText(need.region);
  const knownRegions = ["West", "South", "Midwest", "Southeast"];
  const urgencyBadge = {
    critical: { icon: "timer", label: "Critical", variant: "urgent" },
    high: {
      icon: "schedule",
      label: "High Priority",
      variant: "primary-container",
    },
    normal: { icon: "verified", label: "Open Need", variant: "surface" },
  }[urgency];

  return {
    id: String(id),
    name: firstText(
      need.orphanageName,
      need.organizationName,
      need.orphanage?.officialLegalName,
      need.orphanage?.organizationName
    ),
    title: firstText(need.title) || "Community need",
    description: firstText(need.impactStatement, need.description),
    image:
      firstText(
        need.imageUrl,
        need.image,
        need.photoUrl,
        need.orphanagePhotoUrl
      ) || invoiceImage || "",
    location:
      firstText(
        need.location,
        need.city,
        need.physicalFacilityAddress,
        need.orphanage?.physicalFacilityAddress,
        need.orphanage?.facilityAddress
      ),
    category: category.value,
    categoryLabel: category.label,
    region: knownRegions.includes(regionValue) ? regionValue : "Other",
    fulfillment,
    urgency,
    badge: urgencyBadge,
    metric: metricValue !== undefined && metricValue !== null
      ? {
          icon: fulfillment === "goods" ? "inventory_2" : "groups",
          value: String(metricValue),
          label: fulfillment === "goods" ? "Items requested" : "Children supported",
        }
      : {
          icon: "account_balance_wallet",
          value: formatINR(goal),
          label: "Funding goal",
        },
    donorIcon: "volunteer_activism",
    donors: need.donorsCount ?? need.donorCount ?? need.supporterCount ?? null,
    raised,
    goal,
    percent,
    barVariant: urgency === "critical" ? "primary-solid" : "secondary-gradient",
    percentColor: urgency === "critical" ? "primary" : "secondary",
    actionIcon: fulfillment === "goods" ? "shopping_bag" : "payments",
    actionLabel: fulfillment === "goods" ? "View item request" : "Support this need",
    actionTitle: fulfillment === "goods" ? "View physical goods request" : "View funding request",
  };
}
