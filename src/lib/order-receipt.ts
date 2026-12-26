import type { OrderDetail, OrderPartySummary } from "./api";

type PdfFont = "regular" | "bold";
type PdfColor = readonly [number, number, number];

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const PAGE_MARGIN = 48;
const CONTENT_WIDTH = PAGE_WIDTH - PAGE_MARGIN * 2;

const PINE: PdfColor = [24 / 255, 61 / 255, 51 / 255];
const IVORY: PdfColor = [246 / 255, 242 / 255, 233 / 255];
const SAGE: PdfColor = [220 / 255, 230 / 255, 222 / 255];
const CHARCOAL: PdfColor = [37 / 255, 43 / 255, 39 / 255];
const MUTED: PdfColor = [100 / 255, 109 / 255, 104 / 255];
const WHITE: PdfColor = [1, 1, 1];
const LIGHT_TEXT: PdfColor = [220 / 255, 230 / 255, 222 / 255];

const FONT_OBJECT_NAMES: Record<PdfFont, string> = {
  regular: "F1",
  bold: "F2",
};

const HELVETICA_WIDTHS = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278,
  278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584,
  584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556,
  833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278,
  278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222,
  500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500,
  500, 334, 260, 334, 584,
];

const HELVETICA_BOLD_WIDTHS = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278,
  278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584,
  584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611,
  833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333,
  278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278,
  556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556,
  556, 389, 280, 389, 584,
];

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

function toPdfText(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .replace(/৳/g, "BDT ")
    .replace(/[–—]/g, "-")
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/…/g, "...")
    .replace(/[•·]/g, "-")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, "?")
    .replace(/\s+/g, " ")
    .trim();
}

function escapePdfText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function getCharacterWidth(character: string, font: PdfFont): number {
  const code = character.charCodeAt(0);
  if (code < 32 || code > 126) {
    return 556;
  }

  const widths =
    font === "bold" ? HELVETICA_BOLD_WIDTHS : HELVETICA_WIDTHS;
  return widths[code - 32] ?? 556;
}

function measureText(
  value: string,
  size: number,
  font: PdfFont,
  characterSpacing = 0,
): number {
  let width = 0;
  for (const character of value) {
    width += getCharacterWidth(character, font) * (size / 1000);
  }

  if (characterSpacing !== 0 && value.length > 0) {
    width += characterSpacing * (value.length - 1);
  }

  return width;
}

function wrapText(
  value: string,
  maxWidth: number,
  size: number,
  font: PdfFont,
  maxLines = Number.POSITIVE_INFINITY,
): string[] {
  const text = toPdfText(value);
  if (!text) {
    return [];
  }

  const words = text.split(" ");
  const lines: string[] = [];
  let currentLine = "";

  const pushLine = (line: string) => {
    lines.push(line);
  };

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (measureText(candidate, size, font) <= maxWidth) {
      currentLine = candidate;
      continue;
    }

    if (currentLine) {
      pushLine(currentLine);
      currentLine = "";
    }

    if (measureText(word, size, font) <= maxWidth) {
      currentLine = word;
      continue;
    }

    let part = "";
    for (const character of word) {
      if (
        part &&
        measureText(`${part}${character}`, size, font) > maxWidth
      ) {
        pushLine(part);
        part = character;
      } else {
        part += character;
      }
    }
    currentLine = part;
  }

  if (currentLine) {
    pushLine(currentLine);
  }

  if (lines.length > maxLines) {
    const truncated = lines.slice(0, maxLines);
    let lastLine = truncated[maxLines - 1] ?? "";
    while (
      lastLine.length > 0 &&
      measureText(`${lastLine}...`, size, font) > maxWidth
    ) {
      lastLine = lastLine.slice(0, -1);
    }
    truncated[maxLines - 1] = `${lastLine.trimEnd()}...`;
    return truncated;
  }

  return lines;
}

