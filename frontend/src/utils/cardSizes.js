// Each row fills all 6 columns: wide is 4, half is 3, third is 2 and full is 6
const WIDE_ROW = ["wide", "third"];
const THIRDS_ROW = ["third", "third", "third"];
const HALVES_ROW = ["half", "half"];
const FULL_ROW = ["full"];

// One plan for every number of posts, so the last row never has a gap
const ROWS_BY_COUNT = {
  1: [FULL_ROW],
  2: [WIDE_ROW],
  3: [THIRDS_ROW],
  4: [WIDE_ROW, HALVES_ROW],
  5: [WIDE_ROW, THIRDS_ROW],
  6: [WIDE_ROW, THIRDS_ROW, FULL_ROW],
  7: [WIDE_ROW, THIRDS_ROW, HALVES_ROW],
  8: [THIRDS_ROW, HALVES_ROW, THIRDS_ROW],
  9: [WIDE_ROW, HALVES_ROW, THIRDS_ROW, HALVES_ROW],
  10: [WIDE_ROW, THIRDS_ROW, HALVES_ROW, THIRDS_ROW],
  11: [WIDE_ROW, THIRDS_ROW, HALVES_ROW, THIRDS_ROW, FULL_ROW],
  12: [WIDE_ROW, THIRDS_ROW, HALVES_ROW, THIRDS_ROW, WIDE_ROW],
};
const LARGEST_PLAN = 12;

// Gives one size per post. Lists longer than 12 start the plan again.
export function getCardSizes(postCount) {
  const sizes = [];
  let postsLeft = postCount;

  while (postsLeft > 0) {
    const plannedCount = Math.min(postsLeft, LARGEST_PLAN);
    sizes.push(...ROWS_BY_COUNT[plannedCount].flat());
    postsLeft -= plannedCount;
  }
  return sizes;
}
