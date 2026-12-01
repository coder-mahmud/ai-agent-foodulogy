type MetaEntry = {
  key?: string;
  value?: unknown;
};

type AttributionData = Record<string, unknown>;

function asObject(value: unknown): AttributionData {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as AttributionData;
  }

  return {};
}

function cleanString(value: unknown): string | null {
  if (value === null || value === undefined) return null;

  const result = String(value).trim();

  if (!result || /^(undefined|null)$/i.test(result)) {
    return null;
  }

  return result;
}

function parseInteger(value: unknown): number | null {
  const cleaned = cleanString(value);
  if (!cleaned) return null;

  const parsed = Number.parseInt(cleaned, 10);

  return Number.isFinite(parsed) ? parsed : null;
}

function getMetaValue(
  metadata: MetaEntry[],
  key: string
): unknown {
  return metadata.find((item) => item.key === key)?.value;
}

// Parse PYS format:
// utm_source:fb|utm_medium:paid|utm_campaign:123
function parsePysUtm(value: unknown) {
  const result: Record<string, string | null> = {};

  const raw = cleanString(value);
  if (!raw) return result;

  for (const part of raw.split("|")) {
    const index = part.indexOf(":");
    if (index === -1) continue;

    const key = part.slice(0, index).trim();
    const val = cleanString(part.slice(index + 1));

    if (key) result[key] = val;
  }

  return result;
}

function cleanPysId(value: unknown): string | null {
  const raw = cleanString(value);
  if (!raw) return null;

  const validParts = raw.split("|").filter((part) => {
    const index = part.indexOf(":");

    return index !== -1 &&
      cleanString(part.slice(index + 1)) !== null;
  });

  return validParts.length ? validParts.join("|") : null;
}

function getPysTouch(
  data: AttributionData,
  prefix: "first" | "last"
) {
  const isFirst = prefix === "first";

  const source = isFirst ? "pys_source" : "last_pys_source";
  const landing = isFirst ? "pys_landing" : "last_pys_landing";
  const utm = isFirst ? "pys_utm" : "last_pys_utm";
  const utmId = isFirst ? "pys_utm_id" : "last_pys_utm_id";

  const parsed = parsePysUtm(data[utm]);

  return {
    source: cleanString(data[source]),
    landing: cleanString(data[landing]),
    utmSource: parsed.utm_source ?? null,
    utmMedium: parsed.utm_medium ?? null,
    utmCampaign: parsed.utm_campaign ?? null,
    utmId: parsed.utm_id ?? null,
    utmContent: parsed.utm_content ?? null,
    utmTerm: parsed.utm_term ?? null,
    pysUtmId: cleanPysId(data[utmId]),
  };
}

function completenessScore(data: {
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmId: string | null;
  utmContent: string | null;
  utmTerm: string | null;
}) {
  // Identifiers carry more weight than descriptive fields.
  return (
    (data.utmId ? 5 : 0) +
    (data.utmCampaign ? 4 : 0) +
    (data.utmContent ? 3 : 0) +
    (data.utmTerm ? 3 : 0) +
    (data.utmSource ? 2 : 0) +
    (data.utmMedium ? 2 : 0)
  );
}

