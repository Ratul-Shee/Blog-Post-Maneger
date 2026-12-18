import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Navbar from './components/Navbar';
import PostForm from './components/PostForm';
import PostList from './components/PostList';
import AuthModal from './components/AuthModal';
import ConfirmModal from './components/ConfirmModal';

const getBaseUrl = () => {
  const envUrl = process.env.REACT_APP_API_URL;
  if (!envUrl) return '';
  return envUrl.replace(/\/$/, '').replace(/\/api\/posts$/, '');
};

const BASE_URL = getBaseUrl();
const POSTS_API_URL = `${BASE_URL}/api/posts`;
const AUTH_API_URL = `${BASE_URL}/api/auth`;

const TOKEN_KEY = 'bpm_token';
const USER_KEY = 'bpm_user';

function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [toast, setToast] = useState(null);

  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [postToDelete, setPostToDelete] = useState(null);

  const showNotification = useCallback((message, isError = false) => {
    setToast({ message, isError, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken('');
    setUser(null);
    setEditingPost(null);
  }, []);

  const verifySession = useCallback(async () => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    if (!storedToken) return;

    try {
      const response = await axios.get(`${AUTH_API_URL}/me`, {
        headers: { Authorization: `Bearer ${storedToken}` },
      });
      if (response.data?.user) {
        setUser(response.data.user);
        localStorage.setItem(USER_KEY, JSON.stringify(response.data.user));
      }
    } catch (error) {
      if (error.response?.status === 401) {
        clearSession();
      }
    }
  }, [clearSession]);

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(POSTS_API_URL);
      setPosts(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching posts:', error);
      showNotification(
        error.response?.data?.message || 'Failed to connect to backend server. Make sure the backend is running.',
        true
      );
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => {
    verifySession();
    fetchPosts();
  }, [verifySession, fetchPosts]);

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${token}` },
  });

  const handleOpenAuth = (mode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (authenticatedUser, authToken, mode) => {
    localStorage.setItem(TOKEN_KEY, authToken);
    localStorage.setItem(USER_KEY, JSON.stringify(authenticatedUser));
    setToken(authToken);
    setUser(authenticatedUser);
    setAuthModalOpen(false);
    showNotification(
      mode === 'register'
        ? `Welcome, ${authenticatedUser.name}! Your account is ready.`
        : `Welcome back, ${authenticatedUser.name}!`
    );
  };

  const handleLogout = () => {
    clearSession();
    showNotification('You have been signed out.');
  };

  const handleAuthError = (error, fallbackMsg) => {
    if (error.response?.status === 401) {
      clearSession();
      handleOpenAuth('login');
      showNotification('Your session expired. Please sign in again.', true);
      return;
    }
    showNotification(error.response?.data?.message || fallbackMsg, true);
  };

  const handleCreatePost = async (postData) => {
    try {
      setIsSubmitting(true);
      const response = await axios.post(POSTS_API_URL, postData, getAuthHeaders());
      setPosts((prevPosts) => [response.data, ...prevPosts]);
      showNotification('Post published successfully!');
      return true;
    } catch (error) {
      console.error('Error creating post:', error);
      handleAuthError(error, 'Error publishing post');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdatePost = async (postData) => {
    if (!editingPost) return false;
    try {
      setIsSubmitting(true);
      const response = await axios.put(
        `${POSTS_API_URL}/${editingPost._id}`,
        postData,
        getAuthHeaders()
      );
      setPosts((prevPosts) =>
        prevPosts.map((p) => (p._id === editingPost._id ? response.data : p))
      );
      setEditingPost(null);
      showNotification('Post updated successfully!');
      return true;
    } catch (error) {
      console.error('Error updating post:', error);
      handleAuthError(error, 'Error updating post');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!postToDelete) return;
    const id = postToDelete._id;
    setPostToDelete(null);

    try {
      await axios.delete(`${POSTS_API_URL}/${id}`, getAuthHeaders());
      setPosts((prevPosts) => prevPosts.filter((p) => p._id !== id));
      if (editingPost && editingPost._id === id) {
        setEditingPost(null);
      }
      showNotification('Post deleted successfully.');
    } catch (error) {
      console.error('Error deleting post:', error);
      handleAuthError(error, 'Error deleting post');
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar
        postCount={posts.length}
        user={user}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      <main className="container flex-grow-1 pb-5">
        <div className="row g-4 g-xl-5 align-items-start">
          <div className="col-12 col-lg-5 sticky-sidebar">
            <PostForm
              onSubmit={editingPost ? handleUpdatePost : handleCreatePost}
              editingPost={editingPost}
              onCancelEdit={() => setEditingPost(null)}
              isSubmitting={isSubmitting}
              user={user}
              onOpenAuth={handleOpenAuth}
            />
          </div>

          <div className="col-12 col-lg-7">
            <PostList
              posts={posts}
              loading={loading}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              currentUser={user}
              onEdit={(post) => setEditingPost(post)}
              onRequestDelete={(post) => setPostToDelete(post)}
              onRefresh={fetchPosts}
            />
          </div>
        </div>
      </main>

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <ConfirmModal
        isOpen={Boolean(postToDelete)}
        title="Delete Post"
        message={
          postToDelete
            ? `Are you sure you want to delete "${postToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Post"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPostToDelete(null)}
      />

      {toast && (
        <div className="toast-container-simple" role="status" aria-live="polite">
          <div className={`toast-simple ${toast.isError ? 'toast-error' : 'toast-success'}`}>
            <i
              className={`bi ${
                toast.isError
                  ? 'bi-exclamation-circle-fill text-danger'
                  : 'bi-check-circle-fill text-success'
              }`}
            ></i>
            <span className="flex-grow-1">{toast.message}</span>
            <button
              type="button"
              className="btn-close btn-close-sm ms-1"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              style={{ fontSize: '0.65rem' }}
            ></button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
