import React from 'react';

const getInitials = (name) => {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

function Navbar({ postCount, user, onOpenAuth, onLogout }) {
  return (
    <header className="site-navbar mb-4">
      <div className="container d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div className="d-flex align-items-center gap-3">
          <div className="brand-icon">
            <i className="bi bi-journal-richtext"></i>
          </div>
          <div>
            <span className="brand-title d-block lh-sm">Blog Post Manager</span>
            <span className="brand-subtitle d-none d-sm-block">Editorial Workspace</span>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 gap-sm-3">
          <div className="post-count-pill d-none d-md-inline-flex align-items-center gap-1">
            <i className="bi bi-file-earmark-text text-primary"></i>
            <span>
              {postCount} {postCount === 1 ? 'Post' : 'Posts'}
            </span>
          </div>

          {user ? (
            <div className="d-flex align-items-center gap-2">
              <div className="user-pill" title={user.email}>
                <span className="user-avatar">{getInitials(user.name)}</span>
                <span className="user-name d-none d-sm-inline">{user.name}</span>
              </div>
              <button
                type="button"
                className="btn-secondary-simple btn-sm-custom"
                onClick={onLogout}
                title="Sign out"
              >
                <i className="bi bi-box-arrow-right"></i>
                <span className="d-none d-sm-inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn-secondary-simple btn-sm-custom"
                onClick={() => onOpenAuth('login')}
              >
                Sign In
              </button>
              <button
                type="button"
                className="btn-primary-simple btn-sm-custom"
                onClick={() => onOpenAuth('register')}
              >
                <i className="bi bi-person-plus"></i>
                <span>Register</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
