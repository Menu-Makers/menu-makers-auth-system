export default function ProgrammingParadigmsDoc() {
  return (
    <div className="bg-white rounded-lg shadow-md p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Programming Paradigms Analysis</h1>
      
      <div className="prose max-w-none">
        <p className="text-lg text-gray-700 mb-8">
          This secure login system demonstrates three fundamental programming paradigms, 
          each chosen for specific aspects where they excel in authentication systems.
        </p>

        {/* Procedural Programming */}
        <section className="mb-12" id="procedural">
          <h2 className="text-2xl font-bold text-blue-900 mb-4">📋 Procedural Programming</h2>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <h3 className="text-xl font-semibold text-blue-800 mb-3">Implementation: Authentication Flow</h3>
            <p className="text-blue-700 mb-4">
              Located in <code className="bg-blue-100 px-2 py-1 rounded">src/lib/procedural-auth.ts</code>
            </p>
            
            <h4 className="font-semibold text-blue-800 mb-2">Key Characteristics:</h4>
            <ul className="list-disc list-inside text-blue-700 space-y-1 mb-4">
              <li>Sequential step-by-step execution</li>
              <li>Clear procedure definitions with explicit steps</li>
              <li>Comprehensive error handling at each step</li>
              <li>Detailed logging for debugging and auditing</li>
            </ul>

            <div className="bg-white rounded-lg p-4 border border-blue-100">
              <h4 className="font-semibold text-blue-800 mb-2">Example: Login Procedure</h4>
              <pre className="text-sm text-gray-800 overflow-x-auto">
{`async function loginUserProcedural(email, password, ipAddress, userAgent) {
  // STEP 1: Check rate limiting
  console.log('📝 Step 1: Checking rate limits...');
  
  // STEP 2: Validate input format
  console.log('📝 Step 2: Validating input...');
  
  // STEP 3: Sanitize email
  console.log('📝 Step 3: Sanitizing email...');
  
  // STEP 4: Check user exists
  console.log('📝 Step 4: Checking user...');
  
  // STEP 5: Verify account status
  console.log('📝 Step 5: Checking account status...');
  
  // STEP 6: Authenticate
  console.log('📝 Step 6: Authenticating...');
}`}
              </pre>
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <h4 className="font-semibold text-green-800 mb-2">Why Procedural for Authentication?</h4>
            <ul className="list-disc list-inside text-green-700 space-y-1">
              <li><strong>Natural fit:</strong> Authentication is inherently sequential</li>
              <li><strong>Debugging:</strong> Easy to trace through each validation step</li>
              <li><strong>Auditability:</strong> Clear logging at each decision point</li>
              <li><strong>Maintainability:</strong> Simple to modify individual steps</li>
            </ul>
          </div>
        </section>

        {/* Object-Oriented Programming */}
        <section className="mb-12" id="object-oriented">
          <h2 className="text-2xl font-bold text-green-900 mb-4">🏗️ Object-Oriented Programming</h2>
          
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
            <h3 className="text-xl font-semibold text-green-800 mb-3">Implementation: User Management Classes</h3>
            <p className="text-green-700 mb-4">
              Located in <code className="bg-green-100 px-2 py-1 rounded">src/lib/auth-classes.ts</code>
            </p>
            
            <h4 className="font-semibold text-green-800 mb-2">Key Characteristics:</h4>
            <ul className="list-disc list-inside text-green-700 space-y-1 mb-4">
              <li>Encapsulation of sensitive user data</li>
              <li>Inheritance hierarchy (BaseUser → User → AdminUser)</li>
              <li>Polymorphism through method overriding</li>
              <li>Abstract base classes defining contracts</li>
            </ul>

            <div className="bg-white rounded-lg p-4 border border-green-100">
              <h4 className="font-semibold text-green-800 mb-2">Class Hierarchy Example:</h4>
              <pre className="text-sm text-gray-800 overflow-x-auto">
{`// Abstract base class
abstract class BaseUser {
  protected _id: string;
  protected _email: string;
  
  abstract getRole(): string;
  abstract getPermissions(): string[];
}

// Concrete implementation
class User extends BaseUser {
  private _passwordHash: string;
  private _loginAttempts: number;
  
  getRole(): string { return 'user'; }
  getPermissions(): string[] { return ['read:profile']; }
  
  async verifyPassword(password: string): Promise<boolean>
  recordLoginAttempt(successful: boolean): void
}

// Extended functionality
class AdminUser extends User {
  private _adminLevel: number;
  
  getRole(): string { return 'admin'; }
  getPermissions(): string[] { 
    return [...super.getPermissions(), 'manage:users']; 
  }
}`}
              </pre>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h4 className="font-semibold text-blue-800 mb-2">Design Patterns Used:</h4>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h5 className="font-medium text-blue-800">Repository Pattern</h5>
                <p className="text-sm text-blue-700">AuthenticationService encapsulates data access</p>
              </div>
              <div>
                <h5 className="font-medium text-blue-800">Factory Pattern</h5>
                <p className="text-sm text-blue-700">User creation based on role type</p>
              </div>
              <div>
                <h5 className="font-medium text-blue-800">Template Method</h5>
                <p className="text-sm text-blue-700">Base authentication flow with role-specific steps</p>
              </div>
              <div>
                <h5 className="font-medium text-blue-800">Strategy Pattern</h5>
                <p className="text-sm text-blue-700">Different permission strategies per user type</p>
              </div>
            </div>
          </div>
        </section>

        {/* Functional Programming */}
        <section className="mb-12" id="functional">
          <h2 className="text-2xl font-bold text-purple-900 mb-4">⚡ Functional Programming</h2>
          
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 mb-6">
            <h3 className="text-xl font-semibold text-purple-800 mb-3">Implementation: Security Utilities</h3>
            <p className="text-purple-700 mb-4">
              Located in <code className="bg-purple-100 px-2 py-1 rounded">src/lib/functional-utils.ts</code>
            </p>
            
            <h4 className="font-semibold text-purple-800 mb-2">Key Characteristics:</h4>
            <ul className="list-disc list-inside text-purple-700 space-y-1 mb-4">
              <li>Pure functions with no side effects</li>
              <li>Immutable data structures</li>
              <li>Function composition for complex operations</li>
              <li>Higher-order functions for flexible behavior</li>
            </ul>

            <div className="bg-white rounded-lg p-4 border border-purple-100">
              <h4 className="font-semibold text-purple-800 mb-2">Pure Function Examples:</h4>
              <pre className="text-sm text-gray-800 overflow-x-auto">
{`// Pure validation - same input always produces same output
const validateEmail = (email: string): boolean => {
  return validator.isEmail(email);
};

// Pure password validation - no side effects
const validatePassword = (password: string): ValidationResult => {
  const errors: string[] = [];
  let strength: 'weak' | 'medium' | 'strong' = 'weak';
  
  // Validation logic...
  
  return { isValid: errors.length === 0, errors, strength };
};

// Higher-order function for rate limiting
const createRateLimiter = (maxAttempts: number, timeWindow: number) => {
  return (attempts: number, lastAttempt: number): boolean => {
    // Rate limiting logic
  };
};

// Function composition
const validateAndSanitizeRegistration = (email, password, confirm) => {
  const validation = validateUserInput(email, password);
  // Compose multiple pure functions
  return { isValid, data, errors };
};`}
              </pre>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <h4 className="font-semibold text-yellow-800 mb-2">Benefits in Security Context:</h4>
            <ul className="list-disc list-inside text-yellow-700 space-y-1">
              <li><strong>Predictability:</strong> Pure functions are easily testable and debuggable</li>
              <li><strong>Reliability:</strong> No hidden state changes reduce bugs</li>
              <li><strong>Composability:</strong> Complex validation from simple functions</li>
              <li><strong>Parallelizability:</strong> Independent functions can run concurrently</li>
            </ul>
          </div>
        </section>

        {/* Paradigm Comparison */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Paradigm Comparison in Authentication</h2>
          
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300">
              <thead className="bg-gray-50">
                <tr>
                  <th className="border border-gray-300 p-3 text-left">Aspect</th>
                  <th className="border border-gray-300 p-3 text-left">Procedural</th>
                  <th className="border border-gray-300 p-3 text-left">Object-Oriented</th>
                  <th className="border border-gray-300 p-3 text-left">Functional</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-gray-300 p-3 font-medium">Best Use Case</td>
                  <td className="border border-gray-300 p-3">Sequential workflows</td>
                  <td className="border border-gray-300 p-3">Data modeling & services</td>
                  <td className="border border-gray-300 p-3">Validation & utilities</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="border border-gray-300 p-3 font-medium">Code Organization</td>
                  <td className="border border-gray-300 p-3">Step-by-step procedures</td>
                  <td className="border border-gray-300 p-3">Classes and hierarchies</td>
                  <td className="border border-gray-300 p-3">Pure function modules</td>
                </tr>
                <tr>
                  <td className="border border-gray-300 p-3 font-medium">State Management</td>
                  <td className="border border-gray-300 p-3">Local variables</td>
                  <td className="border border-gray-300 p-3">Encapsulated properties</td>
                  <td className="border border-gray-300 p-3">Immutable data</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="border border-gray-300 p-3 font-medium">Testing</td>
                  <td className="border border-gray-300 p-3">Integration tests</td>
                  <td className="border border-gray-300 p-3">Unit tests per class</td>
                  <td className="border border-gray-300 p-3">Pure function tests</td>
                </tr>
                <tr>
                  <td className="border border-gray-300 p-3 font-medium">Maintainability</td>
                  <td className="border border-gray-300 p-3">Linear modifications</td>
                  <td className="border border-gray-300 p-3">Inheritance extensions</td>
                  <td className="border border-gray-300 p-3">Function composition</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Conclusion */}
        <section className="bg-gray-50 border border-gray-200 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">🎯 Key Takeaways</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-800">Multi-Paradigm Benefits:</h3>
              <p className="text-gray-700">
                By combining paradigms, we achieve a robust system where each paradigm handles 
                what it does best - procedural for workflows, OOP for data modeling, and 
                functional for utilities.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Security Through Diversity:</h3>
              <p className="text-gray-700">
                Different paradigms provide different security benefits - procedural gives 
                audit trails, OOP provides encapsulation, and functional ensures predictability.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Real-World Application:</h3>
              <p className="text-gray-700">
                This approach mirrors industry practices where complex systems benefit from 
                paradigm diversity, each contributing to overall system reliability and maintainability.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
