export function buildAssetUrl(assetPath) {
  const assetUrl = process.env.ASSET_URL;

  if (!assetPath) return null;
  if (/^https?:\/\//i.test(assetPath)) return assetPath;

  if (!assetUrl) {
    return assetPath;
  }

  const normalizedBase = assetUrl.replace(/\/+$/, '');
  const normalizedPath = assetPath.replace(/^\/+/, '');

  return `${normalizedBase}/${normalizedPath}`;
}
