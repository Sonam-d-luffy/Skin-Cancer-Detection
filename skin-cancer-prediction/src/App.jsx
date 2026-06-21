import React, { useState, useRef } from "react";
import "./App.css";

function App() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const inputRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
  };

  const handleChange = (e) => {
    handleFile(e.target.files[0]);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleUpload = async () => {
    if (!image) return;

    const formData = new FormData();
    formData.append("image", image);

    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      console.log("API RESPONSE:", data);

      setResult({ ...data });
    } catch (error) {
      console.log(error);
    }

    setLoading(false);
  };

  return (
    <div className="page">
      <div className="card">

        <h1 className="title">Skin Cancer Detection</h1>
        <p className="subtitle">
          Drag & drop or click to upload a skin image
        </p>

        {/* 🔥 DRAG & DROP BOX */}
        <div
          className={`dropzone ${dragActive ? "active" : ""}`}
          onClick={() => inputRef.current.click()}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleChange}
            hidden
          />

          {preview ? (
            <img src={preview} alt="preview" />
          ) : (
            <div className="drop-text">
              <p>📤 Drag & Drop Image Here</p>
              <span>or click to browse</span>
            </div>
          )}
        </div>

        {/* BUTTON */}
        <button className="btn" onClick={handleUpload} disabled={loading}>
          {loading ? "Analyzing..." : "Predict"}
        </button>

        {/* RESULT */}
        {result?.prediction && (
          <div className="result-box">
            <h2>Prediction</h2>
            <p className="prediction">{result.prediction}</p>

            <h3>Confidence</h3>
            <div className="bar">
              <div
                className="fill"
                style={{ width: `${result.confidence}%` }}
              ></div>
            </div>

            <p className="confidence-text">
              {Number(result.confidence).toFixed(2)}%
            </p>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;