export function extractOrderAttribution(metaData: unknown) {
  const metadata = Array.isArray(metaData)
    ? (metaData as MetaEntry[])
    : [];

  // 1. WooCommerce Native Attribution
  const native = {
    sourceType: cleanString(
      getMetaValue(metadata, "_wc_order_attribution_source_type")
    ),
    utmSource: cleanString(
      getMetaValue(metadata, "_wc_order_attribution_utm_source")
    ),
    utmMedium: cleanString(
      getMetaValue(metadata, "_wc_order_attribution_utm_medium")
    ),
    utmCampaign: cleanString(
      getMetaValue(metadata, "_wc_order_attribution_utm_campaign")
    ),
    utmId: cleanString(
      getMetaValue(metadata, "_wc_order_attribution_utm_id")
    ),
    utmContent: cleanString(
      getMetaValue(metadata, "_wc_order_attribution_utm_content")
    ),
    utmTerm: cleanString(
      getMetaValue(metadata, "_wc_order_attribution_utm_term")
    ),
    referrer: cleanString(
      getMetaValue(metadata, "_wc_order_attribution_referrer")
    ),
    deviceType: cleanString(
      getMetaValue(metadata, "_wc_order_attribution_device_type")
    ),
    userAgent: cleanString(
      getMetaValue(metadata, "_wc_order_attribution_user_agent")
    ),
    sessionEntry: cleanString(
      getMetaValue(metadata, "_wc_order_attribution_session_entry")
    ),
    sessionStartTime: cleanString(
      getMetaValue(metadata, "_wc_order_attribution_session_start_time")
    ),
    sessionCount: parseInteger(
      getMetaValue(metadata, "_wc_order_attribution_session_count")
    ),
    sessionPages: parseInteger(
      getMetaValue(metadata, "_wc_order_attribution_session_pages")
    ),
  };

  // 2. PixelYourSite
  const pysData = asObject(
    getMetaValue(metadata, "pys_enrich_data")
  );

  const firstTouch = getPysTouch(pysData, "first");
  const lastTouch = getPysTouch(pysData, "last");

  // 3. Compare provider completeness.
  // Use PYS last-touch for normalized attribution.
  const nativeScore = completenessScore(native);

  const pysLastScore = completenessScore(lastTouch);
  const pysFirstScore = completenessScore(firstTouch);

  // Prefer last-touch PYS. Use first-touch only if last-touch
  // has no useful UTM data.
  const pysSelected = pysLastScore > 0
    ? lastTouch
    : firstTouch;

  const pysScore = Math.max(pysLastScore, pysFirstScore);

  const selectedProvider =
    nativeScore >= pysScore && nativeScore > 0
      ? "woocommerce"
      : pysScore > 0
        ? "pixelyoursite"
        : null;

  const selected =
    selectedProvider === "woocommerce"
      ? native
      : selectedProvider === "pixelyoursite"
        ? pysSelected
        : null;

  // 4. Field-level fallback.
  const normalized = {
    utmSource: selected?.utmSource ?? native.utmSource ?? pysSelected.utmSource,
    utmMedium: selected?.utmMedium ?? native.utmMedium ?? pysSelected.utmMedium,
    utmCampaign: selected?.utmCampaign ?? native.utmCampaign ?? pysSelected.utmCampaign,
    utmId: selected?.utmId ?? native.utmId ?? pysSelected.utmId,
    utmContent: selected?.utmContent ?? native.utmContent ?? pysSelected.utmContent,
    utmTerm: selected?.utmTerm ?? native.utmTerm ?? pysSelected.utmTerm,
  };

  return {
    ...normalized,
    attributionProvider: selectedProvider,

    // Normalized context
    landingPage: native.sessionEntry ?? pysSelected.landing,
    referrer: native.referrer,
    deviceType: native.deviceType,

    // Native WooCommerce
    sourceType: native.sourceType,
    nativeUtmSource: native.utmSource,
    nativeUtmMedium: native.utmMedium,
    nativeUtmCampaign: native.utmCampaign,
    nativeUtmId: native.utmId,
    nativeUtmContent: native.utmContent,
    nativeUtmTerm: native.utmTerm,
    nativeReferrer: native.referrer,
    nativeDeviceType: native.deviceType,
    nativeUserAgent: native.userAgent,
    sessionEntry: native.sessionEntry,
    sessionStartTime: native.sessionStartTime,
    sessionCount: native.sessionCount,
    sessionPages: native.sessionPages,

    // PYS first-touch
    pysSource: firstTouch.source,
    pysLanding: firstTouch.landing,
    pysUtmSource: firstTouch.utmSource,
    pysUtmMedium: firstTouch.utmMedium,
    pysUtmCampaign: firstTouch.utmCampaign,
    pysUtmId: firstTouch.pysUtmId,
    pysUtmContent: firstTouch.utmContent,
    pysUtmTerm: firstTouch.utmTerm,

    // PYS last-touch
    lastPysSource: lastTouch.source,
    lastPysLanding: lastTouch.landing,
    lastPysUtmSource: lastTouch.utmSource,
    lastPysUtmMedium: lastTouch.utmMedium,
    lastPysUtmCampaign: lastTouch.utmCampaign,
    lastPysUtmId: lastTouch.pysUtmId,
    lastPysUtmContent: lastTouch.utmContent,
    lastPysUtmTerm: lastTouch.utmTerm,

    pysBrowserTime: cleanString(pysData.pys_browser_time),
  };
}
