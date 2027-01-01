const STORAGE_KEY = "readPosts";
const MAX_SAVED = 500;

// Storage can be blocked, full or edited by hand. Forgetting what was read
// is better than breaking the page, so every problem gives an empty list.
function loadReadPosts() {
  try {
    const savedIds = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(savedIds) ? savedIds : [];
  } catch {
    return [];
  }
}

export function markAsRead(blogId) {
  const otherIds = loadReadPosts().filter((savedId) => savedId !== blogId);
  const newestFirst = [blogId, ...otherIds].slice(0, MAX_SAVED);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newestFirst));
  } catch {
    // Nothing to do: the post simply will not show as read
  }
}

export function isReadHere(blogId) {
  return loadReadPosts().includes(blogId);
}
