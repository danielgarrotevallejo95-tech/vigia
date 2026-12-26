"""Solicitudes públicas HTTPS del recopilador; bloquea redirecciones a destinos no públicos."""
import ipaddress
import socket
from urllib.parse import urlsplit
from urllib.request import build_opener, HTTPRedirectHandler

def destino_publico(url, resolve=socket.getaddrinfo):
    try:
        u=urlsplit(url)
        if u.scheme!='https' or not u.hostname or u.username or u.password or u.port not in (None,443):
            return False
        # Comprobar todas las direcciones DNS, no solo la primera.
        addresses={row[4][0] for row in resolve(u.hostname,443,type=socket.SOCK_STREAM)}
        return bool(addresses) and all(ipaddress.ip_address(a.split('%')[0]).is_global for a in addresses)
    except (ValueError,OSError):
        return False

class RedireccionPublica(HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        if not destino_publico(newurl):
            raise ValueError('Redirección a destino no público')
        return super().redirect_request(req,fp,code,msg,headers,newurl)

def abrir_publico(req,timeout):
    if not destino_publico(req.full_url):
        raise ValueError('Destino no público')
    return build_opener(RedireccionPublica()).open(req,timeout=timeout)
