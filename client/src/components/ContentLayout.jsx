// src/components/ContentLayout.jsx
import React from "react";

const ContentLayout = ({ children }) => {
  return (
    <main
      className="content-layout fade-in"
      style={{
        minHeight: "calc(100vh - 80px)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-start",
        alignItems: "stretch",
        backgroundColor: "#FFF7EF",
        padding: "40px 0",
      }}
    >
      <div className="content-container">{children}</div>
    </main>
  );
};

export default ContentLayout;
