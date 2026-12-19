const path = require('path');
const zlib = require('zlib');

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 10000;
const MAX_IMAGE_PIXELS = 40 * 1000 * 1000;
const MIN_IMAGE_DIMENSION = 1;

const ALLOWED_EXT_REGEX = /^\.(jpe?g|png|webp)$/i;
const ALLOWED_MIME_REGEX = /^image\/(jpeg|jpg|png|webp)$/i;

const MIME_BY_FORMAT = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

const EXT_BY_FORMAT = {
  jpeg: '.jpg',
  png: '.png',
  webp: '.webp',
};

const CONSENT_VERSION = '2026-12-19-v1';
const THIRD_PARTY_PROVIDER = 'Hugging Face Inference Providers';
const CONSENT_DISCLOSURE =
  'I consent to my skin photo being sent to Hugging Face Inference Providers solely to generate non-diagnostic skincare observations. My photo is not used for medical diagnosis or advertising. Unless image retention is enabled by the site operator, the photo is discarded after analysis; any saved assessment record remains under my account until I delete it.';

function getExtensionFormat(originalName) {
  const ext = path.extname(String(originalName || '')).toLowerCase();
  if (!ALLOWED_EXT_REGEX.test(ext)) return null;
  if (ext === '.jpg' || ext === '.jpeg') return 'jpeg';
  if (ext === '.png') return 'png';
  if (ext === '.webp') return 'webp';
  return null;
}

function getMimeFormat(mimeType) {
  const mime = String(mimeType || '').toLowerCase().split(';')[0].trim();
  if (!ALLOWED_MIME_REGEX.test(mime)) return null;
  if (mime === 'image/jpeg' || mime === 'image/jpg') return 'jpeg';
  if (mime === 'image/png') return 'png';
  if (mime === 'image/webp') return 'webp';
  return null;
}

function hasValidImageMagicBytes(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return true;
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return true;
  }
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return true;
  }
  return false;
}

function detectImageFormat(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpeg';
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

function validateDimensions(width, height) {
  if (!Number.isInteger(width) || !Number.isInteger(height)) {
    return { valid: false, message: 'Image dimensions could not be read' };
  }
  if (width < MIN_IMAGE_DIMENSION || height < MIN_IMAGE_DIMENSION) {
    return { valid: false, message: 'Image dimensions must be positive' };
  }
  if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
    return { valid: false, message: `Image dimensions must not exceed ${MAX_IMAGE_DIMENSION}px` };
  }
  if (width * height > MAX_IMAGE_PIXELS) {
    return { valid: false, message: 'Image resolution is too large to process safely' };
  }
  return { valid: true };
}

function parseJpeg(buffer) {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8 || buffer[2] !== 0xff) {
    return { valid: false, message: 'Invalid JPEG header' };
  }
  if (buffer[buffer.length - 2] !== 0xff || buffer[buffer.length - 1] !== 0xd9) {
    return { valid: false, message: 'JPEG file appears truncated or corrupted' };
  }

  const sofMarkers = new Set([
    0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
  ]);
  let offset = 2;
  let width = null;
  let height = null;
  let hasSof = false;
  let hasSos = false;

  try {
    while (offset < buffer.length - 1) {
      if (buffer[offset] !== 0xff) {
        return { valid: false, message: 'JPEG marker structure is corrupted' };
      }
      while (offset < buffer.length && buffer[offset] === 0xff) offset += 1;
      if (offset >= buffer.length) break;
      const marker = buffer[offset];
      offset += 1;

      if (marker === 0xd9) break;
      if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        continue;
      }
      if (marker === 0xd8) {
        return { valid: false, message: 'Unexpected JPEG start marker' };
      }
      if (offset + 2 > buffer.length) {
        return { valid: false, message: 'JPEG segment length is truncated' };
      }
      const segmentLength = buffer.readUInt16BE(offset);
      if (segmentLength < 2 || offset + segmentLength > buffer.length) {
        return { valid: false, message: 'JPEG segment is truncated or corrupted' };
      }

      if (sofMarkers.has(marker)) {
        if (segmentLength < 8) return { valid: false, message: 'JPEG frame header is invalid' };
        height = buffer.readUInt16BE(offset + 3);
        width = buffer.readUInt16BE(offset + 5);
        hasSof = true;
      }

      if (marker === 0xda) {
        hasSos = true;
        break;
      }
      offset += segmentLength;
    }
  } catch {
    return { valid: false, message: 'JPEG file could not be decoded' };
  }

  if (!hasSof || !hasSos || width === null || height === null) {
    return { valid: false, message: 'JPEG image data is incomplete or corrupted' };
  }
  const dims = validateDimensions(width, height);
  if (!dims.valid) return { valid: false, message: dims.message };
  return { valid: true, width, height };
}

