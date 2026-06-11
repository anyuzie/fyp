export default function UnauthorizedPage() {
  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h1>403 - Access Denied</h1>
      <p>You do not have permission to access this section.</p>
      <a href="/login">Return to Login</a>
    </div>
  );
}
