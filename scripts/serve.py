"""Static file server for `npm run demo`'s built dist/ — a plain
`python3 -m http.server` sends no Cache-Control header at all, which let
this workshop's CloudFront distribution cache index.html (and the hashed
JS/CSS it references) at the edge indefinitely. Every later `npm run demo`
rebuild then kept getting served the *old* cached bundle through
$WORKSHOP_URL/app/8510/ — direct requests to 127.0.0.1:8510 showed the new
build, but the proxied browser never saw it. no-store on every response
avoids that; this is a demo server, not a CDN-fronted production asset host,
so there's no caching perf tradeoff worth making here.
"""
import http.server
import sys


class NoStoreHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8510
    http.server.test(HandlerClass=NoStoreHandler, port=port, bind="127.0.0.1")