let crcTable = null;
function getCrcTable() {
  if (crcTable) return crcTable;
  crcTable = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    crcTable[i] = c >>> 0;
  }
  return crcTable;
}

function crc32(buffer, start, length) {
  const table = getCrcTable();
  let crc = 0xffffffff;
  const end = start + length;
  for (let i = start; i < end; i += 1) {
    crc = table[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function parsePng(buffer) {
  if (buffer.length < 33 || !buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    return { valid: false, message: 'Invalid PNG header' };
  }

  let offset = 8;
  let width = null;
  let height = null;
  let sawFirst = false;
  let sawIdat = false;
  let sawIend = false;
  const idatParts = [];

  try {
    while (offset + 12 <= buffer.length) {
      const chunkLength = buffer.readUInt32BE(offset);
      const chunkType = buffer.toString('ascii', offset + 4, offset + 8);
      if (chunkLength > buffer.length - offset - 12) {
        return { valid: false, message: 'PNG chunk is truncated or corrupted' };
      }
      if (!/^[A-Za-z]{4}$/.test(chunkType)) {
        return { valid: false, message: 'PNG chunk type is invalid' };
      }
      const storedCrc = buffer.readUInt32BE(offset + 8 + chunkLength);
      const calculatedCrc = crc32(buffer, offset + 4, 4 + chunkLength);
      if (storedCrc !== calculatedCrc) {
        return { valid: false, message: 'PNG file failed integrity checks' };
      }

      if (!sawFirst) {
        if (chunkType !== 'IHDR' || chunkLength !== 13) {
          return { valid: false, message: 'PNG header chunk is invalid' };
        }
        width = buffer.readUInt32BE(offset + 8);
        height = buffer.readUInt32BE(offset + 12);
        const bitDepth = buffer[offset + 16];
        const colorType = buffer[offset + 17];
        const validDepths = [1, 2, 4, 8, 16];
        if (!validDepths.includes(bitDepth) || ![0, 2, 3, 4, 6].includes(colorType)) {
          return { valid: false, message: 'PNG colour format is invalid' };
        }
        sawFirst = true;
      } else if (chunkType === 'IHDR') {
        return { valid: false, message: 'PNG has duplicate header chunks' };
      }

      if (chunkType === 'IDAT') {
        sawIdat = true;
        idatParts.push(buffer.subarray(offset + 8, offset + 8 + chunkLength));
      }
      if (chunkType === 'IEND') {
        if (chunkLength !== 0) return { valid: false, message: 'PNG end chunk is invalid' };
        sawIend = true;
        offset += 12;
        break;
      }
      offset += 12 + chunkLength;
    }
  } catch {
    return { valid: false, message: 'PNG file could not be decoded' };
  }

  if (!sawFirst || !sawIdat || !sawIend) {
    return { valid: false, message: 'PNG image data is incomplete or corrupted' };
  }
  if (offset !== buffer.length) {
    return { valid: false, message: 'PNG file contains unexpected trailing data' };
  }
  const dims = validateDimensions(width, height);
  if (!dims.valid) return { valid: false, message: dims.message };

  try {
    const inflated = zlib.inflateSync(Buffer.concat(idatParts), {
      maxOutputLength: 256 * 1024 * 1024,
    });
    if (!inflated || inflated.length === 0) {
      return { valid: false, message: 'PNG pixel data could not be decoded' };
    }
  } catch {
    return { valid: false, message: 'PNG pixel data is corrupted' };
  }

  return { valid: true, width, height };
}

function parseWebp(buffer) {
  if (
    buffer.length < 20 ||
    buffer.subarray(0, 4).toString('ascii') !== 'RIFF' ||
    buffer.subarray(8, 12).toString('ascii') !== 'WEBP'
  ) {
    return { valid: false, message: 'Invalid WebP header' };
  }
  const riffSize = buffer.readUInt32LE(4);
  if (riffSize + 8 !== buffer.length) {
    return { valid: false, message: 'WebP file size header is inconsistent' };
  }

  let offset = 12;
  let width = null;
  let height = null;
  let sawImageChunk = false;
  let sawExtended = false;

  try {
    while (offset + 8 <= buffer.length) {
      const fourcc = buffer.toString('ascii', offset, offset + 4);
      const chunkSize = buffer.readUInt32LE(offset + 4);
      const dataStart = offset + 8;
      if (chunkSize > buffer.length - dataStart) {
        return { valid: false, message: 'WebP chunk is truncated or corrupted' };
      }
      const chunkEnd = dataStart + chunkSize;
      const paddedEnd = chunkEnd + (chunkSize % 2);

      if (fourcc === 'VP8 ') {
        if (chunkSize < 10) return { valid: false, message: 'WebP image frame is invalid' };
        if (
          buffer[dataStart + 3] !== 0x9d ||
          buffer[dataStart + 4] !== 0x01 ||
          buffer[dataStart + 5] !== 0x2a
        ) {
          return { valid: false, message: 'WebP lossy frame header is corrupted' };
        }
        width = buffer.readUInt16LE(dataStart + 6) & 0x3fff;
        height = buffer.readUInt16LE(dataStart + 8) & 0x3fff;
        sawImageChunk = true;
      } else if (fourcc === 'VP8L') {
        if (chunkSize < 5 || buffer[dataStart] !== 0x2f) {
          return { valid: false, message: 'WebP lossless frame is invalid' };
        }
        const bits = buffer.readUInt32LE(dataStart + 1);
        width = (bits & 0x3fff) + 1;
        height = ((bits >>> 14) & 0x3fff) + 1;
        sawImageChunk = true;
      } else if (fourcc === 'VP8X') {
        if (chunkSize < 10) return { valid: false, message: 'WebP extended header is invalid' };
        width = 1 + (buffer[dataStart + 4] | (buffer[dataStart + 5] << 8) | (buffer[dataStart + 6] << 16));
        height = 1 + (buffer[dataStart + 7] | (buffer[dataStart + 8] << 8) | (buffer[dataStart + 9] << 16));
        sawExtended = true;
      }

      offset = paddedEnd;
      if (offset > buffer.length) {
        return { valid: false, message: 'WebP chunk padding is corrupted' };
      }
    }
  } catch {
    return { valid: false, message: 'WebP file could not be decoded' };
  }

  if (offset !== buffer.length) {
    return { valid: false, message: 'WebP file contains unexpected trailing data' };
  }
  if (!sawImageChunk && !sawExtended) {
    return { valid: false, message: 'WebP image data is incomplete' };
  }
  if (width === null || height === null) {
    const dims = validateDimensions(width, height);
    if (!dims.valid) return { valid: false, message: dims.message };
  }
  const dims = validateDimensions(width, height);
  if (!dims.valid) return { valid: false, message: dims.message };
  return { valid: true, width, height };
}

function parseImageMetadata(buffer) {
  const format = detectImageFormat(buffer);
  if (!format) {
    return { valid: false, code: 'INVALID_IMAGE', message: 'File is not a valid JPEG, PNG, or WebP image' };
  }
  let parsed;
  if (format === 'jpeg') parsed = parseJpeg(buffer);
  else if (format === 'png') parsed = parsePng(buffer);
  else parsed = parseWebp(buffer);

  if (!parsed.valid) {
    return { valid: false, code: 'CORRUPT_IMAGE', message: parsed.message };
  }
  return {
    valid: true,
    format,
    mimeType: MIME_BY_FORMAT[format],
    width: parsed.width,
    height: parsed.height,
  };
}

function getQualityWarnings(metadata) {
  const warnings = [];
  if (!metadata) return warnings;
  if (metadata.width < 480 || metadata.height < 480) {
    warnings.push('low_resolution');
  }
  const ratio = metadata.width / metadata.height;
  if (ratio > 3 || ratio < 1 / 3) {
    warnings.push('unusual_aspect_ratio');
  }
  if (metadata.sizeBytes && metadata.sizeBytes < 15 * 1024) {
    warnings.push('small_file');
  }
  return warnings;
}

/**
 * Full server-side validation for an uploaded skin photo.
 * Requires extension, declared MIME type and magic bytes to agree, then parses
 * the container structure / dimensions and verifies decodability where feasible.
 */
function validateUploadedImage({ buffer, mimetype, originalname, size } = {}) {
  const errors = [];
  const metadata = {
    format: null,
    mimeType: null,
    width: null,
    height: null,
    sizeBytes: Number.isFinite(Number(size)) ? Number(size) : null,
  };

  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    return { valid: false, code: 'EMPTY_IMAGE', message: 'Image file is required', errors: ['Image file is empty or missing'], metadata };
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    return { valid: false, code: 'IMAGE_TOO_LARGE', message: 'Image size must be 5 MB or less', errors: ['Image size must be 5 MB or less'], metadata };
  }
  if (Number.isFinite(Number(size)) && Number(size) > MAX_IMAGE_BYTES) {
    return { valid: false, code: 'IMAGE_TOO_LARGE', message: 'Image size must be 5 MB or less', errors: ['Image size must be 5 MB or less'], metadata };
  }
  metadata.sizeBytes = buffer.length;

  const extFormat = getExtensionFormat(originalname);
  if (!extFormat) {
    errors.push('Only .jpg, .jpeg, .png, and .webp files are allowed');
  }
  const mimeFormat = getMimeFormat(mimetype);
  if (!mimeFormat) {
    errors.push('Only JPEG, PNG, and WebP MIME types are allowed');
  }

  const parsed = parseImageMetadata(buffer);
  if (!parsed.valid) {
    return {
      valid: false,
      code: parsed.code,
      message: parsed.message,
      errors: errors.length > 0 ? [...new Set([...errors, parsed.message])] : [parsed.message],
      metadata,
    };
  }
  metadata.format = parsed.format;
  metadata.mimeType = parsed.mimeType;
  metadata.width = parsed.width;
  metadata.height = parsed.height;

  if (extFormat && extFormat !== parsed.format) {
    errors.push('File extension does not match the image content');
  }
  if (mimeFormat && mimeFormat !== parsed.format) {
    errors.push('Declared file type does not match the image content');
  }
  if (errors.length > 0) {
    return {
      valid: false,
      code: 'TYPE_MISMATCH',
      message: errors[0],
      errors,
      metadata,
    };
  }

  metadata.qualityWarnings = getQualityWarnings(metadata);
  return { valid: true, metadata };
}

function sanitizeOriginalName(originalName) {
  const base = path.basename(String(originalName || 'upload'));
  const cleaned = base.replace(/[^A-Za-z0-9._ ()-]/g, '_').trim().slice(0, 120);
  return cleaned || 'upload';
}

function getImageRetentionDays() {
  const raw = process.env.SKIN_IMAGE_RETENTION_DAYS;
  if (raw === undefined || raw === null || String(raw).trim() === '') return 0;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.min(Math.floor(parsed), 365);
}

module.exports = {
  MAX_IMAGE_BYTES,
  MAX_IMAGE_DIMENSION,
  MIN_IMAGE_DIMENSION,
  ALLOWED_EXT_REGEX,
  ALLOWED_MIME_REGEX,
  MIME_BY_FORMAT,
  EXT_BY_FORMAT,
  CONSENT_VERSION,
  THIRD_PARTY_PROVIDER,
  CONSENT_DISCLOSURE,
  getExtensionFormat,
  getMimeFormat,
  hasValidImageMagicBytes,
  detectImageFormat,
  parseImageMetadata,
  getQualityWarnings,
  validateUploadedImage,
  sanitizeOriginalName,
  getImageRetentionDays,
};
