package com.leadsfinder.analyzer;

import java.net.Inet4Address;
import java.net.Inet6Address;
import java.net.InetAddress;
import java.net.URI;
import java.net.UnknownHostException;
import java.util.Set;
import org.springframework.stereotype.Component;

/**
 * SECURITY (SSRF protection). Lead websites come from third-party data, so a malicious entry could
 * point to something inside the user's own machine or network (http://localhost, http://192.168.1.1,
 * the cloud metadata address 169.254.169.254, ...). This guard only lets public internet hosts through.
 *
 * Known limit (accepted): the name is resolved here and again when connecting (DNS rebinding window);
 * Java HttpClient cannot pin the checked IP. Revisit with a custom resolver if the app is ever exposed beyond one user.
 * Acceptable for a local single-user app; the response is only ever shown to the user.
 */
@Component
public class SsrfGuard implements UrlGuard {

    private static final Set<Integer> ALLOWED_PORTS = Set.of(-1, 80, 443, 8080, 8443); // -1 = default port

    @Override
    public void check(URI uri) {
        String scheme = uri.getScheme();
        if (scheme == null || !(scheme.equalsIgnoreCase("http") || scheme.equalsIgnoreCase("https"))) {
            throw new UnsafeUrlException("Only http and https URLs are allowed");
        }
        if (uri.getUserInfo() != null) {
            throw new UnsafeUrlException("URLs with credentials are not allowed"); // http://trusted@evil
        }
        if (uri.getHost() == null || !ALLOWED_PORTS.contains(uri.getPort())) {
            throw new UnsafeUrlException("URL host or port not allowed");
        }
        try {
            // A name can map to several addresses: ALL of them must be public.
            for (InetAddress address : InetAddress.getAllByName(uri.getHost())) {
                if (!isPublic(address)) {
                    throw new UnsafeUrlException("URL points to a non-public address");
                }
            }
        } catch (UnknownHostException e) {
            throw new UnsafeUrlException("Host could not be resolved");
        }
    }

    /** True only for addresses on the public internet. */
    static boolean isPublic(InetAddress a) {
        if (a.isAnyLocalAddress() || a.isLoopbackAddress() || a.isLinkLocalAddress()
                || a.isSiteLocalAddress() || a.isMulticastAddress()) {
            return false;
        }
        byte[] b = a.getAddress();
        if (a instanceof Inet4Address) {
            int first = b[0] & 0xFF, second = b[1] & 0xFF;
            if (first == 0) return false;                              // 0.0.0.0/8
            if (first == 100 && second >= 64 && second <= 127) return false; // 100.64.0.0/10 carrier-grade NAT
            if (first == 192 && second == 0 && (b[2] & 0xFF) == 0) return false; // 192.0.0.0/24
            if (first == 198 && (second == 18 || second == 19)) return false;    // 198.18.0.0/15 benchmarking
            if (first == 192 && second == 88 && (b[2] & 0xFF) == 99) return false; // 6to4 relay anycast
            // documentation-only ranges (TEST-NET-1/2/3)
            if ((first == 192 && second == 0 && (b[2] & 0xFF) == 2)
                    || (first == 198 && second == 51 && (b[2] & 0xFF) == 100)
                    || (first == 203 && second == 0 && (b[2] & 0xFF) == 113)) return false;
            return first < 240;                                        // 240+ reserved / broadcast
        }
        if (a instanceof Inet6Address) {
            if ((b[0] & 0xFE) == 0xFC) return false; // fc00::/7 unique-local (IPv4-mapped ones are unwrapped by Java)
            // Ranges that embed an IPv4 address and may reach internal hosts through gateways: block them all.
            if (b[0] == 0x00 && b[1] == 0x64 && b[2] == (byte) 0xFF && b[3] == (byte) 0x9B) return false; // 64:ff9b::/32 NAT64
            if (b[0] == 0x20 && b[1] == 0x02) return false;                                 // 2002::/16 6to4
            if (b[0] == 0x20 && b[1] == 0x01 && b[2] == 0x00 && b[3] == 0x00) return false; // 2001::/32 Teredo
            if (b[0] == 0x20 && b[1] == 0x01 && b[2] == 0x0D && b[3] == (byte) 0xB8) return false; // 2001:db8::/32 docs
            boolean first12Zero = true; // ::a.b.c.d (deprecated IPv4-compatible)
            for (int i = 0; i < 12; i++) first12Zero &= b[i] == 0;
            return !first12Zero;
        }
        return false;
    }
}
