import '#nitro-internal-pollyfills';

import { useNitroApp } from 'nitropack/runtime';

const nitroApp = useNitroApp();

export default function fetch(event: { request: any; env: Record<string, any> }) {
  const { request, env } = event;
  const url = new URL(
    request.url,
    request.headers['x-forwarded-proto'] +
      '://' +
      (request.headers['x-forwarded-host'] || request.headers['host'])
  );

  return nitroApp.localFetch(request.url, {
    body: request.body,
    host: url.hostname,
    protocol: url.protocol,
    headers: request.headers,
    method: request.method,
    context: {
      _platform: {
        edgeone: {
          env
        }
      }
    }
  });
}
