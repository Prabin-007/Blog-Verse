import { useState } from "react";
import { useImageFile } from "../hooks/useImageFile";
import { getErrorMessage } from "../utils/api";
import { addDraftTags, EMPTY_TAG_FIELD } from "../utils/tags";
import BodyEditor from "./BodyEditor";
import Button from "./Button";
import ErrorMessage from "./ErrorMessage";
import FormField from "./FormField";
import GrammarSuggestion from "./GrammarSuggestion";
import ImagePicker from "./ImagePicker";
import TagInput from "./TagInput";
import UnsavedChangesGuard from "./UnsavedChangesGuard";

const MAX_TITLE_LENGTH = 150;
const MAX_BODY_LENGTH = 50_000;
const EMPTY_VALUES = { title: "", body: "", tags: [], coverUrl: "" };

function getTitleError(title) {
  if (!title.trim()) return "Give your post a title.";
  if (title.trim().length > MAX_TITLE_LENGTH) return `Use ${MAX_TITLE_LENGTH} characters or fewer for the title.`;
  return "";
}

function getBodyError(body) {
  if (!body.trim()) return "Write something before you publish.";
  if (body.trim().length > MAX_BODY_LENGTH) return "Posts can have up to 50,000 characters.";
  return "";
}

// Used for new posts and for editing. `onSubmit` receives FormData and throws when saving fails.
export default function BlogForm({ initialValues = EMPTY_VALUES, submitLabel, busyLabel, onSubmit }) {
  const [title, setTitle] = useState(initialValues.title);
  const [body, setBody] = useState(initialValues.body);
  const [tagField, setTagField] = useState({ ...EMPTY_TAG_FIELD, tags: initialValues.tags });
  const [savedCoverUrl, setSavedCoverUrl] = useState(initialValues.coverUrl);
  const { file, previewUrl, imageError, chooseFile, clearFile } = useImageFile();

  const [view, setView] = useState("write");
  const [titleError, setTitleError] = useState("");
  const [bodyError, setBodyError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const coverUrl = previewUrl || savedCoverUrl;
  const removesSavedCover = Boolean(initialValues.coverUrl) && !savedCoverUrl;

  const hasUnsavedChanges =
    title !== initialValues.title ||
    body !== initialValues.body ||
    tagField.tags.join() !== initialValues.tags.join() ||
    tagField.draft !== "" ||
    file !== null ||
    removesSavedCover;

  function changeTitle(event) {
    setTitle(event.target.value);
    setTitleError("");
  }

  function changeBody(event) {
    setBody(event.target.value);
    setBodyError("");
  }

  function removeCover() {
    clearFile();
    setSavedCoverUrl("");
  }

  function buildFormData(tags) {
    const formData = new FormData();
    formData.append("title", title);
    formData.append("body", body);
    formData.append("tags", tags.join(","));
    if (file) formData.append("coverImage", file);
    if (removesSavedCover && !file) formData.append("removeCover", "true");
    return formData;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const newTitleError = getTitleError(title);
    const newBodyError = getBodyError(body);
    const newTagField = addDraftTags(tagField);
    setTitleError(newTitleError);
    setBodyError(newBodyError);
    setTagField(newTagField);
    setSubmitError("");

    // The message belongs to the text box, which is hidden during a preview
    if (newBodyError) setView("write");
    if (newTitleError || newBodyError || newTagField.error) {
      setSubmitError("Fix the fields marked above, then try again.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(buildFormData(newTagField.tags));
    } catch (error) {
      setSubmitError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* While saving, the page moves to the finished post by itself and must not be stopped */}
      <UnsavedChangesGuard hasUnsavedChanges={hasUnsavedChanges && !isSubmitting} />
      {/* Locked while saving, because text typed after sending would be lost */}
      <fieldset disabled={isSubmitting} className="grid min-w-0 gap-8">
        <FormField label="Title" name="title" value={title} onChange={changeTitle} error={titleError} autoComplete="off" />

        <ImagePicker
          label="Cover image"
          chooseText={coverUrl ? "Change image" : "Choose image"}
          error={imageError}
          onChoose={chooseFile}
          onRemove={coverUrl ? removeCover : undefined}
        >
          {coverUrl && (
            <img src={coverUrl} alt="Cover preview" className="max-h-80 w-full rounded-[14px] border border-line object-cover" />
          )}
        </ImagePicker>

        <BodyEditor value={body} onChange={changeBody} error={bodyError} view={view} onViewChange={setView} />
        <GrammarSuggestion text={body} onAccept={setBody} />
        <TagInput value={tagField} onChange={setTagField} />

        <div className="grid justify-items-start gap-3">
          <ErrorMessage message={submitError} />
          <Button type="submit" isBusy={isSubmitting} busyText={busyLabel}>
            {submitLabel}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
