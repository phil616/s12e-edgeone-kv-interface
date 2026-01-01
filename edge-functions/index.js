
export async function onRequest() {
  const openApiSpec = {
    openapi: "3.0.0",
    info: {
      title: "EdgeOne边缘KV存储的接口抽象",
      description: "一个用Edge Functions实现的，轻量级的，无服务器的Key-Value存储接口抽象。<br><br>[GitHub仓库](https://github.com/phil616/s12e-edgeone-kv-interface)",
      version: "1.0.0",
    },
    servers: [
      {
        url: "/",
        description: "Current Server",
      },
    ],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: "apiKey",
          in: "header",
          name: "X-KV-KEY",
        },
      },
    },
    security: [
      {
        ApiKeyAuth: [],
      },
    ],
    paths: {
      "/api/{key}": {
        parameters: [
          {
            name: "key",
            in: "path",
            required: true,
            schema: {
              type: "string",
            },
            description: "The key identifier",
          },
        ],
        get: {
          summary: "Get KV value",
          description: "Retrieve the value associated with a key.",
          responses: {
            "200": {
              description: "Successful operation",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    example: { "some": "value" },
                  },
                },
              },
            },
            "404": {
              description: "Key not found",
            },
          },
        },
        post: {
          summary: "Create KV value",
          description: "Create a new key-value pair. Fails if key already exists.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  example: { "name": "Alice", "age": 30 },
                },
              },
            },
          },
          responses: {
            "201": {
              description: "Created successfully",
            },
            "409": {
              description: "Key already exists",
            },
            "400": {
              description: "Invalid JSON body",
            },
          },
        },
        put: {
          summary: "Update KV value",
          description: "Update an existing key-value pair. Fails if key does not exist.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  example: { "name": "Alice", "age": 31 },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Updated successfully",
            },
            "404": {
              description: "Key not found",
            },
            "400": {
              description: "Invalid JSON body",
            },
          },
        },
        delete: {
          summary: "Delete KV value",
          description: "Delete a key-value pair.",
          responses: {
            "204": {
              description: "Deleted successfully",
            },
          },
        },
      },
    },
  };

  const html = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <title>KV Store API Docs</title>
    <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
    <link rel="icon" type="image/png" href="https://unpkg.com/swagger-ui-dist@5/favicon-32x32.png" sizes="32x32" />
    <link rel="icon" type="image/png" href="https://unpkg.com/swagger-ui-dist@5/favicon-16x16.png" sizes="16x16" />
    <style>
      html { box-sizing: border-box; overflow: -moz-scrollbars-vertical; overflow-y: scroll; }
      *, *:before, *:after { box-sizing: inherit; }
      body { margin: 0; background: #fafafa; }
    </style>
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js" crossorigin></script>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-standalone-preset.js" crossorigin></script>
    <script>
    window.onload = function() {
      const spec = ${JSON.stringify(openApiSpec)};
      
      // Begin Swagger UI call region
      const ui = SwaggerUIBundle({
        spec: spec,
        dom_id: '#swagger-ui',
        deepLinking: true,
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIStandalonePreset
        ],
        plugins: [
          SwaggerUIBundle.plugins.DownloadUrl
        ],
        layout: "StandaloneLayout"
      });
      // End Swagger UI call region

      window.ui = ui;
    };
  </script>
  </body>
</html>
  `;

  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=UTF-8",
    },
  });
}
