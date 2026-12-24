"""Cria a chave de assinatura do APK em keystore/imagemeacao.p12.
GUARDE O ARQUIVO E A SENHA EM LUGAR PRIVADO. Quem tem a chave assina APKs como se fosse você, e sem ela
você não consegue publicar atualizações que instalam por cima da versão anterior.
Uso: IA_KS_PASS='sua-senha' python tools/make_keystore.py"""
import datetime, os, sys
from cryptography import x509
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives.serialization import pkcs12, BestAvailableEncryption
from cryptography.x509.oid import NameOID
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pw = os.environ.get('IA_KS_PASS')
if not pw: sys.exit('Defina IA_KS_PASS com a senha da chave.')
path = os.path.join(ROOT, 'keystore', 'imagemeacao.p12')
if os.path.exists(path): sys.exit('Já existe %s. Não vou sobrescrever.' % path)
os.makedirs(os.path.dirname(path), exist_ok=True)
key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, 'Imagem e Acao'), x509.NameAttribute(NameOID.COUNTRY_NAME, 'BR')])
now = datetime.datetime.now(datetime.timezone.utc)
cert = (x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key())
        .serial_number(x509.random_serial_number()).not_valid_before(now - datetime.timedelta(days=1))
        .not_valid_after(now + datetime.timedelta(days=365 * 30)).sign(key, hashes.SHA256()))
open(path, 'wb').write(pkcs12.serialize_key_and_certificates(b'imagemeacao', key, cert, None, BestAvailableEncryption(pw.encode())))
print('Chave criada em', path)
