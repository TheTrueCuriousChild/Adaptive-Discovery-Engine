const ratingWeights = {
  perfection: 4,
  go_for_it: 2.5,
  timepass: 1,
  skip_it: -3
};

function bump(map, keys, amount) {
  for (const key of keys || []) {
    map.set(key, Number(map.get(key) || 0) + amount);
  }
}

function toMap(value) {
  if (value instanceof Map) return new Map(value);
  return new Map(Object.entries(value || {}));
}

export function applyTasteSignal(user, content, interaction) {
  const weight = interaction.status === "skipped" ? -2 : ratingWeights[interaction.rating] || 1;
  const profile = user.tasteProfile || {};
  const genres = toMap(profile.genres);
  const moods = toMap(profile.moods);
  const languages = toMap(profile.languages);
  const creators = toMap(profile.creators);

  bump(genres, content.genres, weight);
  bump(moods, content.moods, weight);
  bump(languages, content.languages, weight * 0.8);
  bump(creators, content.creators, weight * 0.7);

  user.tasteProfile = { genres, moods, languages, creators };
}
