import http.server
import socketserver
import mimetypes

PORT = 8000

# Explicitly map CSS and JS extensions
mimetypes.init()
mimetypes.add_type('text/css', '.css')
mimetypes.add_type('application/javascript', '.js')

class MIMEOverrideHandler(http.server.SimpleHTTPRequestHandler):
    pass

# Directly override extensions_map in the handler
MIMEOverrideHandler.extensions_map.update({
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.html': 'text/html',
})

socketserver.TCPServer.allow_reuse_address = True

print(f"Server is starting on port {PORT}")
try:
    with socketserver.TCPServer(("", PORT), MIMEOverrideHandler) as httpd:
        print(f"Serving at http://localhost:{PORT}")
        httpd.serve_forever()
except Exception as e:
    print(f"Server error: {e}")
