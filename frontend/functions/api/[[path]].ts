interface Env {
  BACKEND_URL?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

/**
 * Cloudflare Pages Function que proxea /api/* hacia el backend en Render.
 * Mantiene el mismo origen (eventpass.zotti.com.ar) para que las cookies
 * de Better Auth sigan siendo first-party y no se requiera CORS.
 */
export async function onRequest(context: PagesContext): Promise<Response> {
  const backendUrl = context.env.BACKEND_URL?.replace(/\/+$/, "");

  if (!backendUrl) {
    return new Response(
      JSON.stringify({
        error: "BACKEND_URL environment variable is not configured in Cloudflare Pages.",
      }),
      {
        status: 500,
        headers: { "content-type": "application/json" },
      },
    );
  }

  const incomingUrl = new URL(context.request.url);
  const targetUrl = `${backendUrl}${incomingUrl.pathname}${incomingUrl.search}`;

  const headers = new Headers(context.request.headers);
  headers.delete("host");
  headers.set("x-forwarded-host", incomingUrl.host);
  headers.set("x-forwarded-proto", incomingUrl.protocol.replace(":", ""));

  const method = context.request.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";

  const upstreamResponse = await fetch(targetUrl, {
    method,
    headers,
    body: hasBody ? context.request.body : undefined,
    redirect: "manual",
  });

  return new Response(upstreamResponse.body, {
    status: upstreamResponse.status,
    statusText: upstreamResponse.statusText,
    headers: upstreamResponse.headers,
  });
}
