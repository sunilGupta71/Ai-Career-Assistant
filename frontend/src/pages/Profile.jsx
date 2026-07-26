import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { updateProfileApi, getProfileApi } from "../api/careerApi";
import { useAuth } from "../context/AuthContext.jsx";

const Profile = () => {
  const { user, setUser } = useAuth();
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getProfileApi();
        const u = data.data.user;
        reset({
          name: u.name,
          title: u.profile?.title,
          location: u.profile?.location,
          yearsExperience: u.profile?.yearsExperience,
          skills: (u.profile?.skills || []).join(", "),
          bio: u.profile?.bio,
        });
      } catch {
        toast.error("Failed to load profile.");
      }
    };
    load();
  }, [reset]);

  const onSubmit = async (values) => {
    try {
      const payload = {
        ...values,
        skills: values.skills ? values.skills.split(",").map((s) => s.trim()).filter(Boolean) : [],
      };
      const { data } = await updateProfileApi(payload);
      setUser(data.data.user);
      localStorage.setItem("user", JSON.stringify(data.data.user));
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed.");
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-1">Profile</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Manage your account and career details.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Full Name</label>
          <input {...register("name")} className="input" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input value={user?.email || ""} disabled className="input opacity-60 cursor-not-allowed" />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Current Title</label>
            <input {...register("title")} className="input" placeholder="Software Engineer" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Location</label>
            <input {...register("location")} className="input" placeholder="San Francisco, CA" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Years of Experience</label>
          <input type="number" {...register("yearsExperience")} className="input" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Skills (comma-separated)</label>
          <input {...register("skills")} className="input" placeholder="React, Node.js, AWS" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Bio</label>
          <textarea {...register("bio")} rows={3} className="input" />
        </div>
        <button type="submit" disabled={isSubmitting} className="py-2.5 px-6 rounded-lg bg-brand-500 text-white font-medium hover:bg-brand-600 transition disabled:opacity-60">
          {isSubmitting ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
};

export default Profile;
