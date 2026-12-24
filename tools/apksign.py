import struct,hashlib,zlib
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.asymmetric import padding

def find_eocd(b):
    i=b.rfind(b'PK\x05\x06')
    return i
def sections(b):
    e=find_eocd(b)
    cd_size,cd_off=struct.unpack_from('<II',b,e+12)
    return b[:cd_off],b[cd_off:cd_off+cd_size],b[e:],cd_off
def v2_digest(entries,cd,eocd):
    chunks=[]
    for sec in (entries,cd,eocd):
        for i in range(0,len(sec),1<<20):
            c=sec[i:i+(1<<20)]
            chunks.append(hashlib.sha256(b'\xa5'+struct.pack('<I',len(c))+c).digest())
    return hashlib.sha256(b'\x5a'+struct.pack('<I',len(chunks))+b''.join(chunks)).digest()
def lp(x): return struct.pack('<I',len(x))+x
def make_block(digest,cert_der,key):
    algo=0x0103
    dig_entry=struct.pack('<I',algo)+lp(digest)
    signed=lp(lp(dig_entry))+lp(lp(cert_der))+lp(b'')
    sig=key.sign(signed,padding.PKCS1v15(),hashes.SHA256())
    sig_entry=struct.pack('<I',algo)+lp(sig)
    pub=key.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo)
    signer=lp(signed)+lp(lp(sig_entry))+lp(pub)
    value=lp(lp(signer))
    pair=struct.pack('<QI',4+len(value),0x7109871a)+value
    size=len(pair)+8+16
    return struct.pack('<Q',size)+pair+struct.pack('<Q',size)+b'APK Sig Block 42'
def parse_orig(b):
    e=find_eocd(b); cd_size,cd_off=struct.unpack_from('<II',b,e+12)
    assert b[cd_off-16:cd_off]==b'APK Sig Block 42'
    size=struct.unpack_from('<Q',b,cd_off-24)[0]
    start=cd_off-size-8
    pairs=b[start+8:cd_off-24]
    i=0;out={}
    while i<len(pairs):
        L=struct.unpack_from('<Q',pairs,i)[0];idv=struct.unpack_from('<I',pairs,i+8)[0];out[idv]=pairs[i+12:i+8+L];i+=8+L
    return start,out
def writezip(entries,path):
    """entries: list of (name, data, method) ; method 0 stored (4-byte aligned) or 8 deflated"""
    out=bytearray();cd=bytearray()
    for name,data,method in entries:
        nb=name.encode()
        crc=zlib.crc32(data)&0xffffffff
        if method==8:
            co=zlib.compressobj(9,zlib.DEFLATED,-15);comp=co.compress(data)+co.flush()
        else: comp=data
        off=len(out)
        extra=b''
        if method==0:
            base=off+30+len(nb)
            pad=(-base)%4
            if pad: extra=struct.pack('<HH',0xD935,pad)+b'\0'*pad
        out+=struct.pack('<IHHHHHIIIHH',0x04034b50,20,0,method,0,0x21,crc,len(comp),len(data),len(nb),len(extra))+nb+extra+comp
        cd+=struct.pack('<IHHHHHHIIIHHHHHII',0x02014b50,20,20,0,method,0,0x21,crc,len(comp),len(data),len(nb),0,0,0,0,0,off)+nb
    cd_off=len(out)
    eocd=struct.pack('<IHHHHIIH',0x06054b50,0,0,len(entries),len(entries),len(cd),cd_off,0)
    open(path,'wb').write(bytes(out)+bytes(cd)+eocd)
def readzip(path):
    import zipfile
    z=zipfile.ZipFile(path);return [(i.filename,z.read(i.filename),0 if i.compress_type==0 else 8) for i in z.infolist() if not i.filename.endswith('/')]
def v2_sign(inpath,outpath,cert_der,key):
    b=open(inpath,'rb').read()
    entries,cd,eocd,cd_off=sections(b)
    dg=v2_digest(entries,cd,eocd)
    blk=make_block(dg,cert_der,key)
    new_eocd=bytearray(eocd);struct.pack_into('<I',new_eocd,16,cd_off+len(blk))
    open(outpath,'wb').write(entries+blk+cd+bytes(new_eocd))
