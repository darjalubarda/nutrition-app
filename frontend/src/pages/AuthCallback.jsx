import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

function AuthCallback() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState('processing')
  const [error, setError] = useState('')

  useEffect(() => {
    const processCallback = () => {
      // Check for error in URL params
      const errorParam = searchParams.get('error')
      if (errorParam) {
        setStatus('error')
        setError(errorParam)
        return
      }

      // Get tokens from URL params
      const accessToken = searchParams.get('access_token')
      const refreshToken = searchParams.get('refresh_token')

      if (accessToken && refreshToken) {
        // Store tokens
        localStorage.setItem('access_token', accessToken)
        localStorage.setItem('refresh_token', refreshToken)

        setStatus('success')

        // Redirect to dashboard after brief delay
        setTimeout(() => {
          navigate('/dashboard', { replace: true })
        }, 1500)
      } else {
        setStatus('error')
        setError('No authentication tokens received')
      }
    }

    processCallback()
  }, [searchParams, navigate])

  return (
    <div className="min-h-screen bg-sage-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-2xl shadow-lg p-8 sm:p-10 text-center">
          {status === 'processing' && (
            <>
              <LoadingSpinner />
              <h1 className="text-xl font-bold text-sage-900 mt-4">
                Signing you in...
              </h1>
              <p className="text-sage-600 mt-2">
                Please wait while we complete your login.
              </p>
            </>
          )}

          {status === 'success' && (
            <>
              <SuccessIcon />
              <h1 className="text-xl font-bold text-sage-900 mt-4">
                Welcome!
              </h1>
              <p className="text-sage-600 mt-2">
                Redirecting to your dashboard...
              </p>
            </>
          )}

          {status === 'error' && (
            <>
              <ErrorIcon />
              <h1 className="text-xl font-bold text-red-600 mt-4">
                Sign In Failed
              </h1>
              <p className="text-sage-600 mt-2">
                {error || 'Something went wrong during authentication.'}
              </p>
              <button
                onClick={() => navigate('/login')}
                className="mt-6 w-full bg-sage-500 hover:bg-sage-600 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200"
              >
                Try Again
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function LoadingSpinner() {
  return (
    <div className="flex justify-center">
      <svg
        className="animate-spin h-12 w-12 text-sage-500"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    </div>
  )
}

function SuccessIcon() {
  return (
    <div className="flex justify-center">
      <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
        <svg
          className="w-6 h-6 text-green-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>
    </div>
  )
}

function ErrorIcon() {
  return (
    <div className="flex justify-center">
      <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
        <svg
          className="w-6 h-6 text-red-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </div>
    </div>
  )
}

export default AuthCallback