function formatPdfAmount(amount: number): string {
  const value = Number.isFinite(amount) ? amount : 0;
  return `BDT ${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatPdfDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatPdfDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function getParty(
  party: OrderPartySummary | string | null,
): OrderPartySummary | null {
  if (party && typeof party === "object" && "name" in party) {
    return party;
  }
  return null;
}

function capitalizeLabel(value: string): string {
  if (!value) {
    return "Not available";
  }
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}

class PdfCanvas {
  private readonly operations: string[] = [];

  private getY(top: number): number {
    return PAGE_HEIGHT - top;
  }

  private setFillColor(color: PdfColor): void {
    this.operations.push(
      `${color[0].toFixed(3)} ${color[1].toFixed(3)} ${color[2].toFixed(3)} rg`,
    );
  }

  private setStrokeColor(color: PdfColor): void {
    this.operations.push(
      `${color[0].toFixed(3)} ${color[1].toFixed(3)} ${color[2].toFixed(3)} RG`,
    );
  }

  fillRect(
    x: number,
    top: number,
    width: number,
    height: number,
    color: PdfColor,
  ): void {
    const y = this.getY(top + height);
    this.setFillColor(color);
    this.operations.push(
      `${x.toFixed(2)} ${y.toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re f`,
    );
  }

  roundedRect(
    x: number,
    top: number,
    width: number,
    height: number,
    radius: number,
    fillColor?: PdfColor,
    strokeColor?: PdfColor,
    strokeWidth = 0.75,
  ): void {
    const y = this.getY(top + height);
    const r = Math.min(radius, width / 2, height / 2);
    const k = 0.55228475;
    const c = r * k;

    if (fillColor) {
      this.setFillColor(fillColor);
    }
    if (strokeColor) {
      this.setStrokeColor(strokeColor);
      this.operations.push(`${strokeWidth.toFixed(2)} w`);
    }

    this.operations.push(
      `${(x + r).toFixed(2)} ${y.toFixed(2)} m`,
      `${(x + width - r).toFixed(2)} ${y.toFixed(2)} l`,
      `${(x + width - r + c).toFixed(2)} ${y.toFixed(2)} ${(x + width).toFixed(2)} ${(y + r - c).toFixed(2)} ${(x + width).toFixed(2)} ${(y + r).toFixed(2)} c`,
      `${(x + width).toFixed(2)} ${(y + height - r).toFixed(2)} l`,
      `${(x + width).toFixed(2)} ${(y + height - r + c).toFixed(2)} ${(x + width - r + c).toFixed(2)} ${(y + height).toFixed(2)} ${(x + width - r).toFixed(2)} ${(y + height).toFixed(2)} c`,
      `${(x + r).toFixed(2)} ${(y + height).toFixed(2)} l`,
      `${(x + r - c).toFixed(2)} ${(y + height).toFixed(2)} ${x.toFixed(2)} ${(y + height - r + c).toFixed(2)} ${x.toFixed(2)} ${(y + height - r).toFixed(2)} c`,
      `${x.toFixed(2)} ${(y + r).toFixed(2)} l`,
      `${x.toFixed(2)} ${(y + r - c).toFixed(2)} ${(x + r - c).toFixed(2)} ${y.toFixed(2)} ${(x + r).toFixed(2)} ${y.toFixed(2)} c`,
    );

    if (fillColor && strokeColor) {
      this.operations.push("B");
    } else if (fillColor) {
      this.operations.push("f");
    } else {
      this.operations.push("S");
    }
  }

  line(
    x1: number,
    top1: number,
    x2: number,
    top2: number,
    color: PdfColor,
    width = 0.75,
  ): void {
    this.setStrokeColor(color);
    this.operations.push(
      `${width.toFixed(2)} w`,
      `${x1.toFixed(2)} ${this.getY(top1).toFixed(2)} m`,
      `${x2.toFixed(2)} ${this.getY(top2).toFixed(2)} l S`,
    );
  }

  text(
    value: string,
    x: number,
    baselineTop: number,
    size: number,
    font: PdfFont,
    color: PdfColor,
    align: "left" | "right" | "center" = "left",
    characterSpacing = 0,
  ): void {
    const safeValue = toPdfText(value);
    if (!safeValue) {
      return;
    }

    const width = measureText(safeValue, size, font, characterSpacing);
    let startX = x;
    if (align === "right") {
      startX = x - width;
    } else if (align === "center") {
      startX = x - width / 2;
    }

    const y = this.getY(baselineTop);
    const spacingCommand =
      characterSpacing !== 0 ? ` ${characterSpacing} Tc` : "";
    const resetSpacingCommand = characterSpacing !== 0 ? " 0 Tc" : "";

    this.operations.push(
      `BT /${FONT_OBJECT_NAMES[font]} ${size} Tf${spacingCommand} ${color[0].toFixed(3)} ${color[1].toFixed(3)} ${color[2].toFixed(3)} rg 1 0 0 1 ${startX.toFixed(2)} ${y.toFixed(2)} Tm (${escapePdfText(safeValue)}) Tj${resetSpacingCommand} ET`,
    );
  }

  toString(): string {
    return this.operations.join("\n");
  }
}

function drawPartyCard({
  canvas,
  x,
  top,
  width,
  height,
  heading,
  name,
  email,
  secondaryLabel,
  secondaryLines,
}: {
  canvas: PdfCanvas;
  x: number;
  top: number;
  width: number;
  height: number;
  heading: string;
  name: string;
  email: string;
  secondaryLabel: string;
  secondaryLines: string[];
}): void {
  canvas.roundedRect(x, top, width, height, 10, WHITE, SAGE, 0.75);

  const contentX = x + 16;
  const innerWidth = width - 32;
  let baseline = top + 22;

  canvas.text(heading, contentX, baseline, 8, "bold", PINE, "left", 1);
  baseline += 19;

  const nameLines = wrapText(name, innerWidth, 10.5, "bold", 2);
  for (const line of nameLines) {
    canvas.text(line, contentX, baseline, 10.5, "bold", CHARCOAL);
    baseline += 13;
  }

  if (email) {
    const emailLines = wrapText(email, innerWidth, 8.5, "regular", 1);
    for (const line of emailLines) {
      canvas.text(line, contentX, baseline + 1, 8.5, "regular", MUTED);
      baseline += 12;
    }
  }

  baseline += 5;
  canvas.line(contentX, baseline, x + width - 16, baseline, SAGE, 0.75);
  baseline += 15;

  canvas.text(
    secondaryLabel,
    contentX,
    baseline,
    7.5,
    "bold",
    PINE,
    "left",
    0.8,
  );
  baseline += 14;

  for (const line of secondaryLines) {
    canvas.text(line, contentX, baseline, 8.5, "regular", CHARCOAL);
    baseline += 11.5;
  }

  if (secondaryLines.length === 0) {
    canvas.text("Not available", contentX, baseline, 8.5, "regular", MUTED);
  }
}

function buildReceiptContentStream(order: OrderDetail): string {
  const canvas = new PdfCanvas();
  const buyer = getParty(order.buyerId);
  const seller = getParty(order.sellerId);
  const listing = order.listingId;

  const issuedAt = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date());

  // Header
  canvas.fillRect(0, 0, PAGE_WIDTH, 112, PINE);
  canvas.fillRect(0, 112, PAGE_WIDTH, 3, SAGE);

  canvas.text(
    "BECHEDAW.COM",
    PAGE_MARGIN,
    36,
    9,
    "bold",
    LIGHT_TEXT,
    "left",
    1.6,
  );
  canvas.text("PAYMENT RECEIPT", PAGE_MARGIN, 70, 25, "bold", WHITE);
  canvas.text(
    "Order receipt and proof of payment",
    PAGE_MARGIN,
    89,
    9.5,
    "regular",
    LIGHT_TEXT,
  );

  canvas.text(
    "ISSUED ON",
    PAGE_WIDTH - PAGE_MARGIN,
    36,
    8,
    "bold",
    LIGHT_TEXT,
    "right",
    1,
  );
  canvas.text(
    issuedAt,
    PAGE_WIDTH - PAGE_MARGIN,
    54,
    11,
    "bold",
    WHITE,
    "right",
  );

  const pillWidth = 86;
  const pillX = PAGE_WIDTH - PAGE_MARGIN - pillWidth;
  canvas.roundedRect(pillX, 68, pillWidth, 24, 12, SAGE);
  canvas.text(
    capitalizeLabel(order.paymentStatus).toUpperCase(),
    pillX + pillWidth / 2,
    84,
    9,
    "bold",
    PINE,
    "center",
    0.8,
  );

  // Buyer and seller cards
  const cardTop = 142;
  const cardGap = 20;
  const cardWidth = (CONTENT_WIDTH - cardGap) / 2;
  const rightCardX = PAGE_MARGIN + cardWidth + cardGap;

  const shippingAddress = order.shippingAddress;
  const addressParts: string[] = [];
  if (shippingAddress?.line1?.trim()) {
    addressParts.push(shippingAddress.line1.trim());
  }
  const cityCountry = [shippingAddress?.city, shippingAddress?.country]
    .filter(
      (part): part is string =>
        typeof part === "string" && part.trim().length > 0,
    )
    .map((part) => part.trim())
    .join(", ");
  if (cityCountry) {
    addressParts.push(cityCountry);
  }
  const shippingLines = wrapText(
    addressParts.join(", "),
    cardWidth - 32,
    8.5,
    "regular",
    2,
  );

  const buyerName = buyer?.name?.trim() || "Buyer information unavailable";
  const buyerEmail = buyer?.email?.trim() || "";
  const buyerNameLines = wrapText(buyerName, cardWidth - 32, 10.5, "bold", 2);
  const buyerEmailLines = buyerEmail
    ? wrapText(buyerEmail, cardWidth - 32, 8.5, "regular", 1)
    : [];

  let buyerContentBottom = cardTop + 22 + 19 + buyerNameLines.length * 13;
  if (buyerEmailLines.length > 0) {
    buyerContentBottom += 1 + buyerEmailLines.length * 12;
  }
  buyerContentBottom += 5 + 15 + 14 + Math.max(shippingLines.length, 1) * 11.5;
  const buyerCardHeight = Math.max(122, buyerContentBottom - cardTop + 12);

  const sellerName = seller?.name?.trim() || "Seller information unavailable";
  const sellerEmail = seller?.email?.trim() || "";
  const sellerNameLines = wrapText(sellerName, cardWidth - 32, 10.5, "bold", 2);
  const sellerEmailLines = sellerEmail
    ? wrapText(sellerEmail, cardWidth - 32, 8.5, "regular", 1)
    : [];
  const orderDateLines = wrapText(
    formatPdfDate(order.createdAt),
    cardWidth - 32,
    8.5,
    "regular",
    1,
  );

  let sellerContentBottom = cardTop + 22 + 19 + sellerNameLines.length * 13;
  if (sellerEmailLines.length > 0) {
    sellerContentBottom += 1 + sellerEmailLines.length * 12;
  }
  sellerContentBottom += 5 + 15 + 14 + Math.max(orderDateLines.length, 1) * 11.5;
  const sellerCardHeight = Math.max(122, sellerContentBottom - cardTop + 12);

  const cardHeight = Math.max(buyerCardHeight, sellerCardHeight);

  drawPartyCard({
    canvas,
    x: PAGE_MARGIN,
    top: cardTop,
    width: cardWidth,
    height: cardHeight,
    heading: "BILLED TO",
    name: buyerName,
    email: buyerEmail,
    secondaryLabel: "SHIPPING ADDRESS",
    secondaryLines: shippingLines,
  });

  drawPartyCard({
    canvas,
    x: rightCardX,
    top: cardTop,
    width: cardWidth,
    height: cardHeight,
    heading: "SELLER INFORMATION",
    name: sellerName,
    email: sellerEmail,
    secondaryLabel: "ORDER PLACED",
    secondaryLines: orderDateLines,
  });

  // Order summary table
  let cursorTop = cardTop + cardHeight + 34;
  canvas.text(
    "ORDER SUMMARY",
    PAGE_MARGIN,
    cursorTop,
    10.5,
    "bold",
    PINE,
    "left",
    0.9,
  );
  cursorTop += 12;

  const tableTop = cursorTop;
  const headerHeight = 24;
  const descriptionX = PAGE_MARGIN + 12;
  const listingPriceX = PAGE_MARGIN + CONTENT_WIDTH - 108;
  const amountX = PAGE_MARGIN + CONTENT_WIDTH - 14;
  const descriptionWidth = 250;

  const listingTitle = listing?.title?.trim() || "Listing no longer available";
  const titleLines = wrapText(
    listingTitle,
    descriptionWidth,
    10,
    "bold",
    2,
  );

  const metaParts: string[] = [];
  if (listing?.condition) {
    metaParts.push(
      `Condition: ${
        CONDITION_LABELS[listing.condition] ?? convertCondition(listing.condition)
      }`,
    );
  }
  if (listing?.location?.trim()) {
    metaParts.push(`Location: ${listing.location.trim()}`);
  }
  if (listing?.status) {
    metaParts.push(`Listing Status: ${capitalizeLabel(listing.status)}`);
  }

  const metaLines = wrapText(
    metaParts.join("  |  "),
    descriptionWidth,
    8,
    "regular",
    1,
  );

  const rowHeight =
    12 +
    titleLines.length * 13 +
    (metaLines.length > 0 ? 5 + metaLines.length * 11 : 0) +
    11;

  const tableBottom = tableTop + headerHeight + rowHeight;
  canvas.roundedRect(
    PAGE_MARGIN,
    tableTop,
    CONTENT_WIDTH,
    headerHeight + rowHeight,
    10,
    WHITE,
    SAGE,
    0.75,
  );
  canvas.fillRect(
    PAGE_MARGIN + 0.75,
    tableTop + 0.75,
    CONTENT_WIDTH - 1.5,
    headerHeight - 0.75,
    SAGE,
  );

  const headerBaseline = tableTop + 16;
  canvas.text(
    "DESCRIPTION",
    descriptionX,
    headerBaseline,
    7.5,
    "bold",
    PINE,
    "left",
    0.8,
  );
  canvas.text(
    "LISTING PRICE",
    listingPriceX,
    headerBaseline,
    7.5,
    "bold",
    PINE,
    "right",
    0.8,
  );
  canvas.text(
    "AMOUNT",
    amountX,
    headerBaseline,
    7.5,
    "bold",
    PINE,
    "right",
    0.8,
  );

  const rowTop = tableTop + headerHeight;
  let rowBaseline = rowTop + 22;

  for (const line of titleLines) {
    canvas.text(line, descriptionX, rowBaseline, 10, "bold", CHARCOAL);
    rowBaseline += 13;
  }

  if (metaLines.length > 0) {
    rowBaseline += 1;
    for (const line of metaLines) {
      canvas.text(line, descriptionX, rowBaseline, 8, "regular", MUTED);
      rowBaseline += 11;
    }
  }

  canvas.text(
    listing ? formatPdfAmount(listing.price) : "-",
    listingPriceX,
    rowTop + 22,
    9.5,
    "regular",
    CHARCOAL,
    "right",
  );
  canvas.text(
    formatPdfAmount(order.amount),
    amountX,
    rowTop + 22,
    10,
    "bold",
    PINE,
    "right",
  );

  // Total amount box
  const totalTop = tableBottom + 16;
  const totalHeight = 58;
  canvas.roundedRect(
    PAGE_MARGIN,
    totalTop,
    CONTENT_WIDTH,
    totalHeight,
    10,
    IVORY,
    SAGE,
    0.75,
  );
  canvas.text(
    "TOTAL AMOUNT PAID",
    PAGE_MARGIN + 16,
    totalTop + 23,
    8,
    "bold",
    MUTED,
    "left",
    0.9,
  );
  canvas.text(
    `Payment Status: ${capitalizeLabel(order.paymentStatus)}  |  Order Status: ${capitalizeLabel(order.status)}`,
    PAGE_MARGIN + 16,
    totalTop + 40,
    8.5,
    "regular",
    MUTED,
  );
  canvas.text(
    formatPdfAmount(order.amount),
    PAGE_MARGIN + CONTENT_WIDTH - 16,
    totalTop + 37,
    18,
    "bold",
    PINE,
    "right",
  );

  // Payment and order information
  const infoHeadingTop = totalTop + totalHeight + 34;
  canvas.text(
    "PAYMENT & ORDER INFORMATION",
    PAGE_MARGIN,
    infoHeadingTop,
    10.5,
    "bold",
    PINE,
    "left",
    0.9,
  );

  const infoTop = infoHeadingTop + 12;
  const rows: Array<[string, string]> = [
    ["ORDER ID", order._id],
    ["PAYMENT STATUS", capitalizeLabel(order.paymentStatus)],
    ["ORDER STATUS", capitalizeLabel(order.status)],
    ["ORDER DATE", formatPdfDateTime(order.createdAt)],
    ["LAST UPDATED", formatPdfDateTime(order.updatedAt)],
  ];
  const rowHeightInfo = 26;
  const infoPadding = 8;
  const infoHeight = infoPadding * 2 + rows.length * rowHeightInfo;

  canvas.roundedRect(
    PAGE_MARGIN,
    infoTop,
    CONTENT_WIDTH,
    infoHeight,
    10,
    WHITE,
    SAGE,
    0.75,
  );

  rows.forEach(([label, value], index) => {
    const rowTop = infoTop + infoPadding + index * rowHeightInfo;
    const baseline = rowTop + 17;

    if (index > 0) {
      canvas.line(
        PAGE_MARGIN + 16,
        rowTop,
        PAGE_MARGIN + CONTENT_WIDTH - 16,
        rowTop,
        SAGE,
        0.5,
      );
    }

    canvas.text(
      label,
      PAGE_MARGIN + 16,
      baseline,
      7.5,
      "bold",
      MUTED,
      "left",
      0.7,
    );
    canvas.text(
      value,
      PAGE_MARGIN + CONTENT_WIDTH - 16,
      baseline,
      9.5,
      "regular",
      CHARCOAL,
      "right",
    );
  });

  // Footer
  const footerTop = infoTop + infoHeight + 28;
  canvas.line(
    PAGE_MARGIN,
    footerTop,
    PAGE_WIDTH - PAGE_MARGIN,
    footerTop,
    SAGE,
    0.75,
  );
  canvas.text(
    "Thank you for shopping on Bechedaw.com",
    PAGE_MARGIN,
    footerTop + 22,
    10,
    "bold",
    PINE,
  );
  canvas.text(
    "This receipt confirms payment received for the order above. Keep it for your records.",
    PAGE_MARGIN,
    footerTop + 37,
    8.5,
    "regular",
    MUTED,
  );
  canvas.text(
    "This is a computer-generated receipt and does not require a signature.",
    PAGE_MARGIN,
    footerTop + 50,
    8.5,
    "regular",
    MUTED,
  );
  canvas.text(
    "Page 1 of 1",
    PAGE_WIDTH - PAGE_MARGIN,
    footerTop + 50,
    8,
    "regular",
    MUTED,
    "right",
  );

  return canvas.toString();
}

function convertCondition(condition: string): string {
  return capitalizeLabel(condition);
}

export function buildOrderReceiptPdf(
  order: OrderDetail,
): Uint8Array<ArrayBuffer> {
  const contentStream = buildReceiptContentStream(order);
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    `<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];

  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\n`;
  pdf += `startxref\n${xrefOffset}\n%%EOF\n`;

  return new TextEncoder().encode(pdf);
}

export function downloadOrderReceipt(order: OrderDetail): void {
  const pdfBytes = buildOrderReceiptPdf(order);
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  const objectUrl = URL.createObjectURL(blob);
  const safeOrderId = order._id.replace(/[^a-zA-Z0-9_-]/g, "");
  const link = document.createElement("a");

  link.href = objectUrl;
  link.download = `bechedaw-receipt-${safeOrderId || "order"}.pdf`;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
