// Posts arrive newest first, so the first one with a photo colour is the newest
export function findNewestPhotoColour(blogs) {
  const blogWithPhoto = blogs.find((blog) => blog.coverImage?.colour);
  return blogWithPhoto?.coverImage.colour;
}
