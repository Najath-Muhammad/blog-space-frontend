import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="container">
        <Link href="/" className="navbar-brand">
          BlogSpace
        </Link>
        <div className="navbar-links">
          <Link href="/">Home</Link>
          <Link href="/blogs/create">Create Blog</Link>
          <Link href="/profile">Profile</Link>
          <Link href="/login">Login</Link>
          <Link href="/register">Register</Link>
        </div>
      </div>
    </nav>
  );
}
