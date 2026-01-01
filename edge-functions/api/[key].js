
export async function onRequest(context) {
  const { request, env, params } = context;
  const { key } = params;

  // CORS headers
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-KV-KEY",
  };

  // Handle OPTIONS
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  // Authentication
  const authKey = env.KV_AUTH_SECRET;
  const headerKey = request.headers.get("X-KV-KEY");

  if (!authKey) {
    return new Response(
      JSON.stringify({ error: "Server configuration error: KV_AUTH_SECRET not set" }),
      { status: 500, headers: { ...corsHeaders, "content-type": "application/json" } }
    );
  }

  if (headerKey !== authKey) {
    return new Response(
      JSON.stringify({ error: "Unauthorized" }),
      { status: 401, headers: { ...corsHeaders, "content-type": "application/json" } }
    );
  }

  try {
    switch (request.method) {
      case "GET": {
        const value = await debugvar.get(key);
        if (value === null) {
          return new Response(JSON.stringify({ error: "Key not found" }), {
            status: 404,
            headers: { ...corsHeaders, "content-type": "application/json" },
          });
        }
        // Try to parse JSON to return it as JSON object, or return as string?
        // Requirement says: "Get KV value".
        // If the value was stored as JSON string, we might want to return it as JSON.
        // But to be safe, let's return it as is, or if it looks like JSON, parse it.
        // However, standard KV stores usually return the raw value.
        // But since POST/PUT require JSON body, we likely store JSON.
        // Let's assume we store the raw stringified JSON and return it directly.
        // Note: KV.get returns string by default (or stream/arrayBuffer).
        
        return new Response(value, {
          status: 200,
          headers: { ...corsHeaders, "content-type": "application/json" },
        });
      }

      case "POST": {
        // Create - fail if exists
        const existing = await debugvar.get(key);
        if (existing !== null) {
          return new Response(JSON.stringify({ error: "Key already exists" }), {
            status: 409,
            headers: { ...corsHeaders, "content-type": "application/json" },
          });
        }

        let body;
        try {
          body = await request.json();
        } catch (e) {
          return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
            status: 400,
            headers: { ...corsHeaders, "content-type": "application/json" },
          });
        }

        await debugvar.put(key, JSON.stringify(body));
        return new Response(JSON.stringify({ success: true, action: "created" }), {
          status: 201,
          headers: { ...corsHeaders, "content-type": "application/json" },
        });
      }

      case "PUT": {
        // Update - fail if NOT exists
        const existing = await debugvar.get(key);
        if (existing === null) {
          return new Response(JSON.stringify({ error: "Key not found" }), {
            status: 404,
            headers: { ...corsHeaders, "content-type": "application/json" },
          });
        }

        let body;
        try {
          body = await request.json();
        } catch (e) {
          return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
            status: 400,
            headers: { ...corsHeaders, "content-type": "application/json" },
          });
        }

        await debugvar.put(key, JSON.stringify(body));
        return new Response(JSON.stringify({ success: true, action: "updated" }), {
          status: 200,
          headers: { ...corsHeaders, "content-type": "application/json" },
        });
      }

      case "DELETE": {
        await debugvar.delete(key);
        return new Response(null, {
          status: 204,
          headers: corsHeaders,
        });
      }

      default:
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: { ...corsHeaders, "content-type": "application/json" },
        });
    }
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "content-type": "application/json" },
    });
  }
}
