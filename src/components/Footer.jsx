import React from "react";

const Footer = () => {
  return (
    <div
      className="
        fixed bottom-2 z-[999]
        bg-black/40 px-3 py-1 backdrop-blur-sm
        text-white whitespace-nowrap

        text-[8px] md:text-xs

        left-1/2 -translate-x-1/2
        md:left-2 md:translate-x-0
      "
    >
      © {new Date().getFullYear()} All Rights Reserved • LTO XI Plate Booking System v1.0
    </div>
  );
};

export default Footer;