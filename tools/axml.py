"""Edição mínima de AndroidManifest.xml (binário) e resources.arsc: troca de textos no pool de strings."""
import struct

def read_pool(buf, off):
    typ, hs, size, sc, stc, flags, ss, sts = struct.unpack_from('<HHIIIIII', buf, off)
    assert typ == 1 and stc == 0, 'pool inesperado'
    offs = struct.unpack_from('<%dI' % sc, buf, off + hs)
    utf8 = bool(flags & 0x100); base = off + ss; out = []
    def rl8(p):
        n = buf[p]; p += 1
        if n & 0x80: n = ((n & 0x7f) << 8) | buf[p]; p += 1
        return n, p
    for o in offs:
        p = base + o
        if utf8:
            _, p = rl8(p); bl, p = rl8(p); out.append(buf[p:p + bl].decode('utf-8'))
        else:
            n = struct.unpack_from('<H', buf, p)[0]; p += 2
            if n & 0x8000: n = ((n & 0x7fff) << 16) | struct.unpack_from('<H', buf, p)[0]; p += 2
            out.append(buf[p:p + n * 2].decode('utf-16le'))
    return out, utf8, flags, size

def write_pool(strings, utf8, flags):
    data = bytearray(); offs = []
    for s in strings:
        offs.append(len(data))
        if utf8:
            b = s.encode('utf-8'); cl = len(s.encode('utf-16le')) // 2
            def w8(n): return bytes([n]) if n < 0x80 else bytes([0x80 | (n >> 8), n & 0xff])
            data += w8(cl) + w8(len(b)) + b + b'\0'
        else:
            n = len(s)
            assert n < 0x8000
            data += struct.pack('<H', n) + s.encode('utf-16le') + b'\0\0'
    while len(data) % 4: data += b'\0'
    sc = len(strings); hs = 28; ss = hs + 4 * sc
    size = ss + len(data)
    return struct.pack('<HHIIIIII', 1, hs, size, sc, 0, flags, ss, 0) + struct.pack('<%dI' % sc, *offs) + bytes(data)

def edit_axml(buf, repl):
    """repl: dict {texto_antigo: texto_novo} aplicado ao pool de strings do manifesto."""
    strs, utf8, flags, psize = read_pool(buf, 8)
    new = [repl.get(s, s) for s in strs]
    pool = write_pool(new, utf8, flags)
    body = buf[8:8 + 0] + pool + buf[8 + psize:]
    out = struct.pack('<HHI', 3, 8, 8 + len(body)) + body
    return out

def edit_arsc(buf, repl, package_name=None):
    strs, utf8, flags, psize = read_pool(buf, 12)
    new = [repl.get(s, s) for s in strs]
    pool = write_pool(new, utf8, flags)
    rest = bytearray(buf[12 + psize:])
    if package_name:  # cabeçalho do pacote: tipo(2) hs(2) size(4) id(4) nome[128 x utf16]
        assert struct.unpack_from('<H', rest, 0)[0] == 0x200
        nb = package_name.encode('utf-16le'); assert len(nb) <= 254
        rest[12:12 + 256] = nb + b'\0' * (256 - len(nb))
    body = pool + bytes(rest)
    hdr = struct.pack('<HHII', 2, 12, 12 + len(body), struct.unpack_from('<I', buf, 8)[0])
    return hdr + body

def check_chunks(buf, start, end=None):
    """Percorre os chunks e garante que os tamanhos fecham."""
    end = end or len(buf); p = start; n = 0
    while p < end:
        t, hs, size = struct.unpack_from('<HHI', buf, p)
        assert size >= hs and p + size <= end, 'chunk inválido em %d' % p
        p += size; n += 1
    assert p == end
    return n
