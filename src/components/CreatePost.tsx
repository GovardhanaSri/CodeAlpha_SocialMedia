import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";
import { ImagePlus, Loader2, X } from "lucide-react";

export default function CreatePost({ onPosted }: { onPosted: () => void }) {
  const { profile, user } = useAuth();
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setError("Image must be under 8MB");
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError(null);
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview("");
  };

  const submit = async () => {
    if (!content.trim() && !imageFile) return;
    setLoading(true);
    setError(null);

    let imageUrl: string | null = null;

    if (imageFile && user) {
      const ext = imageFile.name.split(".").pop() ?? "jpg";
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("posts")
        .upload(path, imageFile, { contentType: imageFile.type });

      if (uploadError) {
        setError("Image upload failed: " + uploadError.message);
        setLoading(false);
        return;
      }

      const { data: urlData } = supabase.storage.from("posts").getPublicUrl(path);
      imageUrl = urlData.publicUrl;
    }

    const { error: insertError } = await supabase.from("posts").insert({
      content: content.trim(),
      image_url: imageUrl,
    });

    setLoading(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }

    setContent("");
    clearImage();
    onPosted();
  };

  return (
    <div className="card p-4 mb-6 animate-slide-up">
      <div className="flex gap-3">
        <Avatar profile={profile} size={44} />
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind?"
            rows={3}
            className="w-full resize-none bg-transparent text-ink-900 placeholder-ink-400 focus:outline-none text-[15px] leading-relaxed"
          />
          {imagePreview && (
            <div className="relative mt-2 rounded-xl overflow-hidden">
              <img src={imagePreview} alt="preview" className="max-h-80 w-full object-cover" />
              <button
                onClick={clearImage}
                className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1.5 hover:bg-black/80"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-ink-100">
            <label className="flex items-center gap-2 text-ink-600 hover:text-brand-600 cursor-pointer text-sm font-medium transition-colors">
              <ImagePlus className="w-5 h-5" />
              <span>Photo</span>
              <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
            </label>
            <button
              onClick={submit}
              disabled={loading || (!content.trim() && !imageFile)}
              className="btn-primary px-5 py-2 text-sm flex items-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
