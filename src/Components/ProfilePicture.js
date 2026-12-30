// src/Components/ProfilePicture.js
// The portrait: a 94 KB WebP for modern browsers, the original PNG as fallback.
import React from "react";
import profileImg from "../assets/profile.png";
import profileWebp from "../assets/profile.webp";

const ProfilePicture = ({ className, alt = "Mumtaz Ali" }) => (
  <picture>
    <source srcSet={profileWebp} type="image/webp" />
    <img
      src={profileImg}
      alt={alt}
      className={className}
      width="1080"
      height="1080"
    />
  </picture>
);

export default ProfilePicture;
