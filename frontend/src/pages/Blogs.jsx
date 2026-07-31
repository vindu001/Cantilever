import { useEffect, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";
import { auth, db } from "../firebase";
import { Link } from "react-router-dom";

function Blogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const blogsQuery = query(
      collection(db, "blogs"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      blogsQuery,
      (snapshot) => {
        const blogData = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }));

        setBlogs(blogData);
        setLoading(false);
      },
      (error) => {
        console.error("Error loading blogs:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleDelete = async (blogId, authorId) => {
    if (auth.currentUser?.uid !== authorId) {
      alert("You can only delete your own blog.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this blog?"
    );

    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "blogs", blogId));
      alert("Blog deleted successfully!");
    } catch (error) {
      console.error("Error deleting blog:", error);
      alert("Failed to delete blog.");
    }
  };

  if (loading) {
    return <h2>Loading blogs...</h2>;
  }

  return (
    <div>
      <h1>All Blogs</h1>

      <Link to="/create-blog">
        <button>Create New Blog</button>
      </Link>

      {blogs.length === 0 ? (
        <p>No blogs available. Create the first one!</p>
      ) : (
        blogs.map((blog) => (
          <div key={blog.id}>
            <h2>{blog.title}</h2>

            <p>{blog.content}</p>

            <p>
              <strong>Author:</strong> {blog.author}
            </p>

            {auth.currentUser?.uid === blog.authorId && (
              <>
                <Link to={`/edit-blog/${blog.id}`}>
                  <button>Edit</button>
                </Link>

                <button
                  onClick={() =>
                    handleDelete(blog.id, blog.authorId)
                  }
                >
                  Delete
                </button>
              </>
            )}

            <hr />
          </div>
        ))
      )}
    </div>
  );
}

export default Blogs;