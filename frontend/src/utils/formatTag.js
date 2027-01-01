// Tags are saved in lowercase, so "street food" is shown as "Street food"
export const formatTag = (tag) => tag.charAt(0).toUpperCase() + tag.slice(1);
