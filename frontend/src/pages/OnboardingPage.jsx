import { useState, useRef } from "react";
import useAuthUser from "../hooks/useAuthUser";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { completeOnboarding, uploadProfilePicture } from "../lib/api";
import { CameraIcon, Loader2, MapPinIcon, ShipWheelIcon, Upload } from "lucide-react";
import { languages } from "../constants";
import { useNavigate } from "react-router-dom";

const OnboardingPage = () => {
  const { authUser } = useAuthUser();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [formState, setFormState] = useState({
    fullName: authUser?.fullName || "",
    bio: authUser?.bio || "",
    nativeLanguage: authUser?.nativeLanguage || "",
    learningLanguage: authUser?.learningLanguage || "",
    location: authUser?.location || "",
    profilePicture: authUser?.profilePicture || "",
  });
  const [previewFile, setPreviewFile] = useState(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const { mutate: onboardingMutation, isPending } = useMutation({
    mutationFn: completeOnboarding,
    onSuccess: () => {
      toast.success("Profile onboarding successfully!");
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
      navigate("/");
    },
    onError: (error) => {
      toast.error(error.response.data.message);
    },
  });

  const handleChange = (e) => {
    setFormState({ ...formState, [e.target.name]: e.target.value });
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewFile(reader.result);
    };
    reader.readAsDataURL(file);

    // Upload file
    setIsUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append("profilePicture", file);
      
      const response = await uploadProfilePicture(formData);
      setFormState({ ...formState, profilePicture: response.user.profilePicture });
      toast.success("Profile picture uploaded successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to upload image");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onboardingMutation(formState);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 p-4">
      <div className="card bg-base-100 shadow-2xl w-full max-w-3xl">
        <div className="card-body p-6 sm:p-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-center mb-6">
            Complete Your Profile
          </h1>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Profile Picture */}
            <div className="flex flex-col items-center space-y-4">
              <label className="cursor-pointer relative">
                {previewFile || formState.profilePicture ? (
                  <img
                    src={previewFile || formState.profilePicture}
                    alt="Profile Preview"
                    className="w-32 h-32 rounded-full object-cover border-4 border-primary shadow-md"
                  />
                ) : (
                  <div className="w-32 h-32 flex items-center justify-center rounded-full bg-base-300 border-2 border-dashed border-primary">
                    <CameraIcon className="w-10 h-10 text-primary" />
                  </div>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept="image/*"
                  className="hidden"
                  disabled={isUploadingPhoto}
                />
              </label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingPhoto}
                className="btn btn-info gap-2"
              >
                {isUploadingPhoto ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Upload Photo
                  </>
                )}
              </button>
              <p className="text-sm opacity-70">
                Upload a photo to set your profile picture
              </p>
            </div>
            {/* Full Name */}
            <div className="form-control w-full">
              <label className="label font-semibold">Full Name</label>
              <input
                type="text"
                name="fullName"
                value={formState.fullName}
                onChange={handleChange}
                placeholder="John Doe"
                className="input input-bordered w-full"
                required
              />
            </div>
            {/* Bio */}
            <div className="form-control w-full">
              <label className="label font-semibold">Bio</label>
              <textarea
                name="bio"
                value={formState.bio}
                onChange={handleChange}
                placeholder="Tell us a little about yourself..."
                className="textarea textarea-bordered w-full h-24"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Native Language */}
              <div className="form-control w-full">
                <label className="label">
                  <span>Native Language</span>
                </label>
                <select
                  name="nativeLanguage"
                  id="nativeLanguage"
                  value={formState.nativeLanguage}
                  onChange={handleChange}
                  className="select select-bordered w-full"
                >
                  <option value="">Select a language</option>
                  {languages.map((language) => (
                    <option key={`native-${language}`} value={language}>
                      {language}
                    </option>
                  ))}
                </select>
              </div>

              {/* Learning Language */}
              <div className="form-control w-full">
                <label className="label">
                  <span>Learning Language</span>
                </label>
                <select
                  name="learningLanguage"
                  id="learningLanguage"
                  value={formState.learningLanguage}
                  onChange={handleChange}
                  className="select select-bordered w-full"
                >
                  <option value="">Select a language</option>
                  {languages.map((language) => (
                    <option key={`learning-${language}`} value={language}>
                      {language}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {/* Location */}
            <div className="form-control w-full">
              <label className="label font-semibold">
                <span className="label-text">Location</span>
              </label>
              <div className="relative">
                {/* Icon is always here */}
                <MapPinIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="text"
                  name="location"
                  value={formState.location}
                  onChange={handleChange}
                  placeholder="City, Country"
                  className="input input-bordered w-full pl-10"
                />
              </div>
            </div>
            {/* Submit Button */}
            <button
              type="submit"
              className="btn btn-primary w-full flex items-center justify-center"
              disabled={isPending || isUploadingPhoto}
            >
              {isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Onboarding...
                </>
              ) : (
                <>
                  <ShipWheelIcon className="w-5 h-5 mr-2" />
                  Complete Onboarding
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
