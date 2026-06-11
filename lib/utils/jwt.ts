import { NextRequest } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "default_super_secret_key_for_admin_auth_123456789";

function base64urlEncode(str: string): string {
  return btoa(str)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64urlDecode(str: string): string {
  let main = str.replace(/-/g, "+").replace(/_/g, "/");
  while (main.length % 4) {
    main += "=";
  }
  return atob(main);
}

// Convert string to ArrayBuffer
function str2ab(str: string): ArrayBuffer {
  const buf = new ArrayBuffer(str.length);
  const bufView = new Uint8Array(buf);
  for (let i = 0; i < str.length; i++) {
    bufView[i] = str.charCodeAt(i);
  }
  return buf;
}

// Sign JWT using Web Crypto API
export async function signJWT(payload: any, expirySeconds = 86400): Promise<string> {
  const header = { alg: "HS256", typ: "JWT" };
  const exp = Math.floor(Date.now() / 1000) + expirySeconds;
  const fullPayload = { ...payload, exp };

  const encodedHeader = base64urlEncode(JSON.stringify(header));
  const encodedPayload = base64urlEncode(JSON.stringify(fullPayload));
  const message = `${encodedHeader}.${encodedPayload}`;

  const key = await crypto.subtle.importKey(
    "raw",
    str2ab(JWT_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    str2ab(message)
  );

  const signatureArray = Array.from(new Uint8Array(signatureBuffer));
  const signatureStr = signatureArray.map(b => String.fromCharCode(b)).join("");
  const encodedSignature = base64urlEncode(signatureStr);

  return `${message}.${encodedSignature}`;
}

// Verify JWT using Web Crypto API
export async function verifyJWT(token: string): Promise<any | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, encodedSignature] = parts;
    const message = `${encodedHeader}.${encodedPayload}`;

    const key = await crypto.subtle.importKey(
      "raw",
      str2ab(JWT_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const signatureStr = base64urlDecode(encodedSignature);
    const signatureBuffer = str2ab(signatureStr);

    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      signatureBuffer,
      str2ab(message)
    );

    if (!isValid) return null;

    const payload = JSON.parse(base64urlDecode(encodedPayload));
    if (payload.exp && Date.now() / 1000 > payload.exp) {
      return null; // Expired
    }

    return payload;
  } catch (err) {
    return null;
  }
}

// Utility function to check if the request is authenticated as admin
export async function isAdmin(req: NextRequest): Promise<boolean> {
  const adminToken = req.cookies.get("admin_token")?.value;
  if (!adminToken) return false;
  
  const decoded = await verifyJWT(adminToken);
  return !!decoded;
}
