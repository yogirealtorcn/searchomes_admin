import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  Calendar,
  Edit,
  Trash,
  Check,
  X,
  Loader,
  Filter,
  Search,
  Link as LinkIcon,
  Send,
  FileText,
  Eye,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { backendurl } from "../App";

const ListBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [editingBlogId, setEditingBlogId] = useState(null);
  const [editFormData, setEditFormData] = useState({
    title: "",
    category: "",
    status: ""
  });

  const CATEGORIES = ['Technology', 'Travel', 'Food', 'Lifestyle', 'Business', 'Health'];
  const STATUSES = ['draft', 'published', 'archived'];

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${backendurl}/api/blogs/all`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      if (response.data.success) {
        setBlogs(response.data.blogs);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error fetching blogs:", error);
      toast.error("Failed to fetch blogs");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (blogId, newStatus) => {
    try {
      const response = await axios.put(
        `${backendurl}/api/blogs/status`,
        {
          blogId,
          status: newStatus,
        },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );

      if (response.data.success) {
        toast.success(`Blog ${newStatus} successfully`);
        fetchBlogs();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error updating blog:", error);
      toast.error("Failed to update blog status");
    }
  };

  const handleDeleteBlog = async (blogId) => {
    try {
      const response = await axios.delete(
        `${backendurl}/api/blogs/delete/${blogId}`,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );

      if (response.data.success) {
        toast.success("Blog deleted successfully");
        fetchBlogs();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error deleting blog:", error);
      toast.error("Failed to delete blog");
    }
  };

  const handleEditBlog = (blog) => {
    setEditingBlogId(blog._id);
    setEditFormData({
      title: blog.title,
      category: blog.category,
      status: blog.status
    });
  };

  const handleEditSubmit = async (blogId) => {
    try {
      const response = await axios.put(
        `${backendurl}/api/blogs/update/${blogId}`,
        editFormData,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );

      if (response.data.success) {
        toast.success("Blog updated successfully");
        setEditingBlogId(null);
        fetchBlogs();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error updating blog:", error);
      toast.error("Failed to update blog");
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const filteredBlogs = blogs.filter((blog) => {
    const matchesSearch =
      searchTerm === "" ||
      blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      blog.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      blog.author?.name?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter = filter === "all" || blog.status === filter;

    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "draft":
        return "bg-yellow-100 text-yellow-800";
      case "published":
        return "bg-green-100 text-green-800";
      case "archived":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center">
        <Loader className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 px-4 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header and Search Section */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">
              Blog Posts
            </h1>
            <p className="text-gray-600">
              Manage and track your blog posts
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search blogs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="text-gray-400" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-lg border border-gray-200 px-4 py-2 focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Blogs</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Author
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredBlogs.map((blog) => (
                  <motion.tr
                    key={blog._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="hover:bg-gray-50"
                  >
                    {/* Blog Title */}
                    <td className="px-6 py-4">
                      {editingBlogId === blog._id ? (
                        <input
                          type="text"
                          value={editFormData.title}
                          onChange={(e) => setEditFormData({
                            ...editFormData,
                            title: e.target.value
                          })}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <div className="flex items-center">
                          <FileText className="w-5 h-5 text-gray-400 mr-2" />
                          <div>
                            <p className="font-medium text-gray-900">
                              {blog.title}
                            </p>
                          </div>
                        </div>
                      )}
                    </td>

                    {/* Category */}
                    <td className="px-6 py-4">
                      {editingBlogId === blog._id ? (
                        <select
                          value={editFormData.category}
                          onChange={(e) => setEditFormData({
                            ...editFormData,
                            category: e.target.value
                          })}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-blue-500"
                        >
                          {CATEGORIES.map(category => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                          {blog.category}
                        </span>
                      )}
                    </td>

                    {/* Author */}
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <User className="w-5 h-5 text-gray-400 mr-2" />
                        <div>
                          <p className="font-medium text-gray-900">
                            {blog.author?.name || "Unknown"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <Calendar className="w-5 h-5 text-gray-400 mr-2" />
                        <div>
                          <p className="text-sm text-gray-500">
                            {new Date(blog.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      {editingBlogId === blog._id ? (
                        <select
                          value={editFormData.status}
                          onChange={(e) => setEditFormData({
                            ...editFormData,
                            status: e.target.value
                          })}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-blue-500"
                        >
                          {STATUSES.map(status => (
                            <option key={status} value={status}>
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            blog.status
                          )}`}
                        >
                          {blog.status.charAt(0).toUpperCase() +
                            blog.status.slice(1)}
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      {editingBlogId === blog._id ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEditSubmit(blog._id)}
                            className="p-1 bg-green-500 text-white rounded hover:bg-green-600"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingBlogId(null)}
                            className="p-1 bg-gray-500 text-white rounded hover:bg-gray-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEditBlog(blog)}
                            className="p-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (blog.status === "published") {
                                handleStatusChange(blog._id, "archived");
                              } else {
                                handleStatusChange(blog._id, "published");
                              }
                            }}
                            className="p-1 bg-green-500 text-white rounded hover:bg-green-600"
                          >
                            {blog.status === "published" ? (
                              <Eye className="w-4 h-4" />
                            ) : (
                              <Send className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => handleDeleteBlog(blog._id)}
                            className="p-1 bg-red-500 text-white rounded hover:bg-red-600"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredBlogs.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No blog posts found
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


export default ListBlogs
