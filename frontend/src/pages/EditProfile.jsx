import { useState } from "react";
import Avatar from "../components/Avatar";
import Button from "../components/Button";
import ErrorMessage from "../components/ErrorMessage";
import FormField from "../components/FormField";
import ImagePicker from "../components/ImagePicker";
import UnsavedChangesGuard from "../components/UnsavedChangesGuard";
import { useAuth } from "../context/useAuth";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useImageFile } from "../hooks/useImageFile";
import api, { getErrorMessage } from "../utils/api";

const MAX_NAME_LENGTH = 60;
const MAX_BIO_LENGTH = 200;

function getNameError(fullName) {
  if (!fullName.trim()) return "Enter your name.";
  if (fullName.trim().length > MAX_NAME_LENGTH) return `Use ${MAX_NAME_LENGTH} characters or fewer for your name.`;
  return "";
}

function getBioError(bio) {
  if (bio.trim().length > MAX_BIO_LENGTH) return `Use ${MAX_BIO_LENGTH} characters or fewer for your bio.`;
  return "";
}

export default function EditProfile() {
  const { user, setUser } = useAuth();
  const savedBio = user.bio ?? "";
  const [fullName, setFullName] = useState(user.fullName);
  const [bio, setBio] = useState(savedBio);
  const [nameError, setNameError] = useState("");
  const [bioError, setBioError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [wasSaved, setWasSaved] = useState(false);
  const { file, previewUrl, imageError, chooseFile, clearFile } = useImageFile();
  useDocumentTitle("Edit profile");

  const hasUnsavedChanges = fullName !== user.fullName || bio !== savedBio || file !== null;

  function changeName(event) {
    setFullName(event.target.value);
    setNameError("");
  }

  function changeBio(event) {
    setBio(event.target.value);
    setBioError("");
  }

  async function saveProfile() {
    const formData = new FormData();
    formData.append("fullName", fullName);
    formData.append("bio", bio);
    if (file) formData.append("avatar", file);

    const { data } = await api.patch("/users/me", formData);
    setUser(data.user);
    setFullName(data.user.fullName);
    setBio(data.user.bio ?? "");
    clearFile();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSaving) return;

    const newNameError = getNameError(fullName);
    const newBioError = getBioError(bio);
    setNameError(newNameError);
    setBioError(newBioError);
    setSaveError("");
    setWasSaved(false);
    if (newNameError || newBioError) return;

    setIsSaving(true);
    try {
      await saveProfile();
      setWasSaved(true);
    } catch (error) {
      setSaveError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-8 text-3xl font-bold text-ink">Edit profile</h1>

      <UnsavedChangesGuard hasUnsavedChanges={hasUnsavedChanges && !isSaving} />

      <form onSubmit={handleSubmit} noValidate>
        <fieldset disabled={isSaving} className="grid min-w-0 gap-6">
          <ImagePicker
            label="Photo"
            chooseText="Choose photo"
            error={imageError}
            onChoose={chooseFile}
            onRemove={file ? clearFile : undefined}
          >
            <Avatar name={user.fullName} url={previewUrl || user.avatar?.url} size="large" />
          </ImagePicker>

          <FormField
            label="Name"
            name="fullName"
            value={fullName}
            onChange={changeName}
            error={nameError}
            autoComplete="name"
          />
          <FormField
            label="Bio"
            name="bio"
            value={bio}
            onChange={changeBio}
            error={bioError}
            hint={`Shown on your author page. ${bio.length} of ${MAX_BIO_LENGTH} characters used.`}
            multiline
            rows={4}
          />

          <div className="grid justify-items-start gap-3">
            <ErrorMessage message={saveError} />
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" isBusy={isSaving} busyText="Saving profile">
                Save profile
              </Button>
              <p role="status" className="text-sm text-muted">
                {wasSaved && !hasUnsavedChanges && "Profile saved"}
              </p>
            </div>
          </div>
        </fieldset>
      </form>
    </div>
  );
}
