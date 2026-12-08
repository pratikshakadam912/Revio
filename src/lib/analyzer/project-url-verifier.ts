import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export type ProjectDeploymentStatus =
  | "PENDING"
  | "LIVE"
  | "UNAVAILABLE"
  | "NOT_PROVIDED"
  | "COULD_NOT_VERIFY";

type VerificationResult = {
  status: ProjectDeploymentStatus;
  checkedUrl: string;
  httpStatus: number | null;
};

const TIMEOUT_MS = 7000;
const MAX_REDIRECTS = 3;

function isPrivateIPv4(ip: string): boolean {
  const parts = ip.split(".").map(Number);

  if (parts.length !== 4 || parts.some((part) => part < 0 || part > 255)) {
    return true;
  }

  const [a, b] = parts;

  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    a >= 224 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 198 && (b === 18 || b === 19))
  );
}

function isPrivateIP(ip: string): boolean {
  const version = isIP(ip);

  if (version === 4) {
    return isPrivateIPv4(ip);
  }

  if (version === 6) {
    const normalized = ip.toLowerCase();

    return (
      normalized === "::" ||
      normalized === "::1" ||
      normalized.startsWith("fc") ||
      normalized.startsWith("fd") ||
      normalized.startsWith("fe8") ||
      normalized.startsWith("fe9") ||
      normalized.startsWith("fea") ||
      normalized.startsWith("feb") ||
      normalized.startsWith("::ffff:")
    );
  }

  return true;
}

async function validatePublicUrl(value: string): Promise<URL | null> {
  try {
    const url = new URL(value);

    if (!["http:", "https:"].includes(url.protocol)) {
      return null;
    }

    if (
      !url.hostname ||
      url.username ||
      url.password ||
      url.hostname === "localhost" ||
      url.hostname.endsWith(".localhost") ||
      url.hostname.endsWith(".local")
    ) {
      return null;
    }

    const hostname = url.hostname.replace(/^\[|\]$/g, "");

    if (isIP(hostname)) {
      return isPrivateIP(hostname) ? null : url;
    }

    const addresses = await lookup(hostname, { all: true });

    if (
      addresses.length === 0 ||
      addresses.some((address) => isPrivateIP(address.address))
    ) {
      return null;
    }

    return url;
  } catch {
    return null;
  }
}

async function requestUrl(url: URL, method: "HEAD" | "GET"): Promise<Response> {
  return fetch(url, {
    method,
    redirect: "manual",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: {
      "User-Agent": "Revio-Project-URL-Checker/1.0",
      ...(method === "GET" ? { Range: "bytes=0-0" } : {}),
    },
  });
}

export async function verifyProjectUrl(
  value: string,
): Promise<VerificationResult> {
  const originalUrl = value.trim();

  if (!originalUrl) {
    return {
      status: "NOT_PROVIDED",
      checkedUrl: "",
      httpStatus: null,
    };
  }

  let currentUrl = originalUrl;

  try {
    for (
      let redirectCount = 0;
      redirectCount <= MAX_REDIRECTS;
      redirectCount++
    ) {
      const validatedUrl = await validatePublicUrl(currentUrl);

      if (!validatedUrl) {
        return {
          status: "COULD_NOT_VERIFY",
          checkedUrl: currentUrl,
          httpStatus: null,
        };
      }

      let response = await requestUrl(validatedUrl, "HEAD");

      if (response.status === 405 || response.status === 501) {
        await response.body?.cancel();
        response = await requestUrl(validatedUrl, "GET");
      }

      const status = response.status;
      const location = response.headers.get("location");

      await response.body?.cancel();

      if (status >= 300 && status < 400 && location) {
        if (redirectCount === MAX_REDIRECTS) {
          return {
            status: "COULD_NOT_VERIFY",
            checkedUrl: validatedUrl.toString(),
            httpStatus: status,
          };
        }

        currentUrl = new URL(location, validatedUrl).toString();
        continue;
      }

      if (status >= 200 && status < 300) {
        return {
          status: "LIVE",
          checkedUrl: validatedUrl.toString(),
          httpStatus: status,
        };
      }

      if (status === 401 || status === 403) {
        return {
          status: "COULD_NOT_VERIFY",
          checkedUrl: validatedUrl.toString(),
          httpStatus: status,
        };
      }

      return {
        status: "UNAVAILABLE",
        checkedUrl: validatedUrl.toString(),
        httpStatus: status,
      };
    }

    return {
      status: "COULD_NOT_VERIFY",
      checkedUrl: currentUrl,
      httpStatus: null,
    };
  } catch {
    return {
      status: "COULD_NOT_VERIFY",
      checkedUrl: currentUrl,
      httpStatus: null,
    };
  }
}
