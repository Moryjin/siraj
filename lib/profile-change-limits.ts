export const NAME_CHANGE_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
export const ID_CHANGE_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;

export type ChangeLimitedProfile = {
  nameChangedAt?: number;
  idChangedAt?: number;
};

export function canChangeName(profile: ChangeLimitedProfile, now = Date.now()) {
  return (
    !profile.nameChangedAt ||
    now >= profile.nameChangedAt + NAME_CHANGE_COOLDOWN_MS
  );
}

export function canChangeId(profile: ChangeLimitedProfile, now = Date.now()) {
  return (
    !profile.idChangedAt || now >= profile.idChangedAt + ID_CHANGE_COOLDOWN_MS
  );
}

export function nextNameChangeAt(profile: ChangeLimitedProfile) {
  return profile.nameChangedAt
    ? profile.nameChangedAt + NAME_CHANGE_COOLDOWN_MS
    : undefined;
}

export function nextIdChangeAt(profile: ChangeLimitedProfile) {
  return profile.idChangedAt
    ? profile.idChangedAt + ID_CHANGE_COOLDOWN_MS
    : undefined;
}
