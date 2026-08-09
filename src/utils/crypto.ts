/**
 * Utility functions for cryptographic integrity hashing (SHA-256)
 */

export async function calculateSHA256(content: string | ArrayBuffer): Promise<string> {
  const buffer = typeof content === 'string'
    ? new TextEncoder().encode(content)
    : content

  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer as BufferSource);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export function formatShortHash(hash: string, length = 8): string {
  if (!hash) return '';
  if (hash.length <= length * 2) return hash;
  return `${hash.slice(0, length)}...${hash.slice(-length)}`;
}
