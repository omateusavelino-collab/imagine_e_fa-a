"""Monta e assina o APK (esquemas v1 e v2) sem o Android SDK.
Requisitos: Python 3 com 'cryptography', e 'jarsigner' (vem com o JDK) no PATH.
Uso:  python tools/build_html.py   (antes, para gerar o index.html)
      IA_KS_PASS='sua-senha' python tools/build_apk.py
Variáveis: IA_KEYSTORE (padrão: keystore/imagemeacao.p12), IA_KS_PASS (obrigatória)."""
import glob, hashlib, json, os, shutil, struct, subprocess, sys, tempfile, zlib
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from apksign import readzip, writezip, v2_sign
from axml import edit_axml, edit_arsc, check_chunks
from cryptography.hazmat.primitives.serialization import pkcs12, Encoding

ver = json.load(open(os.path.join(ROOT, 'version.json'), encoding='utf-8'))
pw = os.environ.get('IA_KS_PASS')
ks = os.environ.get('IA_KEYSTORE', os.path.join(ROOT, 'keystore', 'imagemeacao.p12'))
if not pw: sys.exit('Defina IA_KS_PASS com a senha da chave.')
if not os.path.exists(ks): sys.exit('Chave não encontrada em %s. Rode tools/make_keystore.py ou aponte IA_KEYSTORE.' % ks)
if len(ver['name']) != 5: sys.exit('O nome da versão precisa ter 5 caracteres (ex.: 2.0.0).')
if not os.path.exists(os.path.join(ROOT, 'index.html')): sys.exit('Rode antes: python tools/build_html.py')
BASE = os.path.join(ROOT, 'android', 'base'); DIST = os.path.join(ROOT, 'dist'); os.makedirs(DIST, exist_ok=True)
tmp = tempfile.mkdtemp()
OLD_PKG = 'com.impostor.jogo'   # pacote das classes Java do casco (a classe continua com esse nome)

# manifesto: pacote, atividade com nome completo, versão
man = edit_axml(open(os.path.join(BASE, 'AndroidManifest.xml'), 'rb').read(),
                {OLD_PKG: ver['package'], '.MainActivity': OLD_PKG + '.MainActivity', '1.0.1': ver['name']})
man = bytearray(man); hits = []
pool_end = 8 + struct.unpack_from('<I', man, 12)[0]
for i in range(pool_end, len(man) - 20, 4):
    ns, nm, raw = struct.unpack_from('<iii', man, i); sz, r0, ty, dat = struct.unpack_from('<HBBi', man, i + 12)
    if nm == 7 and sz == 8 and ty == 0x10 and raw == -1: hits.append(i + 16)
assert len(hits) == 1, 'versionCode não encontrado'
struct.pack_into('<i', man, hits[0], ver['code']); check_chunks(bytes(man), 8)
arsc = edit_arsc(open(os.path.join(BASE, 'resources.arsc'), 'rb').read(), {'Impostor': ver['label']}, ver['package']); check_chunks(arsc, 12)
# dex: cor das barras de status e de navegação + checksums
dex = bytearray(open(os.path.join(BASE, 'classes.dex'), 'rb').read())
old = bytes.fromhex('26120fff'); c = bytes.fromhex(ver['bar_color'])
assert dex.count(old) == 1, 'constante de cor não encontrada'
dex = bytearray(bytes(dex).replace(old, bytes([c[2], c[1], c[0], 0xff])))
dex[12:32] = hashlib.sha1(bytes(dex[32:])).digest(); struct.pack_into('<I', dex, 8, zlib.adler32(bytes(dex[12:])) & 0xffffffff)

E = [('AndroidManifest.xml', bytes(man), 8)]
for f in sorted(glob.glob(BASE + '/mipmap-anydpi-v26/*.xml')): E.append(('res/mipmap-anydpi-v26/' + os.path.basename(f), open(f, 'rb').read(), 8))
for f in sorted(glob.glob(os.path.join(ROOT, 'android', 'icons', 'mipmap-*', '*.png'))):
    E.append(('res/' + f.split(os.sep + 'icons' + os.sep)[1].replace(os.sep, '/'), open(f, 'rb').read(), 0))
E.append(('resources.arsc', arsc, 0))
E.append(('assets/index.html', open(os.path.join(ROOT, 'index.html'), 'rb').read(), 8))
E.append(('classes.dex', bytes(dex), 8))
writezip(E, tmp + '/unsigned.apk')
if not shutil.which('jarsigner'): sys.exit('jarsigner não encontrado. Instale um JDK.')
shutil.copy(tmp + '/unsigned.apk', tmp + '/v1.apk')
subprocess.run(['jarsigner', '-keystore', ks, '-storetype', 'PKCS12', '-storepass', pw, '-keypass', pw, '-sigfile', 'IMAGEMEACAO',
                '-digestalg', 'SHA-256', '-sigalg', 'SHA256withRSA', tmp + '/v1.apk', 'imagemeacao'], check=True, capture_output=True)
ents = [(n, d, 0 if n == 'resources.arsc' or n.endswith('.png') else 8) for n, d, _ in readzip(tmp + '/v1.apk')]
writezip(ents, tmp + '/v1aligned.apk')
p = pkcs12.load_key_and_certificates(open(ks, 'rb').read(), pw.encode())
out = os.path.join(DIST, 'Imagem-e-Acao-v%s.apk' % ver['name'])
v2_sign(tmp + '/v1aligned.apk', out, p[1].public_bytes(Encoding.DER), p[0])
shutil.rmtree(tmp)
print('APK gerado:', out, os.path.getsize(out), 'bytes')
