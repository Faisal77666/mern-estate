import React, { useState, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { supabase } from "../supabase";
import {
  updateStart,
  updateSuccess,
  updateFailure,
  deleteFailure,
  deleteStart,
  deleteSuccess,
  signOutStart,
  signOutFailure,
  signOutSuccess,
} from "../redux/user/userSlice";
import { Link } from "react-router-dom";

export default function Profile() {
  const fileRef = useRef(null);
  const dispatch = useDispatch();
  const { currentUser, loading, error } = useSelector((state) => state.user);

  const [file, setFile] = useState(undefined);
  const [progress, setProgress] = useState(0);
  const [fileUploadError, setFileUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    avatar: "",
  });
  const [updatedSuccess, setUpdateSuccess] = useState(false);
  const [showListingsError, setShowListingsError] = useState(false);
  const [userListings, setUserListings] = useState([]);

  // Initialize formData with currentUser
  useEffect(() => {
    if (currentUser) {
      setFormData({
        username: currentUser.username || "",
        email: currentUser.email || "",
        password: "",
        avatar: currentUser.avatar || "",
      });
    }
  }, [currentUser]);

  // Trigger upload if file changes
  useEffect(() => {
    if (file) handleFileUpload(file);
  }, [file]);

  const handleFileUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    setProgress(0);
    setFileUploadError("");

    const filename = `${Date.now()}-${file.name}`;
    const { data, error } = await supabase.storage
      .from("avatars")
      .createSignedUploadUrl(filename);

    if (error) {
      setFileUploadError("Failed to create upload URL. Try again.");
      setUploading(false);
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open("PUT", data.signedUrl, true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        setProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = async () => {
      if (xhr.status === 200) {
        const { data: publicUrl } = supabase.storage
          .from("avatars")
          .getPublicUrl(filename);
        setFormData((prev) => ({ ...prev, avatar: publicUrl.publicUrl }));
      } else {
        setFileUploadError("Upload failed. Please try again.");
      }
      setUploading(false);
    };

    xhr.onerror = () => {
      setFileUploadError("Network error during upload.");
      setUploading(false);
    };

    xhr.send(file);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(updateStart());
    try {
      const res = await fetch(`/api/user/update/${currentUser._id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(updateFailure(data.message));
        return;
      }
      dispatch(updateSuccess(data));
      setUpdateSuccess(true);
    } catch (err) {
      dispatch(updateFailure(err.message));
    }
  };

  const handleDeleteUser = async () => {
    try {
      dispatch(deleteStart());
      const res = await fetch(`/api/user/delete/${currentUser._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(deleteFailure(data.message));
        return;
      }
      dispatch(deleteSuccess(data));
    } catch (error) {
      dispatch(deleteFailure(error.message));
    }
  };

  const handleSignout = async () => {
    try {
      dispatch(signOutStart());
      const res = await fetch("/api/auth/signout");
      const data = await res.json();
      if (data.success === false) {
        dispatch(signOutFailure(data.message));
        return;
      }
      dispatch(signOutSuccess(data));
    } catch (error) {
      dispatch(signOutFailure(error.message));
    }
  };

  const handleShowListings = async () => {
    try {
      setShowListingsError(false);
      const res = await fetch(`/api/user/listings/${currentUser._id}`);
      const data = await res.json();
      if (data.success === false) {
        setShowListingsError(true);
        return;
      }
      setUserListings(data);
    } catch (error) {
      setShowListingsError(true);
    }
  };

  const handleDeleteListing = async (e, listingId) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/listing/delete/${listingId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success === false) {
        console.log(data.message);
        return;
      }
      setUserListings((prev) =>
        prev.filter((listing) => listing._id !== listingId)
      );
    } catch (error) {
      console.log(error.message);
    }
  };

  return (
    <div className="p-3 max-w-lg mx-auto">
      <h1 className="text-3xl font-semibold text-center my-7">Profile</h1>

      {/* Profile Update Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          type="file"
          ref={fileRef}
          hidden
          accept="image/*"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <img
          onClick={() => fileRef.current.click()}
          src={formData.avatar || currentUser.avatar}
          alt="profile"
          className="rounded-full h-24 w-24 object-cover cursor-pointer self-center mt-2"
        />

        {fileUploadError && (
          <p className="text-red-700 text-sm text-center">{fileUploadError}</p>
        )}
        {uploading && (
          <p className="text-slate-700 text-sm text-center">{`Uploading ${progress}%`}</p>
        )}
        {!uploading && progress === 100 && !fileUploadError && (
          <p className="text-green-700 text-sm text-center">
            Image successfully uploaded!
          </p>
        )}

        <input
          type="text"
          placeholder="username"
          id="username"
          value={formData.username}
          onChange={handleChange}
          className="border p-3 rounded-lg bg-white outline-none border-slate-400"
        />
        <input
          type="email"
          placeholder="email"
          id="email"
          value={formData.email}
          onChange={handleChange}
          className="border p-3 rounded-lg bg-white outline-none border-slate-400"
        />
        <input
          type="password"
          placeholder="password"
          id="password"
          value={formData.password}
          onChange={handleChange}
          className="border p-3 rounded-lg bg-white outline-none border-slate-400"
        />

        <button
          disabled={loading}
          className="bg-slate-700 text-white rounded-lg p-3 uppercase hover:opacity-95 disabled:opacity-70 cursor-pointer"
        >
          {loading ? "Updating..." : "Update"}
        </button>
        <Link
          to={"/create-listing"}
          className="bg-green-700 text-white rounded-lg p-3 uppercase hover:opacity-95 cursor-pointer text-center"
        >
          Create Listing
        </Link>
      </form>

      {/* Delete & Signout */}
      <div className="flex justify-between mt-5">
        <span onClick={handleDeleteUser} className="text-red-700 cursor-pointer">
          Delete Account
        </span>
        <span onClick={handleSignout} className="text-red-700 cursor-pointer">
          Sign out
        </span>
      </div>

      {error && (
        <p className="text-red-700 mt-3 text-sm text-center">{error}</p>
      )}
      {updatedSuccess && (
        <p className="text-green-700 text-sm mt-3 text-center">
          User Updated Successfully
        </p>
      )}

      {/* Listings */}
      <button
        onClick={handleShowListings}
        className="text-green-700 w-full cursor-pointer mt-6"
      >
        Show Listings
      </button>
      {showListingsError && (
        <p className="text-red-700 mt-5">Error showing listings</p>
      )}

      {userListings && userListings.length > 0 && (
        <div className="flex flex-col gap-4 mt-6">
          <h1 className="text-center text-2xl font-semibold">Your Listings</h1>
          {userListings.map((listing) => (
            <div
              key={listing._id}
              className="border border-slate-300 rounded-lg p-3 flex justify-between items-center gap-4"
            >
              {/* Show only first image as cover */}
              <Link to={`/listing/${listing._id}`}>
                <img
                  src={listing.imageUrls[0]}
                  alt="listing cover"
                  className="h-16 w-16 object-contain"
                />
              </Link>

              {/* Listing name */}
              <Link
                className="text-slate-700 font-semibold hover:underline truncate flex-1"
                to={`/listing/${listing._id}`}
              >
                <p>{listing.name}</p>
              </Link>

              {/* Action buttons */}
              <div className="flex flex-col items-center">
                <button
                  onClick={(e) => handleDeleteListing(e, listing._id)}
                  className="text-red-700 uppercase cursor-pointer"
                >
                  Delete
                </button>
                <Link to={`/update-listing/${listing._id}`}>
                  <button className="text-green-700 uppercase cursor-pointer">Edit</button>
                  </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
