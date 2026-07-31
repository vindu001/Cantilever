import { useEffect, useState } from "react";
import {
  doc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";
import { useNavigate, useParams } from "react-router-dom";

function EditBlog() {
  const { id } = useParams();

  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const blogRef = doc(db, "blogs", id);

        const blogSnapshot = await getDoc(blogRef);

        if (!blogSnapshot.exists()) {
          alert("Blog not found.");
          navigate("/blogs");
          return;
        }

        const blogData = blogSnapshot.data();

        setTitle(blogData.title || "");
        setContent(blogData.content || "");
      } catch (error) {
        console.error("Error fetching blog:", error);
        alert("Failed to load blog.");
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id, navigate]);

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      alert("Please enter title and content.");
      return;
    }

    try {
      setSaving(true);

      const blogRef = doc(db, "blogs", id);

      await updateDoc(blogRef, {
        title: title.trim(),
        content: content.trim(),
        updatedAt: serverTimestamp(),
      });

      alert("Blog updated successfully!");

      navigate("/blogs");
    } catch (error) {
      console.error("Error updating blog:", error);
      alert("Failed to update blog.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <h2>Loading blog...</h2>;
  }

  return (
    <div>
      <h1>Edit Blog</h1>

      <form onSubmit={handleUpdate}>
        <div>
          <label>Title</label>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div>
          <label>Content</label>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows="10"
          />
        </div>

        <button type="submit" disabled={saving}>
          {saving ? "Updating..." : "Update Blog"}
        </button>

        <button
          type="button"
          onClick={() => navigate("/blogs")}
        >
          Cancel
        </button>
      </form>
    </div>
  );
}

export default EditBlog;