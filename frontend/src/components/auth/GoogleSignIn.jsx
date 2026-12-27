import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

export default function GoogleSignIn({ onSuccess }) {
  const { googleLogin } = useAuth();

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  const handleSuccess = async (response) => {
    try {
      if (!response.credential) {
        throw new Error("Google credential was not received");
      }

      const user = await googleLogin(response.credential);

      toast.success("Google login successful");

      onSuccess?.(user);
    } catch (error) {
      toast.error(error.response?.data?.message || "Google sign-in failed");
    }
  };

  if (!clientId) {
    return (
      <p className="text-center text-xs text-slate-500">
        Google sign-in is not configured yet.
      </p>
    );
  }

  return (
    <div className="flex justify-center">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => toast.error("Google sign-in failed")}
        theme="filled_black"
        shape="rectangular"
        width="300"
        text="continue_with"
      />
    </div>
  );
}
