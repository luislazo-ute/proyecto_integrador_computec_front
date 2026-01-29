export type JwtPayload = {
    sub: string;
    username: string;
    rol: string;
    iat?: number;
    exp?: number;
};
function base64UrlDecode(input: string) {
    const base64 = input.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '==='.slice((base64.length + 3) % 4);
    const decoded = atob(padded);
    try {
        return decodeURIComponent(decoded
            .split('')
            .map((c) => `%${('00' + c.charCodeAt(0).toString(16)).slice(-2)}`)
            .join(''));
    }
    catch {
        return decoded;
    }
}
export function decodeJwt(token: string): JwtPayload | null {
    try {
        const parts = token.split('.');
        if (parts.length !== 3)
            return null;
        const json = base64UrlDecode(parts[1]);
        return JSON.parse(json) as JwtPayload;
    }
    catch {
        return null;
    }
}
export function isJwtExpired(token: string): boolean {
    const payload = decodeJwt(token);
    if (!payload?.exp)
        return false;
    const now = Math.floor(Date.now() / 1000);
    return payload.exp <= now;
}
