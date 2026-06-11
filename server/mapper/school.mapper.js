// mappers/school.mapper.js
import { buildAssetUrl } from '../scripts/assets_utils.js';

export function mapSchoolAssets(school) {
  if (!school) return school;

  return {
    ...school,
    logo_url: buildAssetUrl(school.logo_url),
  };
}

export function mapSchoolAssetsList(schools = []) {
  return schools.map(mapSchoolAssets);
}
