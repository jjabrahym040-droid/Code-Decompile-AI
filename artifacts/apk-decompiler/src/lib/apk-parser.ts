import JSZip from 'jszip';

export interface ApkMetadata {
  fileName: string;
  fileSize: number;
  isValid: boolean;
  packageName: string | null;
  entryCount: number;
  dexFiles: string[];
  soFiles: string[];
  xmlFiles: number;
  permissions: string[];
  error?: string;
}

/**
 * Scan a binary AXML (Android Binary XML) buffer for UTF-16LE encoded strings.
 * Returns all strings that look like reverse-domain package names.
 */
function scanUtf16Strings(buffer: ArrayBuffer): string[] {
  const bytes = new Uint8Array(buffer);
  const results: string[] = [];
  let i = 0;
  while (i < bytes.length - 3) {
    // UTF-16LE: printable ASCII char followed by 0x00
    const lo = bytes[i];
    const hi = bytes[i + 1];
    if (hi === 0 && ((lo >= 97 && lo <= 122) || (lo >= 65 && lo <= 90))) {
      // Possible start of a UTF-16LE string
      let end = i;
      while (
        end + 1 < bytes.length &&
        bytes[end + 1] === 0 &&
        (bytes[end] >= 32 && bytes[end] < 128)
      ) {
        end += 2;
      }
      const len = end - i;
      if (len >= 8) {
        const charCodes: number[] = [];
        for (let j = i; j < end; j += 2) charCodes.push(bytes[j]);
        const str = String.fromCharCode(...charCodes);
        if (/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*){1,}$/.test(str)) {
          results.push(str);
        }
      }
      i = end + 2;
    } else {
      i++;
    }
  }
  return results;
}

/**
 * Known Android permission prefix — used to filter permission strings.
 */
const PERM_PREFIXES = ['android.permission.', 'com.android.', 'com.google.android.'];

export async function parseApk(file: File): Promise<ApkMetadata> {
  const base: ApkMetadata = {
    fileName: file.name,
    fileSize: file.size,
    isValid: false,
    packageName: null,
    entryCount: 0,
    dexFiles: [],
    soFiles: [],
    xmlFiles: 0,
    permissions: [],
  };

  try {
    const zip = await JSZip.loadAsync(file);
    const entries = Object.keys(zip.files);
    base.isValid = true;
    base.entryCount = entries.length;
    base.dexFiles = entries.filter((f) => f.endsWith('.dex'));
    base.soFiles = entries.filter((f) => f.endsWith('.so'));
    base.xmlFiles = entries.filter((f) => f.endsWith('.xml')).length;

    const manifestEntry = zip.files['AndroidManifest.xml'];
    if (manifestEntry) {
      const buf = await manifestEntry.async('arraybuffer');
      const strings = scanUtf16Strings(buf);

      // The first multi-segment reverse-domain string is usually the package name
      const pkgCandidates = strings.filter((s) => s.split('.').length >= 2 && !PERM_PREFIXES.some((p) => s.startsWith(p)));
      base.packageName = pkgCandidates[0] ?? null;

      // Permissions: strings starting with known prefixes
      base.permissions = [...new Set(strings.filter((s) => PERM_PREFIXES.some((p) => s.startsWith(p))))].slice(0, 20);
    }

    return base;
  } catch (e) {
    return { ...base, error: String(e) };
  }
}
