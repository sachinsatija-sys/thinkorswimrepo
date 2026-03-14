import { Router, type IRouter } from "express";
import {
  GetSchwabAuthStatusResponse,
  ConnectSchwabResponse,
  SchwabCallbackResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const SCHWAB_CLIENT_ID = process.env.SCHWAB_CLIENT_ID;
const SCHWAB_CLIENT_SECRET = process.env.SCHWAB_CLIENT_SECRET;
const SCHWAB_REDIRECT_URI = process.env.SCHWAB_REDIRECT_URI || "http://localhost/api/schwab/callback";

let storedAccessToken: string | null = null;
let storedRefreshToken: string | null = null;
let tokenExpiry: Date | null = null;
let lastSynced: string | null = null;
let accountId: string | null = null;
let accountName: string | null = null;

export function isConnected(): boolean {
  return !!(storedAccessToken && tokenExpiry && tokenExpiry > new Date());
}

export function getAccessToken(): string | null {
  return storedAccessToken;
}

router.get("/auth-status", (_req, res) => {
  const connected = isConnected();
  const usingMockData = !connected || !SCHWAB_CLIENT_ID;

  const data = GetSchwabAuthStatusResponse.parse({
    connected,
    accountId: connected ? accountId : null,
    accountName: connected ? accountName : null,
    lastSynced: connected ? lastSynced : null,
    usingMockData,
  });

  res.json(data);
});

router.post("/connect", (_req, res) => {
  if (!SCHWAB_CLIENT_ID) {
    const data = ConnectSchwabResponse.parse({
      authUrl: "/api/schwab/callback?mock=true",
    });
    return res.json(data);
  }

  const params = new URLSearchParams({
    response_type: "code",
    client_id: SCHWAB_CLIENT_ID,
    redirect_uri: SCHWAB_REDIRECT_URI,
    scope: "readonly",
  });

  const authUrl = `https://api.schwabapi.com/v1/oauth/authorize?${params.toString()}`;
  const data = ConnectSchwabResponse.parse({ authUrl });
  res.json(data);
});

router.get("/callback", async (req, res) => {
  const { code, error, mock } = req.query as Record<string, string>;

  if (mock === "true") {
    storedAccessToken = "mock_token";
    tokenExpiry = new Date(Date.now() + 3600 * 1000);
    lastSynced = new Date().toISOString();
    accountId = "MOCK-ACCOUNT";
    accountName = "Demo Account (Mock)";

    const data = SchwabCallbackResponse.parse({
      success: true,
      message: "Connected with mock data",
    });
    return res.json(data);
  }

  if (error) {
    const data = SchwabCallbackResponse.parse({
      success: false,
      message: `OAuth error: ${error}`,
    });
    return res.status(400).json(data);
  }

  if (!code || !SCHWAB_CLIENT_ID || !SCHWAB_CLIENT_SECRET) {
    const data = SchwabCallbackResponse.parse({
      success: false,
      message: "Missing authorization code or credentials",
    });
    return res.status(400).json(data);
  }

  try {
    const credentials = Buffer.from(`${SCHWAB_CLIENT_ID}:${SCHWAB_CLIENT_SECRET}`).toString("base64");
    const tokenRes = await fetch("https://api.schwabapi.com/v1/oauth/token", {
      method: "POST",
      headers: {
        "Authorization": `Basic ${credentials}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: SCHWAB_REDIRECT_URI,
      }),
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      throw new Error(`Token exchange failed: ${errText}`);
    }

    const tokenData = await tokenRes.json() as {
      access_token: string;
      refresh_token: string;
      expires_in: number;
    };

    storedAccessToken = tokenData.access_token;
    storedRefreshToken = tokenData.refresh_token;
    tokenExpiry = new Date(Date.now() + tokenData.expires_in * 1000);
    lastSynced = new Date().toISOString();

    // Fetch account info
    const acctRes = await fetch("https://api.schwabapi.com/trader/v1/accounts", {
      headers: { Authorization: `Bearer ${storedAccessToken}` },
    });

    if (acctRes.ok) {
      const accounts = await acctRes.json() as Array<{
        securitiesAccount?: { accountNumber?: string; type?: string };
      }>;
      if (accounts.length > 0) {
        accountId = accounts[0]?.securitiesAccount?.accountNumber || null;
        accountName = `Schwab ${accounts[0]?.securitiesAccount?.type || "Account"}`;
      }
    }

    const data = SchwabCallbackResponse.parse({
      success: true,
      message: "Connected to Schwab successfully",
    });
    res.json(data);
  } catch (err) {
    const data = SchwabCallbackResponse.parse({
      success: false,
      message: err instanceof Error ? err.message : "Unknown error",
    });
    res.status(500).json(data);
  }
});

export default router;
