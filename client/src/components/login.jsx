import { useRef } from "react";

export const Login = () => {
  let emailorid = useRef(null);
  let password = useRef(null);
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Email/ID: ", String(emailorid.current.value));
    console.log("Password: ", String(password.current.value));
    emailorid.current.value = "";
    password.current.value = "";
  };
  return (
    <div className="bg-gray-50 flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            Welcome back
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            Please enter your details to log in.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="identifier"
              className="block text-sm font-semibold text-gray-700 mb-1.5"
            >
              Institutional ID / Email
            </label>
            <input
              type="text"
              id="identifier"
              name="identifier"
              ref={emailorid}
              required
              placeholder="you@example.com/EDU-14Q8P"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label
              htmlFor="userpassword"
              className="block text-sm font-semibold text-gray-700 mb-1.5"
            >
              Password
            </label>
            <input
              type="password"
              id="userpassword"
              name="userpassword"
              ref={password}
              required
              placeholder="••••••••"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl shadow-md shadow-blue-500/20 hover:shadow-lg transition-all duration-200 cursor-pointer"
          >
            Log In
          </button>
        </form>
      </div>
    </div>
  );
};
