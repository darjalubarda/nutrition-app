import { Link } from 'react-router-dom'

function LoginWelcome() {
  return (
    <div className="min-h-screen bg-sage-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Card container */}
        <div className="bg-white rounded-2xl shadow-lg p-8 sm:p-10">
          {/* Greeting */}
          <h1 className="text-4xl font-bold text-sage-900 text-center mb-10">
            Hello
          </h1>

          {/* Login button */}
          <Link
            to="/login"
            className="block w-full bg-sage-500 hover:bg-sage-600 text-white font-semibold py-3 px-4 rounded-lg text-center transition-colors duration-200"
          >
            Log In
          </Link>

          {/* Forgot password link */}
          <div className="text-center mt-4">
            <Link
              to="/forgot-password"
              className="text-sage-600 hover:text-sage-700 text-sm underline underline-offset-2 transition-colors duration-200"
            >
              Forgot Password?
            </Link>
          </div>

          {/* Divider */}
          <div className="my-8 border-t border-sage-200" />

          {/* Sign up section */}
          <p className="text-sage-700 text-center mb-4">
            Here for the first time?
          </p>

          <Link
            to="/signup/email"
            className="block w-full bg-white hover:bg-sage-50 text-sage-700 font-semibold py-3 px-4 rounded-lg text-center border-2 border-sage-300 hover:border-sage-400 transition-colors duration-200"
          >
            Create your account
          </Link>
        </div>
      </div>
    </div>
  )
}

export default LoginWelcome
