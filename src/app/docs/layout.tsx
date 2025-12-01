export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-6xl mx-auto">
      <nav className="mb-8 p-4 bg-white rounded-lg shadow-md">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Documentation</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <a href="/docs/architecture" className="text-blue-600 hover:underline">
            System Architecture
          </a>
          <a href="/docs/security" className="text-blue-600 hover:underline">
            Security Implementation
          </a>
          <a href="/docs/paradigms" className="text-blue-600 hover:underline">
            Programming Paradigms
          </a>
          <a href="/docs/testing" className="text-blue-600 hover:underline">
            Testing Strategy
          </a>
          <a href="/docs/feedback" className="text-blue-600 hover:underline">
            User Feedback
          </a>
          <a href="/docs/community" className="text-blue-600 hover:underline">
            Community Discussions
          </a>
        </div>
      </nav>
      {children}
    </div>
  );
}
