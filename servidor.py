# Servidor local sin caché, en el primer puerto libre desde 8030.
import functools, http.server, os, socket, urllib.request, webbrowser

CDN = 'https://cdn.jsdelivr.net/npm/three@0.160.0/'
LIBS = {'/vendor/three.module.js': 'build/three.module.js',
        '/vendor/addons/controls/OrbitControls.js': 'examples/jsm/controls/OrbitControls.js'}

class SinCache(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        ruta = self.path.split('?')[0]
        destino = os.path.join(self.directory, *ruta.split('/'))
        if ruta in LIBS and not os.path.exists(destino):
            try:
                datos = urllib.request.urlopen(CDN + LIBS[ruta], timeout=30).read()
                os.makedirs(os.path.dirname(destino), exist_ok=True)
                with open(destino, 'wb') as f:
                    f.write(datos)
            except OSError as error:
                print('No se pudo descargar', ruta, error)
        super().do_GET()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

def libre(p):
    with socket.socket() as s:
        s.settimeout(0.3)
        return s.connect_ex(('127.0.0.1', p)) != 0

carpeta = os.path.dirname(os.path.abspath(__file__))
puerto = next(p for p in range(8030, 8060) if libre(p))
http.server.ThreadingHTTPServer.allow_reuse_address = False
srv = http.server.ThreadingHTTPServer(('127.0.0.1', puerto), functools.partial(SinCache, directory=carpeta))
url = f'http://127.0.0.1:{puerto}/index.html'
print('EM LAB 3D en', url, '\\nCarpeta:', carpeta)
webbrowser.open(url)
srv.serve_forever()